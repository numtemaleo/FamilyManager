
import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, Bell, Search, Plus, ArrowUpRight, ArrowDownRight, Building2, 
  Wallet, UserCircle, Scale, TrendingDown, TrendingUp, Filter, 
  CheckCircle2, AlertCircle, Target, Users, Vote, Settings, Save, X, Edit2, FolderOpen,
  Car, Landmark, Gem, Laptop, Calendar, ArrowRight, Clock, User, Zap, Lock, Trash2, Mail,
  LogOut, ChevronDown, BellRing, Download, Printer, FileText, Layout, GripVertical, Eye, EyeOff,
  Shield, Phone, AtSign, CreditCard, Repeat, CheckSquare, File, UploadCloud, Calculator, Star, Archive,
  ChevronLeft, ChevronRight as ChevronRightIcon, Tag, FolderLock, Percent
} from 'lucide-react';
import { FamilyProvider, useFamily } from './context/FamilyContext';
import Sidebar, { View } from './components/layout/Sidebar';
import { BudgetChart, ExpensesPieChart, AssetsDistributionChart, LiabilitiesDistributionChart, IncomeVsExpenseChart, ProjectContributionChart } from './components/FinancialCharts';
import { TransactionType, AccountClass, Transaction, VoteOption, ChartOfAccountItem, InternalDebt, Asset, Project, Role, Member, PersonalGoal, Subscription, ProjectTask, FamilyDocument, Liability } from './types';
import Modal from './components/ui/Modal';
import AssistantChat from './components/AssistantChat';
import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';

// --- Small UI Components ---
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string; action?: React.ReactNode }> = ({ title, children, className = "", action }) => (
  <div className={`bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 ${className} h-full`}>
    <div className="flex justify-between items-center mb-5">
      <h3 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h3>
      {action && <div>{action}</div>}
    </div>
    {children}
  </div>
);

const StatCard: React.FC<{ title: string; value: string; trend?: string; trendType?: 'positive' | 'negative' | 'neutral'; icon: React.ReactNode }> = ({ title, value, trend, trendType = 'neutral', icon }) => {
  const trendColor = trendType === 'positive' ? 'text-emerald-600 bg-emerald-50' : trendType === 'negative' ? 'text-red-600 bg-red-50' : 'text-slate-500 bg-slate-50';
  return (
    <div className="bg-white rounded-xl p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow h-full">
      <div>
        <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
        <h4 className="text-2xl font-extrabold text-slate-800">{value}</h4>
        {trend && (
          <div className={`inline-flex items-center mt-2 px-2 py-0.5 rounded text-xs font-semibold ${trendColor}`}>
            <span>{trend}</span>
          </div>
        )}
      </div>
      <div className="p-3 bg-slate-50 rounded-xl text-slate-600 border border-slate-100">
        {icon}
      </div>
    </div>
  );
};

// --- Page Components ---

// Define Widget Types for Dashboard
interface DashboardWidget {
  id: string;
  type: 'stat' | 'chart';
  defaultSpan: string; // Tailwind class like col-span-1
  title: string;
}

const DEFAULT_WIDGETS: DashboardWidget[] = [
  { id: 'net-worth', type: 'stat', defaultSpan: 'col-span-1', title: 'Patrimoine Net' },
  { id: 'income', type: 'stat', defaultSpan: 'col-span-1', title: 'Revenus (Mois)' },
  { id: 'expenses', type: 'stat', defaultSpan: 'col-span-1', title: 'Dépenses (Mois)' },
  { id: 'cashflow', type: 'stat', defaultSpan: 'col-span-1', title: 'Cashflow' },
  { id: 'budget-chart', type: 'chart', defaultSpan: 'col-span-2 lg:col-span-2', title: 'Suivi Budgétaire' },
  { id: 'expenses-pie', type: 'chart', defaultSpan: 'col-span-2 lg:col-span-2', title: 'Répartition Dépenses' }, 
];

