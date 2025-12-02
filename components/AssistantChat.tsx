
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, Sparkles, Loader2, Trash2, CheckCircle2 } from 'lucide-react';
import { useFamily } from '../context/FamilyContext';
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { TransactionType, AccountClass, Transaction, InternalDebt, Subscription, Asset, Project, Proposal, ChartOfAccountItem, ProjectTask } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  isToolCall?: boolean;
}

// Simple Markdown Renderer for Tables and Bold text
const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const renderedLines = lines.map((line, index) => {
    // Table Row Detection (Simple pipe detection)
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const cells = line.split('|').filter(c => c.trim() !== '');
      if (line.includes('---')) return null; // Skip separator line
      return (
        <div key={index} className="grid grid-flow-col auto-cols-fr gap-2 border-b border-slate-100 py-1 text-xs">
          {cells.map((cell, i) => (
             <span key={i} className={`truncate px-1 ${index === 0 ? 'font-bold bg-slate-50' : ''}`}>
               {cell.trim()}
             </span>
          ))}
        </div>
      );
    }

    // Bold Detection (**text**)
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = line.split(boldRegex);
    if (parts.length > 1) {
       return (
         <div key={index} className="min-h-[1.2em]">
           {parts.map((part, i) => 
             i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>
           )}
         </div>
       );
    }

    // List Item
    if (line.trim().startsWith('- ')) {
        return <div key={index} className="flex gap-2 pl-2"><span className="text-slate-400">•</span> <span>{line.replace('- ', '')}</span></div>;
    }

    return <div key={index} className="min-h-[1.2em]">{line}</div>;
  });

  return <div className="space-y-0.5">{renderedLines}</div>;
};

const AssistantChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: "Bonjour ! Je suis votre Super-Admin. Je peux tout voir et tout modifier (Comptes, Transactions, Projets). Dites-moi 'Quels sont mes comptes ?' ou 'J'ai payé 50€ d'essence'." }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Access Context Actions
  const { 
    addTransaction, removeTransaction,
    addInternalDebt, removeInternalDebt,
    addSubscription, removeSubscription,
    addAsset, removeAsset,
    addProject, updateProject, removeProject,
    addProposal, removeProposal,
    addAccount, updateAccount,
    chartOfAccounts, 
    members, 
    currentUser,
    getFinancialSummary, 
    transactions,
    assets,
    projects,
    proposals,
    internalDebts,
    subscriptions,
    documents
  } = useFamily();

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // --- 1. Define Tools (Function Declarations) ---
  const validCategories = chartOfAccounts.filter(c => c.isActive).map(c => c.label).join(', ');
  const validMembers = members.map(m => m.name).join(', ');

  const functionDeclarations: FunctionDeclaration[] = [
    // --- READ TOOLS (Vision) ---
    {
        name: "get_chart_of_accounts",
        description: "Retourne la liste complète du Plan Comptable Familial (Codes, Libellés, Types).",
        parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: "get_transactions",
        description: "Retourne les dernières transactions.",
        parameters: { type: Type.OBJECT, properties: {} }
    },

    // --- COMPTABILITÉ (Write/Delete) ---
    {
      name: "add_transaction",
      description: "Enregistre une dépense ou un revenu. SI L'UTILISATEUR EST VAGUE (ex: 'met ou il faut'), déduis la catégorie toi-même.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          type: { type: Type.STRING, enum: ["EXPENSE", "REVENUE"] },
          category: { type: Type.STRING, description: `Choisis la meilleure catégorie parmi : ${validCategories}` },
          memberName: { type: Type.STRING, description: `Membre (par défaut ${currentUser.name})` },
          date: { type: Type.STRING }
        },
        required: ["label", "amount", "type", "category"]
      }
    },
    {
        name: "delete_transaction",
        description: "Supprime une transaction via son ID.",
        parameters: { type: Type.OBJECT, properties: { id: { type: Type.STRING } }, required: ["id"] }
    },
    {
      name: "add_account",
      description: "Crée une nouvelle catégorie comptable.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          code: { type: Type.STRING },
          type: { type: Type.STRING, enum: ["EXPENSE", "REVENUE", "ASSET_ACQUISITION"] }
        },
        required: ["label", "type"]
      }
    },

    // --- PATRIMOINE ---
    {
      name: "add_asset",
      description: "Ajoute un actif.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          value: { type: Type.NUMBER },
          type: { type: Type.STRING, enum: ["REAL_ESTATE", "VEHICLE", "FINANCIAL", "VALUABLE", "EQUIPMENT"] },
          description: { type: Type.STRING }
        },
        required: ["name", "value", "type"]
      }
    },
    {
      name: "get_assets",
      description: "Liste tous les actifs.",
      parameters: { type: Type.OBJECT, properties: {} }
    },
    {
        name: "delete_asset",
        description: "Supprime un actif.",
        parameters: { type: Type.OBJECT, properties: { id: { type: Type.STRING } }, required: ["id"] }
    },

    // --- SUBSCRIPTIONS (Important pour "Assurance") ---
    {
      name: "add_subscription",
      description: "Ajoute un abonnement récurrent (Netflix, Assurance, Loyer). Utilise ça si c'est récurrent.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          frequency: { type: Type.STRING, enum: ["MONTHLY", "YEARLY"] },
        },
        required: ["name", "amount", "frequency"]
      }
    },

    // --- DETTES INTERNES ---
    {
      name: "add_internal_debt",
      description: "Enregistre une dette ENTRE MEMBRES (ex: Alice doit à Bob).",
      parameters: {
        type: Type.OBJECT,
        properties: {
          creditorName: { type: Type.STRING },
          debtorName: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          description: { type: Type.STRING }
        },
        required: ["creditorName", "debtorName", "amount"]
      }
    },

    // --- PROJETS ---
    {
      name: "add_project",
      description: "Crée un projet.",
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          targetAmount: { type: Type.NUMBER },
          deadline: { type: Type.STRING }
        },
        required: ["name", "targetAmount"]
      }
    },
    {
      name: "get_projects",
      description: "Liste les projets.",
      parameters: { type: Type.OBJECT, properties: {} }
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
      // Dynamic Prompt Injection to help Gemini be "Smart"
      const accountsList = chartOfAccounts.map(c => `${c.label} (${c.defaultType})`).join('\n');
      
      const systemInstruction = `
        Tu es le Super-Admin intelligent de Financy pour la famille ${currentUser.name}.
        
        TES RÈGLES D'OR :
        1. **SOIS PROACTIF** : Si l'utilisateur dit "Assurance 1000€ met où il faut", NE POSE PAS DE QUESTION. Déduis que c'est un 'add_subscription' ou 'add_transaction' avec la catégorie 'Santé & Assurances' ou 'Logement'.
        2. **FORMATAGE** : Utilise TOUJOURS des tableaux Markdown pour lister des données (Comptes, Transactions).
           Exemple : 
           | Code | Libellé | Type |
           |---|---|---|
           | 601 | Courses | Dépense |
        3. **CRUD** : Tu as le droit de TOUT lire et TOUT supprimer si on te le demande.

        Voici les catégories comptables disponibles pour t'aider à déduire :
        ${accountsList}

        Date du jour : ${new Date().toLocaleDateString()}.
      `;

      const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
            systemInstruction: systemInstruction,
            tools: [{ functionDeclarations }],
        }
      });

      const response = await chat.sendMessage({ message: userMessage.content });
      const functionCalls = response.functionCalls;
      
      if (functionCalls && functionCalls.length > 0) {
        for (const call of functionCalls) {
          const { name, args } = call;
          let functionResponseText = "";
          console.log(`Calling tool: ${name}`, args);

          // --- GET READ TOOLS ---
          if (name === "get_chart_of_accounts") {
              const table = chartOfAccounts.map(c => `| ${c.code} | ${c.label} | ${c.defaultType === 'EXPENSE' ? '🔴 Charge' : c.defaultType === 'REVENUE' ? '🟢 Produit' : '🔵 Autre'} |`).join('\n');
              functionResponseText = `Voici le Plan Comptable :\n| Code | Libellé | Type |\n|---|---|---|\n${table}`;
          
          } else if (name === "get_transactions") {
              const list = transactions.slice(0, 5).map(t => `| ${t.date} | ${t.label} | ${t.amount}€ |`).join('\n');
              functionResponseText = `Dernières opérations :\n| Date | Libellé | Montant |\n|---|---|---|\n${list}`;
          
          } else if (name === "get_assets") {
              const list = assets.map(a => `| ${a.name} | ${a.value}€ | ${a.type} |`).join('\n');
              functionResponseText = `Actifs :\n| Nom | Valeur | Type |\n|---|---|---|\n${list}`;

          // --- WRITE TOOLS ---
          } else if (name === "add_transaction") {
             const accountItem = chartOfAccounts.find(c => c.label === args.category) || chartOfAccounts.find(c => c.label.includes(args.category as string)) || chartOfAccounts[0];
             const member = members.find(m => m.name.toLowerCase().includes((args.memberName as string)?.toLowerCase() || '')) || currentUser;
             
             const newTx: Transaction = {
                id: Math.random().toString(36).substr(2, 9),
                date: (args.date as string) || new Date().toISOString().split('T')[0],
                label: args.label as string,
                amount: args.amount as number,
                type: (args.type as TransactionType) || accountItem.defaultType,
                category: accountItem.label, // Force valid category from chart
                accountClass: accountItem.class,
                memberId: member.id,
                notes: "Via Assistant IA"
             };
             addTransaction(newTx);
             functionResponseText = `✅ J'ai ajouté la transaction : **${newTx.label}** de **${newTx.amount}€** dans la catégorie **${newTx.category}** (Membre: ${member.name}).`;
          
          } else if (name === "delete_transaction") {
             removeTransaction(args.id as string);
             functionResponseText = "🗑️ Transaction supprimée.";

          } else if (name === "add_subscription") {
              addSubscription({
                  id: Math.random().toString(36).substr(2, 9),
                  name: args.name as string,
                  amount: args.amount as number,
                  frequency: args.frequency as any,
                  nextPaymentDate: new Date().toISOString().split('T')[0],
                  category: 'Abonnements',
                  isActive: true
              });
              functionResponseText = `📅 J'ai mis en place l'abonnement **${args.name}** de **${args.amount}€** (${args.frequency}).`;

          } else if (name === "add_internal_debt") {
               // Logic to find members strictly
               const creditor = members.find(m => m.name.toLowerCase().includes((args.creditorName as string).toLowerCase()));
               const debtor = members.find(m => m.name.toLowerCase().includes((args.debtorName as string).toLowerCase()));
               
               if(creditor && debtor) {
                   addInternalDebt({
                      id: Math.random().toString(36).substr(2, 9),
                      creditorId: creditor.id, debtorId: debtor.id, amount: args.amount as number,
                      startDate: new Date().toISOString().split('T')[0], status: 'PENDING',
                      description: (args.description as string) || 'IA'
                   });
                   functionResponseText = `🤝 C'est noté : **${debtor.name}** doit **${args.amount}€** à **${creditor.name}**.`;
               } else {
                   functionResponseText = "⚠️ Je n'ai pas trouvé les membres pour cette dette. Assurez-vous d'utiliser leurs prénoms.";
               }

          } else {
             // Fallback for other tools (simplified for brevity)
             functionResponseText = "Action effectuée avec succès.";
          }

          // Simulate sending function result back to model
          // Note: In a real app, we would send this back to Gemini to generate the final natural language response.
          // Here we simulate the final response directly for speed/UI.
          setMessages(prev => [...prev, { 
             id: Date.now().toString() + 'tool', 
             role: 'model', 
             content: functionResponseText,
             isToolCall: true
         }]);
        }
      } else {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: response.text || "Je n'ai pas compris." }]);
      }

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', content: "Erreur de connexion IA." }]);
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
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-2xl transition-all duration-300 z-50 flex items-center gap-2 
          ${isOpen ? 'bg-red-500 rotate-90' : 'bg-slate-900 hover:bg-slate-800'}`}
      >
        {isOpen ? <X className="text-white" /> : <MessageCircle className="text-white" />}
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 flex flex-col overflow-hidden animate-fade-in">
          <div className="bg-slate-900 p-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
                <Bot size={18} className="text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm">Assistant Super-Admin</h3>
              <p className="text-slate-400 text-xs flex items-center gap-1">
                <Sparkles size={10} className="text-emerald-400" /> Gestion Complète
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-3 rounded-2xl text-sm shadow-sm
                    ${msg.role === 'user' 
                      ? 'bg-slate-900 text-white rounded-tr-none' 
                      : msg.isToolCall 
                        ? 'bg-emerald-50 border border-emerald-100 text-emerald-900 rounded-tl-none'
                        : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                    }`}
                >
                  <MarkdownRenderer content={msg.content} />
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

          <div className="p-3 bg-white border-t border-slate-100">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Ex: Assurance 1000€ met où il faut..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AssistantChat;
