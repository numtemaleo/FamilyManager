
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { useFamily } from '../context/FamilyContext';
import { GoogleGenAI } from "@google/genai";
import { TransactionType, AccountClass, Transaction } from '../types';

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
    { id: '1', role: 'model', content: "Bonjour ! Je suis l'assistant comptable de la famille. Je peux enregistrer vos dépenses, vérifier le budget ou répondre à vos questions financières. Dites-moi simplement : 'J'ai payé 50€ de courses'." }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Access Context Actions
  const { 
    addTransaction, 
    chartOfAccounts, 
    members, 
    getFinancialSummary, 
    budget 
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
            type: "OBJECT",
            properties: {
              label: { type: "STRING", description: "Libellé de l'opération (ex: Courses Leclerc, Salaire)" },
              amount: { type: "NUMBER", description: "Montant de l'opération en Euros" },
              type: { type: "STRING", description: "Type: EXPENSE (Dépense) ou REVENUE (Revenu)", enum: ["EXPENSE", "REVENUE"] },
              category: { type: "STRING", description: `La catégorie comptable la plus proche parmi : ${validCategories}` },
              memberName: { type: "STRING", description: `Le membre de la famille concerné (par défaut celui qui parle) parmi : ${validMembers}` },
              date: { type: "STRING", description: "Date au format YYYY-MM-DD. Si 'hier' ou 'aujourd'hui', calculer la date." }
            },
            required: ["label", "amount", "type", "category"]
          }
        },
        {
          name: "get_financial_summary",
          description: "Récupère le résumé financier actuel (Patrimoine net, Trésorerie, Dépenses du mois).",
          parameters: { type: "OBJECT", properties: {} } // No params needed
        },
        {
            name: "check_budget",
            description: "Vérifie l'état du budget pour une catégorie donnée.",
            parameters: {
                type: "OBJECT",
                properties: {
                    category: { type: "STRING", description: "La catégorie à vérifier (ex: Alimentation)" }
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
        Tu es l'assistant financier intelligent de la famille.
        Ton ton est professionnel, bienveillant et concis.
        Aujourd'hui nous sommes le ${new Date().toLocaleDateString()}.
        
        Règles importantes :
        1. Si l'utilisateur veut ajouter une dépense, utilise TOUJOURS l'outil 'add_transaction'. Essaie de deviner la catégorie.
        2. Si la catégorie n'est pas claire, choisis la plus logique dans la liste fournie.
        3. Si l'utilisateur demande "Combien il reste ?", utilise 'get_financial_summary' ou 'check_budget'.
        4. Réponds toujours en français.
      `;

      // Call Gemini Model
      const model = ai.models.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: systemInstruction,
        tools: tools,
      });

      // Construct history for the chat
      // Note: In a real app, map 'messages' state to GoogleGenAI Content format correctly. 
      // Here we simplify by sending the last prompt with context for the MVP demo.
      const chat = model.startChat({
        history: [], // For MVP lightness, we rely on the immediate prompt context mostly, or we could map prev messages.
      });

      const result = await chat.sendMessage(userMessage.content);
      const response = await result.response;
      
      // --- 3. Handle Tool Calls ---
      const functionCalls = response.functionCalls();
      
      if (functionCalls && functionCalls.length > 0) {
        for (const call of functionCalls) {
          const { name, args } = call;
          let functionResponseText = "";

          if (name === "add_transaction") {
             // Execute Logic locally
             const accountItem = chartOfAccounts.find(c => c.label === args.category) || chartOfAccounts[0];
             const member = members.find(m => m.name === args.memberName) || members[0];
             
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
             functionResponseText = `Opération enregistrée : ${newTx.label} de ${newTx.amount}€ (${newTx.category}).`;
             
             // Feed result back to model? For this simple UI, we just display the confirmation.
             setMessages(prev => [...prev, { 
                 id: Date.now().toString() + 'tool', 
                 role: 'model', 
                 content: functionResponseText,
                 isToolCall: true
             }]);

          } else if (name === "get_financial_summary") {
              const summary = getFinancialSummary();
              functionResponseText = `Voici la situation : Patrimoine Net: ${summary.netWorth}€, Cashflow du mois: ${summary.cashflow}€.`;
              setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: functionResponseText }]);
          
          } else if (name === "check_budget") {
              const cat = args.category;
              const bItem = budget.find(b => b.category.includes(cat as string));
              if(bItem) {
                  const remaining = bItem.planned - bItem.actual;
                  functionResponseText = `Pour ${bItem.category} : Prévu ${bItem.planned}€, Dépensé ${bItem.actual}€. Il reste ${remaining}€.`;
              } else {
                  functionResponseText = `Je ne trouve pas de budget pour la catégorie ${cat}.`;
              }
              setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: functionResponseText }]);
          }
        }
      } else {
        // Normal text response
        const text = response.text();
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: text }]);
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
              <h3 className="text-white font-bold text-sm">Assistant Comptable</h3>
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
                  className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm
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
                placeholder="Ex: J'ai acheté du pain pour 2€..."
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