const DashboardPage: React.FC = () => {
  const { getFinancialSummary, budget, transactions } = useFamily();
  const summary = getFinancialSummary();
  
  // Customization State
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [activeWidgets, setActiveWidgets] = useState<{id: string, visible: boolean}[]>(
    DEFAULT_WIDGETS.map(w => ({ id: w.id, visible: true }))
  );

  // Drag and Drop References
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  // Toggle Visibility
  const toggleWidget = (id: string) => {
    setActiveWidgets(prev => prev.map(w => 
      w.id === id ? { ...w, visible: !w.visible } : w
    ));
  };

  // Drag Handlers
  const handleDragStart = (e: React.DragEvent, position: number) => {
    dragItem.current = position;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnter = (e: React.DragEvent, position: number) => {
    e.preventDefault();
    dragOverItem.current = position;
  };

  const handleDragEnd = () => {
    const fromIndex = dragItem.current;
    const toIndex = dragOverItem.current;

    if (fromIndex !== null && toIndex !== null && fromIndex !== toIndex) {
      const copyListItems = [...activeWidgets];
      const dragItemContent = copyListItems[fromIndex];
      copyListItems.splice(fromIndex, 1);
      copyListItems.splice(toIndex, 0, dragItemContent);
      setActiveWidgets(copyListItems);
    }
    
    dragItem.current = null;
    dragOverItem.current = null;
  };

  // Render Logic based on ID
  const renderWidgetContent = (id: string) => {
    switch(id) {
      case 'net-worth':
        return (
          <StatCard 
            title="Patrimoine Net" 
            value={`${summary.netWorth.toLocaleString('fr-FR')} €`} 
            trend="+4.2% ce mois"
            trendType="positive"
            icon={<Building2 className="text-indigo-600" />} 
          />
        );
      case 'income':
        return (
          <StatCard 
            title="Revenus (Mois)" 
            value={`${summary.monthlyIncome.toLocaleString('fr-FR')} €`} 
            trend="vs N-1"
            trendType="neutral"
            icon={<ArrowUpRight className="text-emerald-600" />} 
          />
        );
      case 'expenses':
        return (
          <StatCard 
            title="Dépenses (Mois)" 
            value={`${summary.monthlyExpenses.toLocaleString('fr-FR')} €`} 
            trend="-2% vs Budget"
            trendType="positive"
            icon={<ArrowDownRight className="text-rose-600" />} 
          />
        );
      case 'cashflow':
        return (
          <StatCard 
            title="Cashflow" 
            value={`${summary.cashflow.toLocaleString('fr-FR')} €`} 
            trend={summary.cashflow > 0 ? "Capacité d'épargne" : "Déficit"}
            trendType={summary.cashflow > 0 ? 'positive' : 'negative'}
            icon={<Wallet className="text-blue-600" />} 
          />
        );
      case 'budget-chart':
        return (
          <Card title="Suivi Budgétaire (Réel vs Prévu)">
            <BudgetChart budget={budget} />
          </Card>
        );
      case 'expenses-pie':
        return (
          <Card title="Répartition Dépenses">
            <ExpensesPieChart transactions={transactions} />
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Dashboard Toolbar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Vue d'ensemble</h2>
          <p className="text-slate-500 text-xs">Situation financière en temps réel</p>
        </div>
        <button 
          onClick={() => setIsCustomizing(!isCustomizing)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isCustomizing ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
        >
          {isCustomizing ? <Save size={16} /> : <Layout size={16} />}
          {isCustomizing ? 'Terminer' : 'Personnaliser'}
        </button>
      </div>

      {/* Customization Panel */}
      {isCustomizing && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 animate-fade-in">
          <h4 className="text-sm font-bold text-slate-700 mb-3">Afficher / Masquer les widgets</h4>
          <div className="flex flex-wrap gap-3">
            {DEFAULT_WIDGETS.map(w => {
              const isActive = activeWidgets.find(aw => aw.id === w.id)?.visible;
              return (
                <button
                  key={w.id}
                  onClick={() => toggleWidget(w.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all
                    ${isActive 
                      ? 'bg-white border-indigo-200 text-indigo-700 shadow-sm' 
                      : 'bg-slate-100 border-slate-200 text-slate-400 grayscale'
                    }`}
                >
                  {isActive ? <Eye size={12} /> : <EyeOff size={12} />}
                  {w.title}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400 mt-3 italic">
            Astuce : Glissez et déposez les widgets ci-dessous pour les réorganiser.
          </p>
        </div>
      )}

      {/* Draggable Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {activeWidgets.map((widgetState, index) => {
          if (!widgetState.visible && !isCustomizing) return null;

          const widgetDef = DEFAULT_WIDGETS.find(w => w.id === widgetState.id);
          if (!widgetDef) return null;

          return (
            <div
              key={widgetState.id}
              className={`
                ${widgetDef.defaultSpan} 
                transition-all duration-200
                ${isCustomizing ? 'cursor-move ring-2 ring-dashed ring-transparent hover:ring-indigo-300 rounded-xl relative' : ''}
                ${!widgetState.visible ? 'opacity-50 grayscale scale-95' : ''}
              `}
              draggable={isCustomizing}
              onDragStart={(e) => handleDragStart(e, index)}
              onDragEnter={(e) => handleDragEnter(e, index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
            >
              {isCustomizing && (
                <div className="absolute top-2 right-2 z-10 p-1.5 bg-slate-900/10 rounded cursor-move text-slate-600 hover:text-indigo-600 hover:bg-white backdrop-blur-sm">
                   <GripVertical size={16} />
                </div>
              )}
              
              {renderWidgetContent(widgetState.id)}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TransactionsPage: React.FC = () => {
  const { transactions, addTransaction, members, chartOfAccounts, projects } = useFamily();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    label: '',
    amount: '',
    planCode: '', 
    memberId: members[0]?.id || '',
    projectId: '' 
  });

  const activeAccounts = chartOfAccounts.filter(a => a.isActive);

  // Expense Templates
  const templates = [
    { name: 'Courses', icon: '🛒', amount: '', label: 'Courses Supermarché', planCode: '601' },
    { name: 'Loyer', icon: '🏠', amount: '1200', label: 'Loyer Mensuel', planCode: '602' },
    { name: 'Essence', icon: '⛽', amount: '70', label: 'Plein Essence', planCode: '603' },
    { name: 'Resto', icon: '🍽️', amount: '', label: 'Restaurant', planCode: '606' },
  ];

  const applyTemplate = (t: typeof templates[0]) => {
    setFormData(prev => ({
      ...prev,
      label: t.label,
      amount: t.amount,
      planCode: t.planCode
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const planItem = chartOfAccounts.find(p => p.code === formData.planCode);
    if(!planItem || !formData.amount || !formData.memberId) return;

    const newTx: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      date: formData.date,
      label: formData.label,
      amount: parseFloat(formData.amount),
      type: planItem.defaultType,
      category: planItem.label,
      accountClass: planItem.class,
      memberId: formData.memberId,
      projectId: formData.projectId || undefined
    };

    addTransaction(newTx);
    setIsModalOpen(false);
    setFormData({ date: new Date().toISOString().split('T')[0], label: '', amount: '', planCode: '', memberId: members[0].id, projectId: '' });
  };

  return (
    <div className="space-y-6">
      <Card title="Journal des Opérations" action={
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 flex items-center gap-2"
        >
          <Plus size={16} />
          <span>Saisir une écriture</span>
        </button>
      }>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                <th className="pb-3 pl-2">Date</th>
                <th className="pb-3">Libellé</th>
                <th className="pb-3">Catégorie</th>
                <th className="pb-3">Projet</th>
                <th className="pb-3">Auteur</th>
                <th className="pb-3 text-right pr-2">Montant</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-5">
              {transactions.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="py-4 pl-2 text-slate-500 font-mono text-xs">{t.date}</td>
                  <td className="py-4 font-medium text-slate-800">{t.label}</td>
                  <td className="py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {t.category}
                    </span>
                  </td>
                  <td className="py-4">
                      {t.projectId && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-wider">
                              <Target size={10} />
                              {projects.find(p => p.id === t.projectId)?.name.substring(0, 15)}
                          </span>
                      )}
                  </td>
                  <td className="py-4 text-slate-500">
                     {members.find(m => m.id === t.memberId)?.name || 'Inconnu'}
                  </td>
                  <td className={`py-4 pr-2 text-right font-bold ${
                    t.type === TransactionType.REVENUE ? 'text-emerald-600' : 
                    t.type === TransactionType.EXPENSE ? 'text-slate-900' : 'text-blue-600'
                  }`}>
                    {t.type === TransactionType.REVENUE ? '+' : 
                     t.type === TransactionType.EXPENSE ? '-' : ''}
                    {t.amount.toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nouvelle Opération">
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1">
              <Zap size={12} className="text-amber-500" /> Raccourcis Rapides
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {templates.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => applyTemplate(t)}
                  className="flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-lg text-xs font-medium transition-colors whitespace-nowrap"
                >
                  <span>{t.icon}</span>
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Type & Catégorie</label>
            <select 
              required
              className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              value={formData.planCode}
              onChange={(e) => setFormData({...formData, planCode: e.target.value})}
            >
              <option value="">Sélectionner une catégorie...</option>
              {activeAccounts.map(item => (
                <option key={item.code} value={item.code}>
                   {item.code} - {item.label} ({item.defaultType === 'EXPENSE' ? 'Dépense' : 'Revenu'})
                </option>
              ))}
            </select>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Libellé</label>
             <input 
               type="text" 
               required
               placeholder="Ex: Courses Lidl"
               className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
               value={formData.label}
               onChange={(e) => setFormData({...formData, label: e.target.value})}
             />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Montant (€)</label>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                <input 
                  type="date" 
                  required
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Membre</label>
                <select 
                  required
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={formData.memberId}
                  onChange={(e) => setFormData({...formData, memberId: e.target.value})}
                >
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lier au Projet (Optionnel)</label>
                <select 
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={formData.projectId}
                  onChange={(e) => setFormData({...formData, projectId: e.target.value})}
                >
                  <option value="">Aucun</option>
                  {projects.filter(p => p.status === 'IN_PROGRESS').map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
          </div>

          <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">
            Enregistrer
          </button>
        </form>
      </Modal>
    </div>
  );
};

const CalendarPage: React.FC = () => {
    const { subscriptions, transactions, liabilities } = useFamily();
    const [currentDate, setCurrentDate] = useState(new Date());

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 is Sunday
    const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    
    // Adjust for French calendar (Monday start)
    const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; 

    const monthName = currentDate.toLocaleString('fr-FR', { month: 'long', year: 'numeric' });

    // Events Logic
    const getEventsForDay = (day: number) => {
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const events = [];

        // 1. Transactions (History)
        const dayTxs = transactions.filter(t => t.date === dateStr);
        dayTxs.forEach(t => events.push({ type: 'TX', label: t.label, amount: t.amount, isExpense: t.type === 'EXPENSE' }));

        // 2. Subscriptions (Forecast)
        subscriptions.forEach(sub => {
            const subDate = new Date(sub.nextPaymentDate);
            // Simple check if it falls on this day of the month (approx for monthly)
            // For real production, use a library like RRule
            if (sub.frequency === 'MONTHLY' && subDate.getDate() === day && sub.isActive && day > new Date().getDate()) {
                events.push({ type: 'SUB', label: sub.name, amount: sub.amount, isExpense: true });
            }
        });

        // 3. Liabilities (Loans)
        liabilities.forEach(l => {
             // Mock loan date usually 5th of month
             if (day === 5 && l.remainingAmount > 0 && day > new Date().getDate()) {
                 events.push({ type: 'LOAN', label: l.name, amount: l.monthlyPayment, isExpense: true });
             }
        });

        return events;
    };

    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-full"><ChevronLeft /></button>
                <h2 className="text-xl font-bold text-slate-800 capitalize">{monthName}</h2>
                <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-full"><ChevronRightIcon /></button>
            </div>

            <div className="grid grid-cols-7 gap-4 text-center mb-2">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(d => (
                    <div key={d} className="text-xs font-bold text-slate-400 uppercase tracking-wider">{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-4 auto-rows-fr">
                {/* Empty Cells */}
                {Array.from({ length: startOffset }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-32 bg-slate-50/50 rounded-xl border border-transparent"></div>
                ))}

                {/* Days */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const events = getEventsForDay(day);
                    const isToday = new Date().getDate() === day && new Date().getMonth() === currentDate.getMonth();

                    return (
                        <div key={day} className={`h-32 bg-white rounded-xl border border-slate-100 p-2 overflow-y-auto ${isToday ? 'ring-2 ring-indigo-500' : ''}`}>
                            <div className={`text-xs font-bold mb-2 flex justify-between items-center ${isToday ? 'text-indigo-600' : 'text-slate-400'}`}>
                                <span>{day}</span>
                                {events.length > 0 && <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>}
                            </div>
                            <div className="space-y-1">
                                {events.map((ev, idx) => (
                                    <div key={idx} className={`text-[10px] px-1.5 py-0.5 rounded truncate ${ev.isExpense ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                        {ev.isExpense ? '-' : '+'}{Math.round(ev.amount)}€ <span className="opacity-75">{ev.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center gap-4">
                     <div className="p-2 bg-indigo-200 text-indigo-700 rounded-full"><Calendar size={20}/></div>
                     <div>
                         <p className="text-xs text-indigo-800 font-bold uppercase">Projection Fin de Mois</p>
                         <p className="text-sm text-indigo-600">Solde estimé : <span className="font-bold">+450.00 €</span></p>
                     </div>
                </div>
            </div>
        </div>
    );
};

const DocumentsPage: React.FC = () => {
    const { documents, addDocument, removeDocument, members } = useFamily();
    const [filterCategory, setFilterCategory] = useState<string>('ALL');
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Preview State
    const [previewDoc, setPreviewDoc] = useState<FamilyDocument | null>(null);
    
    // Upload Mock Form
    const [newDoc, setNewDoc] = useState<{title: string; category: string}>({ title: '', category: 'OTHER' });

    const filteredDocs = documents.filter(doc => {
        const matchesCat = filterCategory === 'ALL' || doc.category === filterCategory;
        const matchesSearch = doc.title.toLowerCase().includes(search.toLowerCase()) || doc.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()));
        return matchesCat && matchesSearch;
    });

    const handleUpload = (e: React.FormEvent) => {
        e.preventDefault();
        if(newDoc.title) {
            const doc: FamilyDocument = {
                id: Date.now().toString(),
                title: newDoc.title,
                category: newDoc.category as any,
                uploadDate: new Date().toISOString().split('T')[0],
                fileType: 'PDF',
                size: '1.5 Mo',
                isConfidential: true
            };
            addDocument(doc);
            setIsModalOpen(false);
            setNewDoc({ title: '', category: 'OTHER' });
        }
    };

    const handleDownload = (doc: FamilyDocument) => {
        alert(`Téléchargement de "${doc.title}" lancé...`);
    };

    const getCategoryLabel = (cat: string) => {
        const map: Record<string, string> = {
            'IDENTITY': 'Identité', 'HOUSING': 'Logement', 'FINANCE': 'Banque', 'TAX': 'Impôts', 'INSURANCE': 'Assurance', 'OTHER': 'Autre'
        };
        return map[cat] || cat;
    };

    const getIcon = (cat: string) => {
         switch(cat) {
            case 'IDENTITY': return <UserCircle className="text-blue-500" />;
            case 'HOUSING': return <Building2 className="text-amber-500" />;
            case 'FINANCE': return <Wallet className="text-emerald-500" />;
            case 'TAX': return <Scale className="text-slate-500" />;
            case 'INSURANCE': return <Shield className="text-red-500" />;
            default: return <FileText className="text-slate-400" />;
         }
    };

    return (
        <div className="space-y-6 animate-fade-in">
             <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                 <div className="relative w-full md:w-96">
                     <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                     <input 
                        type="text" 
                        placeholder="Rechercher un document..." 
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                     />
                 </div>
                 <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800">
                     <UploadCloud size={18} /> Uploader
                 </button>
             </div>

             <div className="flex gap-2 overflow-x-auto pb-2">
                 {['ALL', 'IDENTITY', 'HOUSING', 'FINANCE', 'TAX', 'INSURANCE'].map(cat => (
                     <button 
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${filterCategory === cat ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                     >
                         {cat === 'ALL' ? 'Tous' : getCategoryLabel(cat)}
                     </button>
                 ))}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 {filteredDocs.map(doc => (
                     <div key={doc.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
                         <div className="flex justify-between items-start mb-3">
                             <div className="p-2 bg-slate-50 rounded-lg">{getIcon(doc.category)}</div>
                             {doc.isConfidential && (
                                <span title="Confidentiel">
                                  <Lock size={14} className="text-amber-500" />
                                </span>
                             )}
                         </div>
                         <h4 className="font-bold text-slate-800 text-sm mb-1 truncate">{doc.title}</h4>
                         <p className="text-xs text-slate-400 mb-3">{doc.uploadDate} • {doc.size}</p>
                         
                         <div className="flex gap-1 flex-wrap mb-4">
                             {doc.tags?.map(tag => (
                                 <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{tag}</span>
                             ))}
                             <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">{doc.fileType}</span>
                         </div>

                         <div className="flex gap-2">
                             <button 
                                onClick={() => setPreviewDoc(doc)}
                                className="flex-1 bg-slate-900 text-white py-1.5 rounded-lg text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                 Ouvrir
                             </button>
                             <button 
                                onClick={() => removeDocument(doc.id)}
                                className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                             >
                                 <Trash2 size={16} />
                             </button>
                         </div>
                     </div>
                 ))}
             </div>

             {/* Upload Modal */}
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajouter un document">
                 <form onSubmit={handleUpload} className="space-y-4">
                     <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50 cursor-pointer hover:bg-slate-100 transition-colors">
                         <UploadCloud className="mx-auto text-slate-400 mb-2" size={32} />
                         <p className="text-sm text-slate-600 font-medium">Glissez un fichier ici</p>
                         <p className="text-xs text-slate-400">ou cliquez pour parcourir</p>
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Titre</label>
                         <input type="text" required className="w-full p-2 border border-slate-300 rounded-lg" value={newDoc.title} onChange={e => setNewDoc({...newDoc, title: e.target.value})} />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Catégorie</label>
                         <select className="w-full p-2 border border-slate-300 rounded-lg" value={newDoc.category} onChange={e => setNewDoc({...newDoc, category: e.target.value})}>
                             <option value="IDENTITY">Identité</option>
                             <option value="HOUSING">Logement</option>
                             <option value="FINANCE">Finance</option>
                             <option value="TAX">Impôts</option>
                             <option value="INSURANCE">Assurance</option>
                             <option value="OTHER">Autre</option>
                         </select>
                     </div>
                     <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 mt-2">Enregistrer</button>
                 </form>
             </Modal>

             {/* Preview Modal */}
             {previewDoc && (
                 <Modal isOpen={!!previewDoc} onClose={() => setPreviewDoc(null)} title={previewDoc.title}>
                     <div className="space-y-6">
                         <div className="bg-slate-100 h-64 rounded-xl flex items-center justify-center border border-slate-200">
                             <div className="text-center">
                                 <FileText size={48} className="text-slate-300 mx-auto mb-2" />
                                 <p className="text-slate-500 text-sm">Prévisualisation simulée</p>
                                 <p className="text-xs text-slate-400 font-mono">{previewDoc.fileType} • {previewDoc.size}</p>
                             </div>
                         </div>
                         <div className="bg-slate-50 p-4 rounded-lg text-sm space-y-2">
                             <div className="flex justify-between">
                                 <span className="text-slate-500">Catégorie</span>
                                 <span className="font-medium text-slate-800">{getCategoryLabel(previewDoc.category)}</span>
                             </div>
                             <div className="flex justify-between">
                                 <span className="text-slate-500">Date d'ajout</span>
                                 <span className="font-medium text-slate-800">{previewDoc.uploadDate}</span>
                             </div>
                             <div className="flex justify-between">
                                 <span className="text-slate-500">Confidentialité</span>
                                 <span className={`font-bold ${previewDoc.isConfidential ? 'text-amber-600' : 'text-emerald-600'}`}>
                                     {previewDoc.isConfidential ? 'Restreint' : 'Public'}
                                 </span>
                             </div>
                         </div>
                         <div className="flex gap-3">
                             <button 
                                onClick={() => handleDownload(previewDoc)}
                                className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-bold hover:bg-indigo-700 flex items-center justify-center gap-2"
                             >
                                 <Download size={18} /> Télécharger
                             </button>
                             <button 
                                onClick={() => setPreviewDoc(null)}
                                className="flex-1 bg-white border border-slate-200 text-slate-700 py-2.5 rounded-lg font-bold hover:bg-slate-50"
                             >
                                 Fermer
                             </button>
                         </div>
                     </div>
                 </Modal>
             )}
        </div>
    );
};

const PlanComptablePage: React.FC = () => {
    const { chartOfAccounts, updateAccount, addAccount } = useFamily();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editAccount, setEditAccount] = useState<ChartOfAccountItem | null>(null);
    const [showArchived, setShowArchived] = useState(false); 

    const [newAccount, setNewAccount] = useState<{code: string, label: string, class: string, defaultType: string}>({
        code: '', label: '', class: '6', defaultType: 'EXPENSE'
    });

    const handleToggleActive = (code: string, currentStatus: boolean) => {
        updateAccount(code, { isActive: !currentStatus });
    };

    const handleToggleDefault = (code: string, currentDefault: boolean | undefined) => {
        updateAccount(code, { isDefault: !currentDefault });
    };

    const handleCreateAccount = (e: React.FormEvent) => {
        e.preventDefault();
        const account: ChartOfAccountItem = {
            code: newAccount.code,
            label: newAccount.label,
            class: parseInt(newAccount.class) as AccountClass,
            defaultType: newAccount.defaultType as TransactionType,
            isActive: true,
            isCustom: true // Mark as custom
        };
        addAccount(account);
        setIsModalOpen(false);
        setNewAccount({ code: '', label: '', class: '6', defaultType: 'EXPENSE' });
    };

    const handleUpdateLabel = (e: React.FormEvent) => {
        e.preventDefault();
        if(editAccount) {
            updateAccount(editAccount.code, { label: editAccount.label });
            setEditAccount(null);
        }
    };

    const visibleAccounts = chartOfAccounts.filter(acc => showArchived || acc.isActive);

    const groupedAccounts = visibleAccounts.reduce((acc, curr) => {
        (acc[curr.class] = acc[curr.class] || []).push(curr);
        return acc;
    }, {} as Record<number, ChartOfAccountItem[]>);

    const classLabels: Record<number, string> = {
        1: 'Classe 1 - Capitaux',
        2: 'Classe 2 - Immobilisations',
        3: 'Classe 3 - Stocks',
        4: 'Classe 4 - Tiers',
        5: 'Classe 5 - Trésorerie',
        6: 'Classe 6 - Charges',
        7: 'Classe 7 - Produits',
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Card title="Plan Comptable Familial" action={
                <div className="flex gap-2">
                    <button 
                        onClick={() => setShowArchived(!showArchived)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 border transition-colors ${showArchived ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                    >
                        {showArchived ? <Eye size={16} /> : <EyeOff size={16} />}
                        {showArchived ? 'Masquer Archives' : 'Voir Archives'}
                    </button>
                    <button onClick={() => setIsModalOpen(true)} className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2">
                        <Plus size={16} /> Ajouter un compte
                    </button>
                </div>
            }>
                <div className="space-y-6">
                    {[1, 2, 3, 4, 5, 6, 7].map(classNum => {
                        const accounts = groupedAccounts[classNum];
                        if (!accounts || accounts.length === 0) return null;
                        
                        return (
                            <div key={classNum} className="border border-slate-200 rounded-lg overflow-hidden">
                                <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center">
                                    <h4 className="font-bold text-slate-700 text-sm">{classLabels[classNum]}</h4>
                                    <span className="bg-white px-2 py-0.5 rounded text-xs text-slate-500 font-medium border border-slate-200">{accounts.length} comptes</span>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {accounts.map(acc => (
                                        <div key={acc.code} className={`flex items-center justify-between px-4 py-3 hover:bg-slate-50 group transition-colors duration-200 ${!acc.isActive ? 'bg-slate-100/50 grayscale opacity-60' : 'bg-white'}`}>
                                            <div className="flex items-center gap-4">
                                                <span className={`font-mono text-xs w-12 px-1 py-0.5 rounded text-center border ${!acc.isActive ? 'bg-slate-200 text-slate-500 border-slate-300' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>{acc.code}</span>
                                                <div className="flex flex-col">
                                                     <div className="flex items-center gap-2">
                                                         <span className={`font-medium text-sm ${!acc.isActive ? 'text-slate-500 line-through decoration-slate-300' : 'text-slate-800'}`}>{acc.label}</span>
                                                         
                                                         {acc.isDefault && (
                                                             <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200" title="Compte par défaut">
                                                                <Star size={8} fill="currentColor" /> DÉFAUT
                                                             </span>
                                                         )}

                                                         {acc.isCustom ? (
                                                             <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 border border-indigo-200" title="Compte personnalisé">
                                                                PERSO
                                                             </span>
                                                         ) : (
                                                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200" title="Compte standard système">
                                                                SYSTEM
                                                             </span>
                                                         )}
                                                         
                                                         {!acc.isActive && (
                                                            <span className="text-[10px] text-slate-400 italic bg-slate-200 px-1 rounded flex items-center gap-1"><Archive size={8} /> Archivé</span>
                                                         )}
                                                     </div>
                                                     <span className="text-[10px] text-slate-400 uppercase">{acc.defaultType}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                 <button
                                                    onClick={() => handleToggleDefault(acc.code, acc.isDefault)}
                                                    className={`p-1.5 rounded transition-colors ${acc.isDefault ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-amber-500 hover:bg-slate-50'}`}
                                                    title={acc.isDefault ? "Retirer favori" : "Définir comme compte par défaut"}
                                                 >
                                                    <Star size={16} fill={acc.isDefault ? "currentColor" : "none"} />
                                                 </button>

                                                 <button 
                                                    onClick={() => setEditAccount(acc)}
                                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                    title="Renommer"
                                                    disabled={!acc.isActive}
                                                 >
                                                    <Edit2 size={16} />
                                                 </button>
                                                 
                                                 <button 
                                                    onClick={() => handleToggleActive(acc.code, acc.isActive)}
                                                    className={`p-1.5 rounded transition-colors ${acc.isActive ? 'text-slate-400 hover:text-red-500 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                                                    title={acc.isActive ? "Archiver ce compte" : "Restaurer ce compte"}
                                                 >
                                                    {acc.isActive ? <Trash2 size={16} /> : <CheckCircle2 size={16} />}
                                                 </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajouter un Compte">
                <form onSubmit={handleCreateAccount} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Classe Comptable</label>
                             <select 
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={newAccount.class}
                                onChange={e => setNewAccount({...newAccount, class: e.target.value})}
                             >
                                 {Object.entries(classLabels).map(([key, label]) => (
                                     <option key={key} value={key}>{label}</option>
                                 ))}
                             </select>
                        </div>
                         <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Type par défaut</label>
                             <select 
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={newAccount.defaultType}
                                onChange={e => setNewAccount({...newAccount, defaultType: e.target.value})}
                             >
                                 <option value="EXPENSE">Dépense (Charge)</option>
                                 <option value="REVENUE">Revenu (Produit)</option>
                                 <option value="ASSET_ACQUISITION">Investissement</option>
                                 <option value="DEBT_PAYMENT">Dette / Remboursement</option>
                             </select>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-1">
                             <label className="block text-sm font-medium text-slate-700 mb-1">Code</label>
                             <input 
                                type="text" 
                                required
                                placeholder="ex: 6011"
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={newAccount.code}
                                onChange={e => setNewAccount({...newAccount, code: e.target.value})}
                             />
                        </div>
                        <div className="col-span-2">
                             <label className="block text-sm font-medium text-slate-700 mb-1">Libellé</label>
                             <input 
                                type="text" 
                                required
                                placeholder="ex: Alimentation Bio"
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={newAccount.label}
                                onChange={e => setNewAccount({...newAccount, label: e.target.value})}
                             />
                        </div>
                    </div>
                    
                    <div className="bg-amber-50 border border-amber-200 rounded p-3 text-xs text-amber-800">
                        Astuce : Pour créer un sous-compte, utilisez un code plus long. Ex: Si 601 est Alimentation, créez 6011 pour "Bio".
                    </div>

                    <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-lg font-bold hover:bg-slate-800 mt-2">
                        Créer le compte
                    </button>
                </form>
            </Modal>

            {editAccount && (
                <Modal isOpen={!!editAccount} onClose={() => setEditAccount(null)} title="Renommer le compte">
                     <form onSubmit={handleUpdateLabel} className="space-y-4">
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Nouveau Libellé</label>
                             <input 
                                type="text" 
                                required
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={editAccount.label}
                                onChange={e => setEditAccount({...editAccount, label: e.target.value})}
                             />
                        </div>
                        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 mt-2">
                            Sauvegarder
                        </button>
                     </form>
                </Modal>
            )}
        </div>
    );
};

const ReportsPage: React.FC = () => {
    const { transactions, chartOfAccounts } = useFamily();
    const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedType, setSelectedType] = useState<string>('ALL');
    const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

    const filteredTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        const dateMatch = tDate >= start && tDate <= end;
        const typeMatch = selectedType === 'ALL' || t.type === selectedType;
        const catMatch = selectedCategory === 'ALL' || t.category === selectedCategory;

        return dateMatch && typeMatch && catMatch;
    });

    const totalDebit = filteredTransactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);

    const totalCredit = filteredTransactions
        .filter(t => t.type === TransactionType.REVENUE)
        .reduce((sum, t) => sum + t.amount, 0);

    const exportCSV = () => {
        const headers = ['Date', 'Libellé', 'Catégorie', 'Type', 'Montant'];
        const rows = filteredTransactions.map(t => [
            t.date,
            `"${t.label.replace(/"/g, '""')}"`,
            `"${t.category}"`,
            t.type,
            t.amount.toFixed(2)
        ]);

        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Rapport_Financy_${startDate}_${endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6 animate-fade-in print:p-0">
             {/* Report Filters */}
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm print:hidden">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-end">
                    <div className="flex flex-wrap gap-4 w-full md:w-auto">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Du</label>
                            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                        </div>
                        <div>
                             <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Au</label>
                            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                        </div>
                        <div>
                             <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type</label>
                            <select value={selectedType} onChange={e => setSelectedType(e.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm w-32">
                                <option value="ALL">Tout</option>
                                <option value="EXPENSE">Dépenses</option>
                                <option value="REVENUE">Revenus</option>
                            </select>
                        </div>
                        <div>
                             <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Catégorie</label>
                            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm w-48">
                                <option value="ALL">Toutes</option>
                                {chartOfAccounts.map(c => (
                                    <option key={c.code} value={c.label}>{c.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                         <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
                             <Printer size={16} /> Imprimer / PDF
                         </button>
                         <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-colors">
                             <Download size={16} /> Export CSV
                         </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    title="Total Recettes" 
                    value={`${totalCredit.toLocaleString()} €`} 
                    icon={<ArrowUpRight className="text-emerald-600" />}
                    trendType="positive"
                />
                <StatCard 
                    title="Total Dépenses" 
                    value={`${totalDebit.toLocaleString()} €`} 
                    icon={<ArrowDownRight className="text-red-600" />}
                    trendType="negative"
                />
                <StatCard 
                    title="Solde Période" 
                    value={`${(totalCredit - totalDebit).toLocaleString()} €`} 
                    icon={<Scale className="text-blue-600" />}
                    trendType={(totalCredit - totalDebit) >= 0 ? 'positive' : 'negative'}
                />
            </div>

            <Card title={`Rapport détaillé (${filteredTransactions.length} opérations)`}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                                <th className="p-3 pl-4">Date</th>
                                <th className="p-3">Libellé</th>
                                <th className="p-3">Catégorie</th>
                                <th className="p-3">Type</th>
                                <th className="p-3 text-right pr-4">Montant</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredTransactions.length > 0 ? (
                                filteredTransactions.map(t => (
                                    <tr key={t.id} className="hover:bg-slate-50">
                                        <td className="p-3 pl-4 text-slate-500 font-mono text-xs">{t.date}</td>
                                        <td className="p-3 font-medium text-slate-800">{t.label}</td>
                                        <td className="p-3">
                                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs">{t.category}</span>
                                        </td>
                                        <td className="p-3 text-xs text-slate-500">{t.type}</td>
                                        <td className={`p-3 pr-4 text-right font-bold ${t.type === 'REVENUE' ? 'text-emerald-600' : 'text-slate-700'}`}>
                                            {t.type === 'EXPENSE' ? '-' : '+'}{t.amount.toLocaleString()} €
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-slate-400 italic">
                                        Aucune opération trouvée pour ces critères.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        <tfoot className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                            <tr>
                                <td colSpan={4} className="p-3 text-right">Total Période :</td>
                                <td className="p-3 pr-4 text-right">{(totalCredit - totalDebit).toLocaleString()} €</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const BilanPage: React.FC = () => {
    const { assets, liabilities, getFinancialSummary } = useFamily();
    const summary = getFinancialSummary();
    const { totalAssets, totalLiabilities, netWorth } = summary;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Actif" 
          value={`${totalAssets.toLocaleString('fr-FR')} €`} 
          trend="Possessions"
          trendType="positive"
          icon={<Building2 className="text-emerald-600" />} 
        />
        <StatCard 
          title="Total Passif" 
          value={`${totalLiabilities.toLocaleString('fr-FR')} €`} 
          trend="Dettes"
          trendType="negative"
          icon={<TrendingDown className="text-red-600" />} 
        />
        <StatCard 
          title="Patrimoine Net" 
          value={`${netWorth.toLocaleString('fr-FR')} €`} 
          trend="Actif - Passif"
          trendType="neutral"
          icon={<Scale className="text-indigo-600" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Structure du Patrimoine (Actif)">
          <div className="flex flex-col items-center">
            <AssetsDistributionChart assets={assets} />
          </div>
        </Card>

        <Card title="Répartition des Dettes (Passif)">
          <div className="flex flex-col items-center">
            <LiabilitiesDistributionChart liabilities={liabilities} />
          </div>
        </Card>
      </div>
    </div>
  );
};

const ResultatPage: React.FC = () => {
    const { transactions } = useFamily();
    const [period, setPeriod] = useState<string>('Mois en cours (Oct 2023)');

    const revenues = transactions.filter(t => t.type === TransactionType.REVENUE || t.accountClass === AccountClass.PRODUITS);
    const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE || t.accountClass === AccountClass.CHARGES);

    const totalRevenue = revenues.reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
    const result = totalRevenue - totalExpense;

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <p className="text-slate-500">Aperçu de la performance financière sur la période.</p>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm text-sm">
                    <Filter size={16} className="text-slate-400" />
                    <span className="font-medium text-slate-700">Période:</span>
                    <select 
                        value={period} 
                        onChange={(e) => setPeriod(e.target.value)}
                        className="bg-transparent border-none focus:outline-none text-slate-900 font-semibold cursor-pointer"
                    >
                        <option>Mois en cours (Oct 2023)</option>
                        <option>Année 2023</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard 
                    title="Total Produits" 
                    value={`${totalRevenue.toLocaleString()} €`} 
                    icon={<ArrowUpRight className="text-emerald-600" />}
                    trendType="positive"
                />
                <StatCard 
                    title="Total Charges" 
                    value={`${totalExpense.toLocaleString()} €`} 
                    icon={<ArrowDownRight className="text-red-600" />}
                    trendType="negative"
                />
                <StatCard 
                    title="Résultat Net" 
                    value={`${result > 0 ? '+' : ''}${result.toLocaleString()} €`} 
                    icon={<TrendingUp className={result >= 0 ? "text-emerald-600" : "text-red-600"} />}
                    trend={result >= 0 ? "Excédent" : "Déficit"}
                    trendType={result >= 0 ? 'positive' : 'negative'}
                />
            </div>

            <Card title="Comparatif Produits / Charges">
                <IncomeVsExpenseChart income={totalRevenue} expense={totalExpense} />
            </Card>
        </div>
    );
};

const SubscriptionsPage: React.FC = () => {
    const { subscriptions, addSubscription, chartOfAccounts } = useFamily();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newSub, setNewSub] = useState<Partial<Subscription>>({
        name: '', amount: 0, frequency: 'MONTHLY', nextPaymentDate: new Date().toISOString().split('T')[0], category: '', isActive: true
    });
    
     const handleAddSub = (e: React.FormEvent) => {
        e.preventDefault();
        if(newSub.name && newSub.amount) {
            addSubscription({
                id: Math.random().toString(36).substr(2, 9),
                name: newSub.name,
                amount: Number(newSub.amount),
                frequency: newSub.frequency as any,
                nextPaymentDate: newSub.nextPaymentDate!,
                category: newSub.category || 'Abonnements',
                isActive: true
            });
            setIsModalOpen(false);
            setNewSub({ name: '', amount: 0, frequency: 'MONTHLY', nextPaymentDate: new Date().toISOString().split('T')[0], category: '' });
        }
    };
    const monthlyCost = subscriptions.reduce((acc, sub) => {
        if (!sub.isActive) return acc;
        if (sub.frequency === 'MONTHLY') return acc + sub.amount;
        if (sub.frequency === 'YEARLY') return acc + (sub.amount / 12);
        if (sub.frequency === 'WEEKLY') return acc + (sub.amount * 4);
        return acc;
    }, 0);

    return (
        <div className="space-y-6 animate-fade-in">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <StatCard 
                    title="Coût Mensuel Fixe" 
                    value={`${monthlyCost.toFixed(2)} €`}
                    trend="Charges Récurrentes"
                    trendType="negative"
                    icon={<Repeat className="text-indigo-600" />}
                 />
                 <StatCard 
                    title="Coût Annuel Estimé" 
                    value={`${(monthlyCost * 12).toFixed(2)} €`}
                    trend="Projection"
                    trendType="neutral"
                    icon={<Calendar className="text-slate-600" />}
                 />
             </div>
             <div className="flex justify-between items-center">
                 <h2 className="text-xl font-bold text-slate-800">Abonnements Actifs</h2>
                 <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800">
                     <Plus size={16} /> Ajouter
                 </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {subscriptions.map(sub => (
                     <div key={sub.id} className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between group hover:border-indigo-100 transition-all">
                         <div className="flex items-center gap-4">
                             <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-500 font-bold border border-slate-100">
                                 {sub.name.charAt(0)}
                             </div>
                             <div>
                                 <h4 className="font-bold text-slate-800">{sub.name}</h4>
                                 <p className="text-xs text-slate-500">{sub.category}</p>
                                 <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                                     <Clock size={10} /> Prochain: {new Date(sub.nextPaymentDate).toLocaleDateString()}
                                 </div>
                             </div>
                         </div>
                         <div className="text-right">
                             <p className="font-bold text-lg text-slate-900">{sub.amount}€</p>
                             <span className="text-xs text-slate-400 uppercase font-medium">{sub.frequency === 'MONTHLY' ? '/ mois' : '/ an'}</span>
                         </div>
                     </div>
                 ))}
             </div>
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nouvel Abonnement">
                 <form onSubmit={handleAddSub} className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Nom du service</label>
                         <input type="text" required placeholder="Netflix, Spotify..." className="w-full p-2 border border-slate-300 rounded-lg" value={newSub.name} onChange={e => setNewSub({...newSub, name: e.target.value})} />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Montant (€)</label>
                             <input type="number" step="0.01" required className="w-full p-2 border border-slate-300 rounded-lg" value={newSub.amount} onChange={e => setNewSub({...newSub, amount: Number(e.target.value)})} />
                         </div>
                         <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Fréquence</label>
                             <select className="w-full p-2 border border-slate-300 rounded-lg" value={newSub.frequency} onChange={e => setNewSub({...newSub, frequency: e.target.value as any})}>
                                 <option value="MONTHLY">Mensuel</option>
                                 <option value="YEARLY">Annuel</option>
                                 <option value="WEEKLY">Hebdomadaire</option>
                             </select>
                         </div>
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Catégorie</label>
                         <select className="w-full p-2 border border-slate-300 rounded-lg" value={newSub.category} onChange={e => setNewSub({...newSub, category: e.target.value})}>
                            <option value="">Choisir...</option>
                             {chartOfAccounts.filter(c => c.class === AccountClass.CHARGES).map(c => (
                                 <option key={c.code} value={c.label}>{c.label}</option>
                             ))}
                         </select>
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Prochain paiement</label>
                         <input type="date" className="w-full p-2 border border-slate-300 rounded-lg" value={newSub.nextPaymentDate} onChange={e => setNewSub({...newSub, nextPaymentDate: e.target.value})} />
                     </div>
                     <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-lg font-bold hover:bg-slate-800 mt-2">Ajouter</button>
                 </form>
             </Modal>
        </div>
    )
}

const InternalDebtsPage: React.FC = () => {
    const { internalDebts, members, addInternalDebt } = useFamily();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDebt, setNewDebt] = useState<Partial<InternalDebt>>({
      debtorId: '', creditorId: '', amount: 0, startDate: new Date().toISOString().split('T')[0], expectedRepaymentDate: '', description: ''
  });
  const getMemberName = (id: string) => members.find(m => m.id === id)?.name || 'Inconnu';
  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if(newDebt.debtorId && newDebt.creditorId && newDebt.amount) {
          addInternalDebt({
              id: Math.random().toString(36).substr(2, 9),
              debtorId: newDebt.debtorId,
              creditorId: newDebt.creditorId,
              amount: Number(newDebt.amount),
              startDate: newDebt.startDate || new Date().toISOString(),
              expectedRepaymentDate: newDebt.expectedRepaymentDate,
              status: 'PENDING',
              description: newDebt.description
          });
          setIsModalOpen(false);
          setNewDebt({ debtorId: '', creditorId: '', amount: 0, startDate: new Date().toISOString().split('T')[0], description: '' });
      }
  };
  const totalInternal = internalDebts.reduce((acc, curr) => acc + curr.amount, 0);

  return (
      <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <StatCard 
                  title="Total des Dettes Internes" 
                  value={`${totalInternal.toLocaleString()} €`}
                  icon={<User className="text-purple-600" />}
                  trend={`${internalDebts.length} dettes actives`}
                  trendType="neutral"
              />
              <button onClick={() => setIsModalOpen(true)} className="bg-slate-900 text-white px-4 py-3 rounded-lg font-bold shadow-md hover:bg-slate-800 flex items-center gap-2">
                  <Plus size={18} /> Nouvelle Dette
              </button>
          </div>
          <Card title="Dettes entre membres">
              <div className="overflow-x-auto">
                  <table className="w-full text-left">
                      <thead>
                          <tr className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100">
                              <th className="pb-3 pl-2">Débiteur (Doit)</th>
                              <th className="pb-3"></th>
                              <th className="pb-3">Créditeur (A prêté)</th>
                              <th className="pb-3">Montant</th>
                              <th className="pb-3">Date Prêt</th>
                              <th className="pb-3">Échéance</th>
                              <th className="pb-3">Motif</th>
                              <th className="pb-3">Statut</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-5">
                          {internalDebts.map(debt => (
                              <tr key={debt.id} className="hover:bg-slate-50 group">
                                  <td className="py-4 pl-2 font-medium text-slate-800">{getMemberName(debt.debtorId)}</td>
                                  <td className="py-4 text-slate-400"><ArrowRight size={16}/></td>
                                  <td className="py-4 font-medium text-slate-800">{getMemberName(debt.creditorId)}</td>
                                  <td className="py-4 font-bold text-slate-900">{debt.amount} €</td>
                                  <td className="py-4 text-slate-500">{new Date(debt.startDate).toLocaleDateString()}</td>
                                  <td className="py-4 text-slate-500">{debt.expectedRepaymentDate ? new Date(debt.expectedRepaymentDate).toLocaleDateString() : '-'}</td>
                                  <td className="py-4 text-slate-500 italic max-w-xs truncate">{debt.description}</td>
                                  <td className="py-4"><span className={`px-2 py-1 rounded text-xs font-bold ${debt.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{debt.status === 'PENDING' ? 'EN COURS' : 'PAYÉ'}</span></td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </Card>
          <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Enregistrer une dette interne">
              <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Qui doit ? (Débiteur)</label>
                          <select required className="w-full p-2 border border-slate-300 rounded-lg" value={newDebt.debtorId} onChange={e => setNewDebt({...newDebt, debtorId: e.target.value})}>
                              <option value="">Sélectionner...</option>
                              {members.map(m => <option key={m.id} value={m.id} disabled={m.id === newDebt.creditorId}>{m.name}</option>)}
                          </select>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Qui prête ? (Créditeur)</label>
                          <select required className="w-full p-2 border border-slate-300 rounded-lg" value={newDebt.creditorId} onChange={e => setNewDebt({...newDebt, creditorId: e.target.value})}>
                              <option value="">Sélectionner...</option>
                              {members.map(m => <option key={m.id} value={m.id} disabled={m.id === newDebt.debtorId}>{m.name}</option>)}
                          </select>
                      </div>
                  </div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Montant (€)</label><input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" value={newDebt.amount || ''} onChange={e => setNewDebt({...newDebt, amount: parseFloat(e.target.value)})} /></div>
                  <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Date du prêt</label><input type="date" required className="w-full p-2 border border-slate-300 rounded-lg" value={newDebt.startDate} onChange={e => setNewDebt({...newDebt, startDate: e.target.value})} /></div>
                      <div><label className="block text-sm font-medium text-slate-700 mb-1">Remboursement prévu</label><input type="date" className="w-full p-2 border border-slate-300 rounded-lg" value={newDebt.expectedRepaymentDate || ''} onChange={e => setNewDebt({...newDebt, expectedRepaymentDate: e.target.value})} /></div>
                  </div>
                  <div><label className="block text-sm font-medium text-slate-700 mb-1">Motif / Description</label><textarea className="w-full p-2 border border-slate-300 rounded-lg" placeholder="Ex: Avance pour achat ordinateur" rows={2} value={newDebt.description} onChange={e => setNewDebt({...newDebt, description: e.target.value})} /></div>
                  <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">Enregistrer la dette</button>
              </form>
          </Modal>
      </div>
  );
};

const AssetsPage: React.FC = () => {
    const { assets, addAsset, removeAsset, liabilities, addLiability, removeLiability } = useFamily();
    
    // Asset Modal State
    const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
    const [newAsset, setNewAsset] = useState<{name: string; type: Asset['type']; value: string; acquisitionDate: string; description: string;}>({
        name: '', type: 'REAL_ESTATE', value: '', acquisitionDate: new Date().toISOString().split('T')[0], description: ''
    });

    // Liability Modal State
    const [isLiabilityModalOpen, setIsLiabilityModalOpen] = useState(false);
    const [newLiability, setNewLiability] = useState<{name: string; totalAmount: string; remainingAmount: string; monthlyPayment: string; interestRate: string; endDate: string; creditor: string}>({
        name: '', totalAmount: '', remainingAmount: '', monthlyPayment: '', interestRate: '0', endDate: '', creditor: ''
    });

    // Create Asset
    const handleCreateAsset = (e: React.FormEvent) => {
        e.preventDefault();
        if(newAsset.name && newAsset.value) {
            const asset: Asset = {
                id: Math.random().toString(36).substr(2, 9),
                name: newAsset.name, type: newAsset.type, value: parseFloat(newAsset.value), acquisitionDate: newAsset.acquisitionDate, description: newAsset.description
            };
            addAsset(asset);
            setIsAssetModalOpen(false);
            setNewAsset({ name: '', type: 'REAL_ESTATE', value: '', acquisitionDate: new Date().toISOString().split('T')[0], description: '' });
        }
    };

    // Create Liability
    const handleCreateLiability = (e: React.FormEvent) => {
        e.preventDefault();
        if(newLiability.name && newLiability.remainingAmount) {
            const liability: Liability = {
                id: Math.random().toString(36).substr(2, 9),
                name: newLiability.name,
                totalAmount: parseFloat(newLiability.totalAmount) || parseFloat(newLiability.remainingAmount),
                remainingAmount: parseFloat(newLiability.remainingAmount),
                monthlyPayment: parseFloat(newLiability.monthlyPayment),
                interestRate: parseFloat(newLiability.interestRate),
                endDate: newLiability.endDate,
                creditor: newLiability.creditor
            };
            addLiability(liability);
            setIsLiabilityModalOpen(false);
            setNewLiability({ name: '', totalAmount: '', remainingAmount: '', monthlyPayment: '', interestRate: '0', endDate: '', creditor: '' });
        }
    };

    const totalAssetsValue = assets.reduce((acc, curr) => acc + curr.value, 0);
    const totalLiabilitiesValue = liabilities.reduce((acc, curr) => acc + curr.remainingAmount, 0);
    const netWorth = totalAssetsValue - totalLiabilitiesValue;

    const getIconForType = (type: string) => {
        switch(type) {
            case 'REAL_ESTATE': return <Building2 size={24} className="text-emerald-600" />;
            case 'VEHICLE': return <Car size={24} className="text-blue-600" />;
            case 'FINANCIAL': return <Landmark size={24} className="text-purple-600" />;
            case 'VALUABLE': return <Gem size={24} className="text-amber-500" />;
            case 'EQUIPMENT': return <Laptop size={24} className="text-slate-600" />;
            default: return <Building2 size={24} className="text-slate-400" />;
        }
    };

    const translateType = (type: string) => {
        const map: Record<string, string> = { 'REAL_ESTATE': 'Immobilier', 'VEHICLE': 'Véhicule', 'FINANCIAL': 'Financier', 'VALUABLE': 'Objet de valeur', 'EQUIPMENT': 'Équipement' };
        return map[type] || type;
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl p-6 shadow-lg">
                     <p className="text-slate-400 font-medium text-sm mb-1 uppercase tracking-wider">Patrimoine Net</p>
                     <h2 className="text-3xl font-bold">{netWorth.toLocaleString()} €</h2>
                     <div className="mt-2 text-xs text-slate-400">Actifs - Dettes</div>
                 </div>
                 <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                     <p className="text-slate-500 font-medium text-sm mb-1 uppercase tracking-wider">Total Actifs</p>
                     <h2 className="text-2xl font-bold text-emerald-600">+{totalAssetsValue.toLocaleString()} €</h2>
                     <div className="mt-2 text-xs text-slate-400">{assets.length} éléments</div>
                 </div>
                 <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                     <p className="text-slate-500 font-medium text-sm mb-1 uppercase tracking-wider">Total Dettes</p>
                     <h2 className="text-2xl font-bold text-red-600">-{totalLiabilitiesValue.toLocaleString()} €</h2>
                     <div className="mt-2 text-xs text-slate-400">{liabilities.length} emprunts en cours</div>
                 </div>
            </div>

            {/* Assets Section */}
            <section>
                <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <Building2 className="text-emerald-500" /> Inventaire des Actifs
                    </h3>
                    <button onClick={() => setIsAssetModalOpen(true)} className="flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-2 rounded-lg text-sm font-bold transition-colors">
                        <Plus size={16} /> Ajouter Actif
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assets.map(asset => (
                        <div key={asset.id} className="group bg-white rounded-xl border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] overflow-hidden hover:border-emerald-200 hover:shadow-lg transition-all relative">
                             <div className="p-5">
                                 <div className="flex justify-between items-start mb-4">
                                     <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 group-hover:scale-105 transition-transform">{getIconForType(asset.type)}</div>
                                     <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">{translateType(asset.type)}</span>
                                 </div>
                                 <h4 className="font-bold text-slate-800 text-lg mb-1 line-clamp-1">{asset.name}</h4>
                                 {asset.description && <p className="text-xs text-slate-400 line-clamp-2 mb-3">{asset.description}</p>}
                                 <div className="flex items-end justify-between mt-4 border-t border-slate-50 pt-4">
                                     <div><p className="text-[10px] uppercase text-slate-400 font-semibold mb-0.5">Valeur estimée</p><p className="text-xl font-bold text-slate-900">{asset.value.toLocaleString()} €</p></div>
                                     <div className="text-right">
                                         <button onClick={() => removeAsset(asset.id)} className="text-red-300 hover:text-red-500 transition-colors p-1" title="Supprimer">
                                             <Trash2 size={16} />
                                         </button>
                                     </div>
                                 </div>
                             </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Liabilities Section */}
            <section>
                <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <TrendingDown className="text-red-500" /> Dettes Bancaires & Emprunts
                    </h3>
                    <button onClick={() => setIsLiabilityModalOpen(true)} className="flex items-center gap-2 bg-red-50 text-red-700 hover:bg-red-100 px-3 py-2 rounded-lg text-sm font-bold transition-colors">
                        <Plus size={16} /> Ajouter Dette
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {liabilities.length === 0 ? (
                        <div className="col-span-3 text-center py-8 text-slate-400 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            Aucune dette enregistrée. Bravo ! 🎉
                        </div>
                    ) : (
                        liabilities.map(liability => (
                            <div key={liability.id} className="group bg-white rounded-xl border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] overflow-hidden hover:border-red-200 hover:shadow-lg transition-all">
                                 <div className="p-5">
                                     <div className="flex justify-between items-start mb-4">
                                         <div className="p-3 bg-red-50 text-red-600 rounded-xl border border-red-100 group-hover:scale-105 transition-transform"><Building2 size={24}/></div>
                                         <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">Prêt Bancaire</span>
                                     </div>
                                     <h4 className="font-bold text-slate-800 text-lg mb-1 line-clamp-1">{liability.name}</h4>
                                     <p className="text-xs text-slate-500 mb-3">{liability.creditor} • Taux {liability.interestRate}%</p>
                                     
                                     <div className="w-full bg-slate-100 rounded-full h-1.5 mb-2">
                                         <div className="bg-red-500 h-1.5 rounded-full" style={{ width: `${(liability.remainingAmount / liability.totalAmount) * 100}%` }}></div>
                                     </div>
                                     <div className="flex justify-between text-[10px] text-slate-400 mb-4">
                                         <span>Reste: {Math.round((liability.remainingAmount / liability.totalAmount) * 100)}%</span>
                                         <span>Fin: {new Date(liability.endDate).toLocaleDateString()}</span>
                                     </div>

                                     <div className="flex items-end justify-between mt-2 border-t border-slate-50 pt-4">
                                         <div>
                                             <p className="text-[10px] uppercase text-slate-400 font-semibold mb-0.5">Restant Dû</p>
                                             <p className="text-xl font-bold text-slate-900">{liability.remainingAmount.toLocaleString()} €</p>
                                         </div>
                                         <div className="text-right">
                                              <p className="text-[10px] uppercase text-slate-400 font-semibold mb-0.5">Mensualité</p>
                                              <p className="text-sm font-bold text-red-600">-{liability.monthlyPayment} €</p>
                                         </div>
                                     </div>
                                     <button onClick={() => removeLiability(liability.id)} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                         <Trash2 size={16} />
                                     </button>
                                 </div>
                            </div>
                        ))
                    )}
                </div>
            </section>

            {/* Asset Modal */}
            <Modal isOpen={isAssetModalOpen} onClose={() => setIsAssetModalOpen(false)} title="Ajouter un Actif">
                <form onSubmit={handleCreateAsset} className="space-y-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Nom / Libellé</label><input type="text" required placeholder="ex: Appartement Centre-Ville" className="w-full p-2 border border-slate-300 rounded-lg" value={newAsset.name} onChange={e => setNewAsset({...newAsset, name: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Type</label><select className="w-full p-2 border border-slate-300 rounded-lg" value={newAsset.type} onChange={e => setNewAsset({...newAsset, type: e.target.value as any})}><option value="REAL_ESTATE">Immobilier</option><option value="VEHICLE">Véhicule</option><option value="FINANCIAL">Financier / Épargne</option><option value="VALUABLE">Objet de valeur</option><option value="EQUIPMENT">Équipement</option></select></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Valeur Estimée (€)</label><input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" value={newAsset.value} onChange={e => setNewAsset({...newAsset, value: e.target.value})} /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Date d'Acquisition</label><input type="date" required className="w-full p-2 border border-slate-300 rounded-lg" value={newAsset.acquisitionDate} onChange={e => setNewAsset({...newAsset, acquisitionDate: e.target.value})} /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Description</label><textarea rows={3} className="w-full p-2 border border-slate-300 rounded-lg" value={newAsset.description} onChange={e => setNewAsset({...newAsset, description: e.target.value})} /></div>
                    <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">Enregistrer l'actif</button>
                </form>
            </Modal>

            {/* Liability Modal */}
            <Modal isOpen={isLiabilityModalOpen} onClose={() => setIsLiabilityModalOpen(false)} title="Ajouter une Dette Bancaire">
                <form onSubmit={handleCreateLiability} className="space-y-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Nom de l'emprunt</label><input type="text" required placeholder="ex: Crédit Immo Résidence Principale" className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.name} onChange={e => setNewLiability({...newLiability, name: e.target.value})} /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Créancier (Banque)</label><input type="text" required placeholder="ex: BNP Paribas" className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.creditor} onChange={e => setNewLiability({...newLiability, creditor: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Montant Initial (€)</label><input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.totalAmount} onChange={e => setNewLiability({...newLiability, totalAmount: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Restant Dû (€)</label><input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.remainingAmount} onChange={e => setNewLiability({...newLiability, remainingAmount: e.target.value})} /></div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Mensualité (€)</label><input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.monthlyPayment} onChange={e => setNewLiability({...newLiability, monthlyPayment: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Taux (%)</label><input type="number" step="0.01" required className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.interestRate} onChange={e => setNewLiability({...newLiability, interestRate: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Fin prévue</label><input type="date" required className="w-full p-2 border border-slate-300 rounded-lg" value={newLiability.endDate} onChange={e => setNewLiability({...newLiability, endDate: e.target.value})} /></div>
                    </div>
                    <button type="submit" className="w-full bg-red-600 text-white py-2.5 rounded-lg font-bold hover:bg-red-700 transition-colors mt-2">Enregistrer la dette</button>
                </form>
            </Modal>
        </div>
    )
}

const BudgetPage: React.FC = () => {
  const { budget, projects, addProject, updateProject, transactions, members } = useFamily();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  
  // New Project Form
  const [newProject, setNewProject] = useState<{name: string; targetAmount: string; savedAmount: string; deadline: string; description: string; fundingType: string}>({
      name: '', targetAmount: '', savedAmount: '0', deadline: '', description: '', fundingType: 'VIRTUAL'
  });

  // Simulator State
  const [simSaving, setSimSaving] = useState(100);

  // Task State
  const [newTaskLabel, setNewTaskLabel] = useState('');

  const handleCreateProject = (e: React.FormEvent) => {
      e.preventDefault();
      if(newProject.name && newProject.targetAmount) {
          const project: Project = {
              id: Math.random().toString(36).substr(2, 9),
              name: newProject.name,
              targetAmount: parseFloat(newProject.targetAmount),
              savedAmount: parseFloat(newProject.savedAmount),
              deadline: newProject.deadline,
              status: 'IN_PROGRESS',
              description: newProject.description,
              fundingType: newProject.fundingType as 'REAL' | 'VIRTUAL',
              tasks: [],
              documents: []
          };
          addProject(project);
          setIsModalOpen(false);
          setNewProject({ name: '', targetAmount: '', savedAmount: '0', deadline: '', description: '', fundingType: 'VIRTUAL' });
      }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if(selectedProject && newTaskLabel) {
        const newTask: ProjectTask = {
            id: Date.now().toString(),
            label: newTaskLabel,
            isDone: false
        };
        const updatedTasks = [...(selectedProject.tasks || []), newTask];
        updateProject(selectedProject.id, { tasks: updatedTasks });
        setSelectedProject({ ...selectedProject, tasks: updatedTasks }); // Local update
        setNewTaskLabel('');
    }
  };

  const toggleTask = (taskId: string) => {
      if(selectedProject) {
          const updatedTasks = selectedProject.tasks.map(t => 
              t.id === taskId ? { ...t, isDone: !t.isDone } : t
          );
          updateProject(selectedProject.id, { tasks: updatedTasks });
          setSelectedProject({ ...selectedProject, tasks: updatedTasks });
      }
  };

  const getProjectStats = (proj: Project) => {
      const contributions = transactions
          .filter(t => t.projectId === proj.id && (t.type === 'TRANSFER' || t.type === 'REVENUE'))
          .reduce((acc, curr) => {
              const memberName = members.find(m => m.id === curr.memberId)?.name || 'Inconnu';
              acc[memberName] = (acc[memberName] || 0) + curr.amount;
              return acc;
          }, {} as Record<string, number>);
      
      const chartData = Object.keys(contributions).map(key => ({ name: key, value: contributions[key] }));
      
      const remaining = proj.targetAmount - proj.savedAmount;
      const monthsToGoal = simSaving > 0 ? Math.ceil(remaining / simSaving) : 0;
      const projectedDate = new Date();
      projectedDate.setMonth(projectedDate.getMonth() + monthsToGoal);

      return { chartData, remaining, monthsToGoal, projectedDate };
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <section>
         <h2 className="text-xl font-bold text-slate-800 mb-4">Budget Mensuel</h2>
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <div className="lg:col-span-2">
                 <Card title="Prévisionnel vs Réel">
                     <BudgetChart budget={budget} />
                 </Card>
             </div>
             <div className="lg:col-span-1 space-y-4">
                 {budget.map((b, idx) => {
                     const pct = Math.min((b.actual / b.planned) * 100, 100);
                     const isOver = b.actual > b.planned;
                     return (
                         <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                             <div className="flex justify-between text-sm mb-1 font-medium">
                                 <span>{b.category}</span>
                                 <span className={isOver ? 'text-red-500' : 'text-slate-600'}>
                                     {Math.round(pct)}%
                                 </span>
                             </div>
                             <div className="w-full bg-slate-100 rounded-full h-2">
                                 <div className={`h-2 rounded-full ${isOver ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }}></div>
                             </div>
                             <p className="text-xs text-slate-400 mt-1 text-right">{b.actual}€ / {b.planned}€</p>
                         </div>
                     )
                 })}
             </div>
         </div>
      </section>

      <section>
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">Projets & Objectifs</h2>
              <button onClick={() => setIsModalOpen(true)} className="text-indigo-600 font-medium text-sm hover:underline">
                  + Nouveau Projet
              </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(proj => {
                  const progress = Math.min((proj.savedAmount / proj.targetAmount) * 100, 100);
                  return (
                      <div key={proj.id} onClick={() => setSelectedProject(proj)} className="cursor-pointer bg-white rounded-xl shadow-sm border border-slate-100 p-6 relative overflow-hidden group hover:border-indigo-300 transition-all">
                          {proj.status === 'COMPLETED' && <div className="absolute top-4 right-4 text-emerald-500"><CheckCircle2 /></div>}
                          <div className="flex justify-between items-start mb-2">
                               <h3 className="font-bold text-slate-800 text-lg">{proj.name}</h3>
                               {proj.fundingType === 'REAL' ? 
                                   <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded font-bold uppercase">Réel</span> : 
                                   <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-1 rounded font-bold uppercase">Virtuel</span>
                               }
                          </div>
                          <p className="text-slate-500 text-sm mb-4 line-clamp-2 min-h-[40px]">{proj.description}</p>
                          
                          <div className="flex items-end gap-2 mb-2">
                              <span className="text-3xl font-bold text-slate-800">{proj.savedAmount.toLocaleString()}€</span>
                              <span className="text-sm text-slate-400 mb-1">sur {proj.targetAmount.toLocaleString()}€</span>
                          </div>
                          
                          <div className="w-full bg-slate-100 rounded-full h-3 mb-2">
                               <div className="bg-indigo-600 h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                          </div>
                          
                          <div className="flex justify-between text-xs text-slate-500 font-medium">
                              <span>Deadline : {proj.deadline}</span>
                              <span className={proj.status === 'COMPLETED' ? 'text-emerald-600' : 'text-indigo-600'}>
                                  {Math.round(progress)}% financé
                              </span>
                          </div>
                          <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                                <span className="flex items-center gap-1"><CheckSquare size={12}/> {proj.tasks?.filter(t => t.isDone).length || 0}/{proj.tasks?.length || 0}</span>
                                <span className="flex items-center gap-1"><File size={12}/> {proj.documents?.length || 0}</span>
                          </div>
                      </div>
                  )
              })}
          </div>
      </section>

      {/* Project Detail Modal */}
      {selectedProject && (
          <Modal isOpen={!!selectedProject} onClose={() => setSelectedProject(null)} title={selectedProject.name}>
             <div className="space-y-6">
                 {/* Header Stats */}
                 <div className="bg-slate-50 p-4 rounded-xl flex justify-between items-center">
                     <div>
                         <p className="text-xs uppercase text-slate-500 font-bold mb-1">Avancement</p>
                         <h2 className="text-3xl font-bold text-indigo-600">
                             {Math.round((selectedProject.savedAmount / selectedProject.targetAmount) * 100)}%
                         </h2>
                     </div>
                     <div className="text-right">
                         <p className="text-xs uppercase text-slate-500 font-bold mb-1">Reste à financer</p>
                         <h2 className="text-xl font-bold text-slate-700">{(selectedProject.targetAmount - selectedProject.savedAmount).toLocaleString()} €</h2>
                     </div>
                 </div>

                 {/* Simulator Section */}
                 <div className="border border-slate-100 rounded-xl p-4">
                     <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                         <Calculator size={18} className="text-indigo-500" /> Simulateur d'Épargne
                     </h3>
                     <div className="flex items-center gap-4 mb-2">
                         <span className="text-sm text-slate-600 whitespace-nowrap">Si j'épargne</span>
                         <input 
                             type="range" min="10" max="2000" step="10" 
                             value={simSaving} onChange={e => setSimSaving(parseInt(e.target.value))}
                             className="w-full accent-indigo-600"
                         />
                         <span className="font-bold text-indigo-600 w-24 text-right">{simSaving} €/mois</span>
                     </div>
                     <div className="bg-indigo-50 p-3 rounded-lg text-sm text-indigo-800 text-center font-medium">
                         🎯 Objectif atteint le : <span className="font-bold underline">{getProjectStats(selectedProject).projectedDate.toLocaleDateString()}</span>
                     </div>
                 </div>

                 {/* Columns: Contributions vs Tasks */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {/* Contributions */}
                     <div>
                         <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><Users size={16}/> Contributions</h4>
                         <div className="bg-white border border-slate-100 rounded-xl p-2 h-48">
                             {getProjectStats(selectedProject).chartData.length > 0 ? (
                                 <ProjectContributionChart data={getProjectStats(selectedProject).chartData} />
                             ) : (
                                 <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">Aucune transaction liée</div>
                             )}
                         </div>
                     </div>

                     {/* Tasks */}
                     <div>
                         <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><CheckSquare size={16}/> Tâches</h4>
                         <div className="bg-white border border-slate-100 rounded-xl p-3 h-48 overflow-y-auto">
                             <div className="space-y-2">
                                 {selectedProject.tasks?.map(task => (
                                     <div key={task.id} className="flex items-center gap-2">
                                         <input 
                                             type="checkbox" 
                                             checked={task.isDone}
                                             onChange={() => toggleTask(task.id)}
                                             className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                         />
                                         <span className={`text-sm ${task.isDone ? 'line-through text-slate-400' : 'text-slate-700'}`}>{task.label}</span>
                                     </div>
                                 ))}
                                 <form onSubmit={handleAddTask} className="flex gap-2 mt-2 pt-2 border-t border-slate-50">
                                     <input 
                                         type="text" 
                                         placeholder="Nouvelle tâche..." 
                                         className="flex-1 text-xs p-1.5 border border-slate-200 rounded"
                                         value={newTaskLabel}
                                         onChange={e => setNewTaskLabel(e.target.value)}
                                     />
                                     <button className="bg-slate-900 text-white p-1.5 rounded"><Plus size={12}/></button>
                                 </form>
                             </div>
                         </div>
                     </div>
                 </div>
                 
                 {/* Documents (Mock) */}
                 <div>
                     <h4 className="font-bold text-slate-700 mb-2 flex items-center gap-2"><FolderOpen size={16}/> Documents</h4>
                     <div className="flex gap-3">
                         {selectedProject.documents?.map(doc => (
                             <div key={doc.id} className="flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-600">
                                 <FileText size={14} className="text-red-500" /> {doc.name}
                             </div>
                         ))}
                         <button className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded-lg text-xs font-medium text-slate-400 hover:bg-slate-50 hover:text-slate-600">
                             <UploadCloud size={14} /> Ajouter un fichier
                         </button>
                     </div>
                 </div>
             </div>
          </Modal>
      )}

      {/* Create Project Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Créer un nouveau Projet">
          <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom du Projet</label>
                  <input type="text" required placeholder="ex: Voyage New York" className="w-full p-2 border border-slate-300 rounded-lg" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Objectif (€)</label>
                      <input type="number" required className="w-full p-2 border border-slate-300 rounded-lg" value={newProject.targetAmount} onChange={e => setNewProject({...newProject, targetAmount: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Déjà épargné (€)</label>
                      <input type="number" className="w-full p-2 border border-slate-300 rounded-lg" value={newProject.savedAmount} onChange={e => setNewProject({...newProject, savedAmount: e.target.value})} />
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Date cible (Deadline)</label>
                      <input type="date" required className="w-full p-2 border border-slate-300 rounded-lg" value={newProject.deadline} onChange={e => setNewProject({...newProject, deadline: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Type de financement</label>
                      <select className="w-full p-2 border border-slate-300 rounded-lg" value={newProject.fundingType} onChange={e => setNewProject({...newProject, fundingType: e.target.value})}>
                          <option value="VIRTUAL">Virtuel (Suivi)</option>
                          <option value="REAL">Réel (Compte cantonné)</option>
                      </select>
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea rows={2} className="w-full p-2 border border-slate-300 rounded-lg" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} />
              </div>

              <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">
                  Lancer le projet
              </button>
          </form>
      </Modal>
    </div>
  );
};

const GovernancePage: React.FC = () => {
  const { members, proposals, castVote } = useFamily();
  
  const activeProposals = proposals.filter(p => p.status === 'OPEN');
  
  return (
    <div className="space-y-6 animate-fade-in">
       <div className="flex overflow-x-auto gap-4 py-2">
           {members.map(m => (
               <div key={m.id} className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 min-w-[200px] shadow-sm">
                   <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
                       {m.name.charAt(0)}
                   </div>
                   <div>
                       <p className="font-bold text-slate-800 text-sm">{m.name}</p>
                       <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-slate-50 px-1 py-0.5 rounded">
                           {m.role.replace('_', ' ')}
                       </span>
                   </div>
               </div>
           ))}
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           <div className="lg:col-span-2 space-y-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                    <Vote className="text-indigo-600" />
                    Propositions en cours
                </h2>
                
                {activeProposals.length === 0 ? (
                    <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-8 text-center">
                        <p className="text-slate-500">Aucune décision à prendre pour le moment.</p>
                        <button className="mt-4 text-indigo-600 font-semibold hover:underline">Créer une proposition</button>
                    </div>
                ) : (
                    activeProposals.map(prop => (
                        <Card key={prop.id} title={prop.title} className="border-l-4 border-l-indigo-500">
                             <div className="mb-4">
                                 <p className="text-slate-600 mb-2">{prop.description}</p>
                                 <div className="flex gap-4 text-sm text-slate-500">
                                     {prop.impactAmount && (
                                         <span className="flex items-center gap-1"><Wallet size={14}/> Impact: {prop.impactAmount}€</span>
                                     )}
                                     <span className="flex items-center gap-1"><AlertCircle size={14}/> Échéance: {prop.deadline}</span>
                                 </div>
                             </div>
                             
                             <div className="bg-slate-50 p-4 rounded-lg">
                                 <h4 className="text-sm font-bold text-slate-700 mb-3">Votre vote :</h4>
                                 <div className="flex gap-3">
                                     <button onClick={() => castVote(prop.id, { memberId: 'current', option: 'YES'})} className="flex-1 py-2 rounded border border-emerald-200 bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100">POUR</button>
                                     <button onClick={() => castVote(prop.id, { memberId: 'current', option: 'NO'})} className="flex-1 py-2 rounded border border-red-200 bg-red-50 text-red-700 font-bold hover:bg-red-100">CONTRE</button>
                                     <button onClick={() => castVote(prop.id, { memberId: 'current', option: 'ABSTAIN'})} className="flex-1 py-2 rounded border border-slate-200 bg-white text-slate-600 font-bold hover:bg-slate-100">ABST.</button>
                                 </div>
                             </div>
                        </Card>
                    ))
                )}
           </div>

           <div className="lg:col-span-1">
               <Card title="Historique">
                   <div className="space-y-4">
                       {proposals.filter(p => p.status !== 'OPEN').map(p => (
                           <div key={p.id} className="border-b border-slate-50 last:border-0 pb-3 last:pb-0">
                               <div className="flex justify-between mb-1">
                                   <span className="font-medium text-slate-700 text-sm line-clamp-1">{p.title}</span>
                                   <span className={`text-xs font-bold px-2 py-0.5 rounded ${p.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                       {p.status === 'APPROVED' ? 'VALIDÉ' : 'REJETÉ'}
                                   </span>
                               </div>
                               <p className="text-xs text-slate-400">{p.createdAt}</p>
                           </div>
                       ))}
                   </div>
               </Card>
           </div>
       </div>
    </div>
  );
};

const SettingsPage: React.FC = () => {
    const { settings, updateSettings, members, addMember, removeMember } = useFamily();
    const [localSettings, setLocalSettings] = useState(settings);
    const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
    
    // New Member State
    const [newMember, setNewMember] = useState<Partial<Member>>({
        name: '',
        email: '',
        role: 'CONTRIBUTOR'
    });

    const handleUpdateSettings = () => {
        updateSettings(localSettings);
        alert("Paramètres mis à jour !");
    };

    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        if(newMember.name && newMember.role) {
            addMember({
                id: Math.random().toString(36).substr(2, 9),
                name: newMember.name,
                email: newMember.email,
                role: newMember.role as Role,
                preferences: { appNotifications: true, emailNotifications: false }
            });
            setIsMemberModalOpen(false);
            setNewMember({ name: '', email: '', role: 'CONTRIBUTOR' });
        }
    };

    const handleRemoveMember = (id: string) => {
        if(window.confirm("Êtes-vous sûr de vouloir supprimer ce membre ?")) {
            removeMember(id);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <Card title="Paramètres Généraux">
                <div className="space-y-4 max-w-lg">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom de la Famille</label>
                        <input 
                            type="text" 
                            className="w-full p-2 border border-slate-300 rounded-lg"
                            value={localSettings.name}
                            onChange={e => setLocalSettings({...localSettings, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Devise Principale</label>
                        <select 
                            className="w-full p-2 border border-slate-300 rounded-lg"
                            value={localSettings.currency}
                            onChange={e => setLocalSettings({...localSettings, currency: e.target.value as any})}
                        >
                            <option value="EUR">Euro (€)</option>
                            <option value="USD">Dollar ($)</option>
                            <option value="XOF">Franc CFA (XOF)</option>
                            <option value="CHF">Franc Suisse (CHF)</option>
                        </select>
                    </div>
                    <button 
                        onClick={handleUpdateSettings}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700"
                    >
                        Sauvegarder
                    </button>
                </div>
            </Card>

            <Card title="Gestion des Membres" action={
                <button onClick={() => setIsMemberModalOpen(true)} className="flex items-center gap-2 text-indigo-600 font-bold hover:bg-indigo-50 px-3 py-2 rounded-lg transition-colors">
                    <Plus size={16} /> Ajouter un membre
                </button>
            }>
                <div className="divide-y divide-slate-100">
                    {members.map(m => (
                        <div key={m.id} className="py-4 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500">
                                    {m.name.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800">{m.name}</h4>
                                    <p className="text-xs text-slate-400">{m.email || 'Aucun email'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-semibold bg-slate-50 text-slate-600 px-2 py-1 rounded border border-slate-200">
                                    {m.role}
                                </span>
                                <button 
                                    onClick={() => handleRemoveMember(m.id)}
                                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                    title="Supprimer"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <Modal isOpen={isMemberModalOpen} onClose={() => setIsMemberModalOpen(false)} title="Inviter un membre">
                <form onSubmit={handleAddMember} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet</label>
                        <input type="text" required className="w-full p-2 border border-slate-300 rounded-lg" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input type="email" required className="w-full p-2 border border-slate-300 rounded-lg" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Rôle</label>
                        <select className="w-full p-2 border border-slate-300 rounded-lg" value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value as Role})}>
                            <option value="ADMIN">Administrateur</option>
                            <option value="FINANCE_MANAGER">Responsable Finances</option>
                            <option value="CONTRIBUTOR">Contributeur</option>
                            <option value="OBSERVER">Observateur</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-lg font-bold hover:bg-slate-800 mt-2">Envoyer l'invitation</button>
                </form>
            </Modal>
        </div>
    );
};

const ProfilePage: React.FC = () => {
    const { currentUser, updateCurrentUser } = useFamily();
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState(currentUser);
    const [newGoal, setNewGoal] = useState({ title: '', target: '' });

    const handleSaveProfile = () => {
        updateCurrentUser({
            name: editForm.name,
            bio: editForm.bio,
            phone: editForm.phone
        });
        setIsEditing(false);
    };

    const handleAddGoal = (e: React.FormEvent) => {
        e.preventDefault();
        if(newGoal.title && newGoal.target) {
            const goal: PersonalGoal = {
                id: Date.now().toString(),
                title: newGoal.title,
                targetAmount: parseFloat(newGoal.target),
                currentAmount: 0
            };
            const updatedGoals = [...(currentUser.personalGoals || []), goal];
            updateCurrentUser({ personalGoals: updatedGoals });
            setNewGoal({ title: '', target: '' });
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-6">
                <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                    {currentUser.name.charAt(0)}
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-bold text-slate-800">{currentUser.name}</h2>
                    <span className="inline-block mt-1 bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                        {currentUser.role}
                    </span>
                    <p className="text-slate-500 mt-2 max-w-lg">{currentUser.bio || "Aucune biographie définie."}</p>
                </div>
                <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-600 font-medium hover:bg-slate-50"
                >
                    {isEditing ? 'Annuler' : 'Modifier Profil'}
                </button>
            </div>

            {isEditing && (
                <Card title="Éditer mes informations">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg" value={editForm.phone || ''} onChange={e => setEditForm({...editForm, phone: e.target.value})} />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
                            <textarea className="w-full p-2 border border-slate-300 rounded-lg" rows={3} value={editForm.bio || ''} onChange={e => setEditForm({...editForm, bio: e.target.value})} />
                        </div>
                    </div>
                    <div className="mt-4 text-right">
                         <button onClick={handleSaveProfile} className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800">Enregistrer</button>
                    </div>
                </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card title="Mes Objectifs Personnels">
                         <div className="space-y-4">
                             {currentUser.personalGoals?.length === 0 && (
                                 <p className="text-slate-400 italic text-center py-4">Aucun objectif défini.</p>
                             )}
                             {currentUser.personalGoals?.map(goal => (
                                 <div key={goal.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                     <div className="flex justify-between mb-2">
                                         <span className="font-bold text-slate-700">{goal.title}</span>
                                         <span className="text-sm font-medium text-slate-600">{goal.currentAmount} / {goal.targetAmount} €</span>
                                     </div>
                                     <div className="w-full bg-slate-200 rounded-full h-2">
                                         <div 
                                            className="bg-purple-500 h-2 rounded-full" 
                                            style={{ width: `${Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)}%` }} 
                                         />
                                     </div>
                                 </div>
                             ))}
                         </div>

                         <div className="mt-6 pt-4 border-t border-slate-100">
                             <h4 className="text-sm font-bold text-slate-700 mb-3">Nouveau défi</h4>
                             <form onSubmit={handleAddGoal} className="flex gap-2">
                                 <input 
                                    type="text" placeholder="Ex: Appareil photo" 
                                    className="flex-1 p-2 border border-slate-300 rounded-lg text-sm"
                                    value={newGoal.title}
                                    onChange={e => setNewGoal({...newGoal, title: e.target.value})}
                                 />
                                 <input 
                                    type="number" placeholder="Montant" 
                                    className="w-24 p-2 border border-slate-300 rounded-lg text-sm"
                                    value={newGoal.target}
                                    onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                                 />
                                 <button className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700">
                                     <Plus size={18} />
                                 </button>
                             </form>
                         </div>
                    </Card>
                </div>
                <div>
                    <Card title="Informations">
                         <div className="space-y-3 text-sm">
                             <div className="flex items-center gap-3 text-slate-600">
                                 <Mail size={16} /> {currentUser.email}
                             </div>
                             <div className="flex items-center gap-3 text-slate-600">
                                 <Phone size={16} /> {currentUser.phone || "Non renseigné"}
                             </div>
                             <div className="flex items-center gap-3 text-slate-600">
                                 <Shield size={16} /> Rôle: {currentUser.role}
                             </div>
                         </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

// --- Main Layout & App Wrapper ---

const MainLayout: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { currentUser } = useFamily();
  
  // Header State
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Close dropdowns on click outside (Simplified)
  useEffect(() => {
      const close = () => { setIsNotifOpen(false); setIsProfileOpen(false); };
      if(isNotifOpen || isProfileOpen) window.addEventListener('click', close);
      return () => window.removeEventListener('click', close);
  }, [isNotifOpen, isProfileOpen]);

  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD: return <DashboardPage />;
      case View.TRANSACTIONS: return <TransactionsPage />;
      case View.PLAN_COMPTABLE: return <PlanComptablePage />;
      case View.REPORTS: return <ReportsPage />;
      case View.BILAN: return <BilanPage />;
      case View.RESULTAT: return <ResultatPage />;
      case View.ASSETS: return <AssetsPage />;
      case View.INTERNAL_DEBTS: return <InternalDebtsPage />;
      case View.BUDGET: return <BudgetPage />;
      case View.GOVERNANCE: return <GovernancePage />;
      case View.SETTINGS: return <SettingsPage />;
      case View.PROFILE: return <ProfilePage />;
      case View.CALENDAR: return <CalendarPage />;
      case View.DOCUMENTS: return <DocumentsPage />;
      default: return <div className="p-10 text-center text-slate-400">Vue en construction</div>;
    }
  };
  
  // Helpers for View Titles
  const getViewTitle = (v: View) => {
      switch(v) {
          case View.DASHBOARD: return "Tableau de Bord";
          case View.TRANSACTIONS: return "Journal des Opérations";
          case View.PLAN_COMPTABLE: return "Plan Comptable";
          case View.REPORTS: return "Rapports & Exports";
          case View.BILAN: return "Bilan Financier";
          case View.RESULTAT: return "Compte de Résultat";
          case View.ASSETS: return "Patrimoine : Actifs & Dettes"; // Updated title
          case View.INTERNAL_DEBTS: return "Dettes Internes";
          case View.BUDGET: return "Budgets & Projets";
          case View.GOVERNANCE: return "Gouvernance Familiale";
          case View.SETTINGS: return "Paramètres";
          case View.PROFILE: return "Mon Profil";
          case View.CALENDAR: return "Calendrier Financier";
          case View.DOCUMENTS: return "Coffre-fort Numérique";
          default: return "Financy";
      }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Sidebar */}
      <Sidebar 
        currentView={currentView} 
        setCurrentView={(v) => { setCurrentView(v); setIsSidebarOpen(false); }}
        isOpen={isSidebarOpen}
        onLogout={onLogout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-bold text-slate-800">{getViewTitle(currentView)}</h2>
          </div>

          <div className="flex items-center gap-3">
             {/* Notification Bell */}
             <div className="relative">
                 <button 
                    onClick={(e) => { e.stopPropagation(); setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); }}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative"
                 >
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                 </button>
                 
                 {isNotifOpen && (
                     <div onClick={e => e.stopPropagation()} className="absolute right-0 top-12 w-80 bg-white border border-slate-100 shadow-xl rounded-xl p-4 z-50 animate-fade-in">
                         <div className="flex justify-between items-center mb-3">
                             <h4 className="font-bold text-slate-800 text-sm">Notifications</h4>
                             <span className="text-xs text-indigo-600 cursor-pointer">Tout marquer lu</span>
                         </div>
                         <div className="space-y-3">
                             <div className="flex gap-3 items-start p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                                 <div className="bg-red-100 text-red-600 p-1.5 rounded-full"><AlertCircle size={14}/></div>
                                 <div>
                                     <p className="text-xs font-semibold text-slate-800">Budget Dépassé</p>
                                     <p className="text-[10px] text-slate-500">La catégorie "Alimentation" a dépassé 100%.</p>
                                 </div>
                             </div>
                             <div className="flex gap-3 items-start p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                                 <div className="bg-emerald-100 text-emerald-600 p-1.5 rounded-full"><Vote size={14}/></div>
                                 <div>
                                     <p className="text-xs font-semibold text-slate-800">Nouveau Vote</p>
                                     <p className="text-[10px] text-slate-500">Bob propose "Achat Appartement".</p>
                                 </div>
                             </div>
                         </div>
                     </div>
                 )}
             </div>

             {/* Profile Dropdown */}
             <div className="relative ml-2">
                 <button 
                    onClick={(e) => { e.stopPropagation(); setIsProfileOpen(!isProfileOpen); setIsNotifOpen(false); }}
                    className="flex items-center gap-2 hover:bg-slate-50 rounded-full pl-1 pr-3 py-1 transition-colors border border-transparent hover:border-slate-200"
                 >
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                        {currentUser.name.charAt(0)}
                    </div>
                    <span className="text-sm font-medium text-slate-700 hidden md:block">{currentUser.name}</span>
                    <ChevronDown size={14} className="text-slate-400 hidden md:block" />
                 </button>

                 {isProfileOpen && (
                     <div onClick={e => e.stopPropagation()} className="absolute right-0 top-12 w-56 bg-white border border-slate-100 shadow-xl rounded-xl py-2 z-50 animate-fade-in">
                         <div className="px-4 py-3 border-b border-slate-50 mb-1">
                             <p className="text-sm font-bold text-slate-800">{currentUser.name}</p>
                             <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                         </div>
                         <button onClick={() => setCurrentView(View.PROFILE)} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2">
                             <User size={16} /> Mon Profil
                         </button>
                         <button onClick={() => setCurrentView(View.SETTINGS)} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2">
                             <Settings size={16} /> Paramètres
                         </button>
                         <div className="border-t border-slate-50 mt-1 pt-1">
                             <button 
                                onClick={onLogout}
                                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                             >
                                 <LogOut size={16} /> Déconnexion
                             </button>
                         </div>
                     </div>
                 )}
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto pb-20">
             {renderContent()}
          </div>
        </main>
        
        {/* Floating AI Chat */}
        <AssistantChat />
      </div>
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

// --- App Entry Point ---

type AppState = 'LANDING' | 'AUTH' | 'APP';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('LANDING');

  const handleStart = () => setAppState('AUTH');
  const handleLogin = () => setAppState('APP');
  const handleLogout = () => setAppState('AUTH'); // Redirect to Login instead of Landing on logout

  if (appState === 'LANDING') {
    return <LandingPage onStart={handleStart} />;
  }

  if (appState === 'AUTH') {
    return <AuthPages onLogin={handleLogin} />;
  }

  return (
    <FamilyProvider>
      <MainLayout onLogout={handleLogout} />
    </FamilyProvider>
  );
};

export default App;
