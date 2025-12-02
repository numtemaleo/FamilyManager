
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { useFamily } from '../context/FamilyContext';
import { GoogleGenAI, Type } from "@google/genai";
import { TransactionType, AccountClass, Transaction, InternalDebt } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  isToolCall?: boolean;
}

const AssistantChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: "Bonjour ! Je suis l'assistant comptable de la famille. Je peux enregistrer vos dépenses, vos dettes entre proches ou répondre à vos questions financières." }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Access Context Actions
  const { 
    addTransaction, 
    addInternalDebt,
    chartOfAccounts, 
    members, 
    currentUser,
    getFinancialSummary, 
    budget,
    internalDebts
  } = useFamily();

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // --- 1. Define Tools (Function Declarations) ---
  const validCategories = chartOfAccounts.filter(c => c.isActive).map(c => c.label).join(', ');
  const validMembers = members.map(m => m.name).join(', ');

  const tools = [
    {
      functionDeclarations: [
        {
          name: "add_transaction",
          description: "Enregistre une nouvelle dépense ou un revenu dans la comptabilité.",
          parameters: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING, description: "Libellé de l'opération (ex: Courses Leclerc, Salaire)" },
              amount: { type: Type.NUMBER, description: "Montant de l'opération en Euros" },
              type: { type: Type.STRING, description: "Type: EXPENSE (Dépense) ou REVENUE (Revenu)", enum: ["EXPENSE", "REVENUE"] },
              category: { type: Type.STRING, description: `La catégorie comptable la plus proche parmi : ${validCategories}` },
              memberName: { type: Type.STRING, description: `Le membre de la famille concerné (par défaut celui qui parle) parmi : ${validMembers}` },
              date: { type: Type.STRING, description: "Date au format YYYY-MM-DD. Si 'hier' ou 'aujourd'hui', calculer la date." }
            },
            required: ["label", "amount", "type", "category"]
          }
        },
        {
          name: "add_internal_debt",
          description: "Enregistre une dette ou un prêt d'argent entre deux membres de la famille.",
          parameters: {
            type: Type.OBJECT,
            properties: {
              creditorName: { type: Type.STRING, description: `Le nom de celui qui a AVANCÉ/PRÊTÉ l'argent (Créancier). Si l'utilisateur dit 'J'ai prêté', c'est ${currentUser.name}.` },
              debtorName: { type: Type.STRING, description: `Le nom de celui qui DOIT l'argent (Débiteur).` },
              amount: { type: Type.NUMBER, description: "Montant de la dette." },
              description: { type: Type.STRING, description: "Le motif du prêt (ex: Resto, Cinéma)." },
              date: { type: Type.STRING, description: "Date du prêt YYYY-MM-DD (défaut: aujourd'hui)." }
            },
            required: ["creditorName", "debtorName", "amount"]
          }
        },
        {
          name: "get_financial_summary",
          description: "Récupère le résumé financier actuel (Patrimoine net, Trésorerie, Dépenses du mois).",
          parameters: { type: Type.OBJECT, properties: {} } // No params needed
        },
        {
            name: "check_budget",
            description: "Vérifie l'état du budget pour une catégorie donnée.",
            parameters: {
                type: Type.OBJECT,
                properties: {
                    category: { type: Type.STRING, description: "La catégorie à vérifier (ex: Alimentation)" }
                },
                required: ["category"]
            }
        }
      ]
    }
  ];

  // --- 2. Handle Sending Messages ---
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare System Instruction with Context
      const systemInstruction = `
        Tu es l'assistant financier intelligent de la famille "Financy".
        Ton ton est professionnel, bienveillant et concis.
        Aujourd'hui nous sommes le ${new Date().toLocaleDateString()}.
        L'utilisateur connecté est : ${currentUser.name}. S'il dit "J'ai payé" ou "J'ai prêté", cela concerne ${currentUser.name}.
        
        Règles importantes :
        1. Pour une dépense externe (magasin, facture), utilise 'add_transaction'.
        2. Pour un prêt entre deux personnes de la famille (ex: Alice prête à Bob), utilise 'add_internal_debt'.
        3. Si la catégorie n'est pas claire, choisis la plus logique dans la liste fournie.
        4. Réponds toujours en français.
      `;

      // Call Gemini Model
      const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
            systemInstruction: systemInstruction,
            tools: tools,
        }
      });

      const response = await chat.sendMessage({ message: userMessage.content });
      
      // --- 3. Handle Tool Calls ---
      const functionCalls = response.functionCalls;
      
      if (functionCalls && functionCalls.length > 0) {
        for (const call of functionCalls) {
          const { name, args } = call;
          let functionResponseText = "";

          if (name === "add_transaction") {
             // Execute Logic locally
             const accountItem = chartOfAccounts.find(c => c.label === args.category) || chartOfAccounts[0];
             const member = members.find(m => m.name.toLowerCase().includes((args.memberName as string).toLowerCase())) || members[0];
             
             const newTx: Transaction = {
                id: Math.random().toString(36).substr(2, 9),
                date: (args.date as string) || new Date().toISOString().split('T')[0],
                label: args.label as string,
                amount: args.amount as number,
                type: args.type as TransactionType,
                category: args.category as string,
                accountClass: accountItem.class, // Auto-link class
                memberId: member.id,
                notes: "Ajouté via Assistant IA"
             };
             
             addTransaction(newTx);
             functionResponseText = `✅ Opération enregistrée : ${newTx.label} de ${newTx.amount}€ (${newTx.category}) par ${member.name}.`;
             
             setMessages(prev => [...prev, { 
                 id: Date.now().toString() + 'tool', 
                 role: 'model', 
                 content: functionResponseText,
                 isToolCall: true
             }]);

          } else if (name === "add_internal_debt") {
              const creditor = members.find(m => m.name.toLowerCase().includes((args.creditorName as string).toLowerCase()));
              const debtor = members.find(m => m.name.toLowerCase().includes((args.debtorName as string).toLowerCase()));

              if (creditor && debtor) {
                  const newDebt: InternalDebt = {
                      id: Math.random().toString(36).substr(2, 9),
                      creditorId: creditor.id,
                      debtorId: debtor.id,
                      amount: args.amount as number,
                      startDate: (args.date as string) || new Date().toISOString().split('T')[0],
                      status: 'PENDING',
                      description: (args.description as string) || 'Prêt via Assistant'
                  };
                  addInternalDebt(newDebt);
                  functionResponseText = `🤝 Dette enregistrée : ${debtor.name} doit ${newDebt.amount}€ à ${creditor.name} (${newDebt.description}).`;
              } else {
                  functionResponseText = "⚠️ Je n'ai pas réussi à identifier les membres pour cette dette. Vérifiez les prénoms.";
              }

              setMessages(prev => [...prev, { 
                 id: Date.now().toString() + 'tool', 
                 role: 'model', 
                 content: functionResponseText,
                 isToolCall: true
             }]);

          } else if (name === "get_financial_summary") {
              const summary = getFinancialSummary();
              functionResponseText = `📊 Situation actuelle :\n• Patrimoine Net: ${summary.netWorth.toLocaleString()}€\n• Cashflow du mois: ${summary.cashflow.toLocaleString()}€\n• Trésorerie active.`;
              setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: functionResponseText }]);
          
          } else if (name === "check_budget") {
              const cat = args.category;
              const bItem = budget.find(b => b.category.includes(cat as string));
              if(bItem) {
                  const remaining = bItem.planned - bItem.actual;
                  const percent = Math.round((bItem.actual / bItem.planned) * 100);
                  functionResponseText = `📉 Budget ${bItem.category} :\n• Prévu : ${bItem.planned}€\n• Dépensé : ${bItem.actual}€ (${percent}%)\n• Reste : ${remaining}€`;
              } else {
                  functionResponseText = `Je ne trouve pas de budget pour la catégorie ${cat}.`;
              }
              setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: functionResponseText }]);
          }
        }
      } else {
        // Normal text response
        const text = response.text; 
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: text || "Je n'ai pas de réponse." }]);
      }

    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: "Désolé, j'ai eu un problème de connexion avec mon cerveau numérique." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-2xl transition-all duration-300 z-50 flex items-center gap-2 
          ${isOpen ? 'bg-red-500 rotate-90' : 'bg-slate-900 hover:bg-slate-800'}`}
      >
        {isOpen ? <X className="text-white" /> : <MessageCircle className="text-white" />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[500px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-slate-900 p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
                <Bot size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm">Assistant Financy</h3>
              <p className="text-slate-400 text-xs flex items-center gap-1">
                <Sparkles size={10} className="text-emerald-400" />
                Propulsé par Gemini
              </p>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap
                    ${msg.role === 'user' 
                      ? 'bg-slate-900 text-white rounded-tr-none' 
                      : msg.isToolCall 
                        ? 'bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-tl-none italic'
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                    }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-indigo-600" />
                  <span className="text-xs text-slate-400">Réflexion en cours...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-slate-100">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Ex: J'ai prêté 20€ à Bob..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="text-[10px] text-center text-slate-400 mt-2">
                L'IA peut faire des erreurs. Vérifiez vos comptes.
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default AssistantChat;
