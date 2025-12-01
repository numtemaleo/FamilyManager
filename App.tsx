
import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, Bell, Search, Plus, ArrowUpRight, ArrowDownRight, Building2, 
  Wallet, UserCircle, Scale, TrendingDown, TrendingUp, Filter, 
  CheckCircle2, AlertCircle, Target, Users, Vote, Settings, Save, X, Edit2, FolderOpen,
  Car, Landmark, Gem, Laptop, Calendar, ArrowRight, Clock, User, Zap, Lock, Trash2, Mail,
  LogOut, ChevronDown, BellRing
} from 'lucide-react';
import { FamilyProvider, useFamily } from './context/FamilyContext';
import Sidebar, { View } from './components/layout/Sidebar';
import { BudgetChart, ExpensesPieChart, AssetsDistributionChart, LiabilitiesDistributionChart, IncomeVsExpenseChart } from './components/FinancialCharts';
import { TransactionType, AccountClass, Transaction, VoteOption, ChartOfAccountItem, InternalDebt, Asset, Project, Role, Member } from './types';
import Modal from './components/ui/Modal';
import AssistantChat from './components/AssistantChat';

// --- Small UI Components ---
const Card: React.FC<{ title: string; children: React.ReactNode; className?: string; action?: React.ReactNode }> = ({ title, children, className = "", action }) => (
  <div className={`bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 p-6 ${className}`}>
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
    <div className="bg-white rounded-xl p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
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

const DashboardPage: React.FC = () => {
  const { getFinancialSummary, budget, transactions } = useFamily();
  const summary = getFinancialSummary();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Patrimoine Net" 
          value={`${summary.netWorth.toLocaleString('fr-FR')} €`} 
          trend="+4.2% ce mois"
          trendType="positive"
          icon={<Building2 className="text-indigo-600" />} 
        />
        <StatCard 
          title="Revenus (Mois)" 
          value={`${summary.monthlyIncome.toLocaleString('fr-FR')} €`} 
          trend="vs N-1"
          trendType="neutral"
          icon={<ArrowUpRight className="text-emerald-600" />} 
        />
        <StatCard 
          title="Dépenses (Mois)" 
          value={`${summary.monthlyExpenses.toLocaleString('fr-FR')} €`} 
          trend="-2% vs Budget"
          trendType="positive"
          icon={<ArrowDownRight className="text-rose-600" />} 
        />
        <StatCard 
          title="Cashflow" 
          value={`${summary.cashflow.toLocaleString('fr-FR')} €`} 
          trend={summary.cashflow > 0 ? "Capacité d'épargne" : "Déficit"}
          trendType={summary.cashflow > 0 ? 'positive' : 'negative'}
          icon={<Wallet className="text-blue-600" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
           <Card title="Suivi Budgétaire (Réel vs Prévu)">
              <BudgetChart budget={budget} />
           </Card>
        </div>
        <div className="lg:col-span-1">
           <Card title="Répartition Dépenses">
              <ExpensesPieChart transactions={transactions} />
           </Card>
        </div>
      </div>
    </div>
  );
};

const TransactionsPage: React.FC = () => {
  const { transactions, addTransaction, members, chartOfAccounts } = useFamily();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    label: '',
    amount: '',
    planCode: '', 
    memberId: members[0]?.id || ''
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
      memberId: formData.memberId
    };

    addTransaction(newTx);
    setIsModalOpen(false);
    setFormData({ date: new Date().toISOString().split('T')[0], label: '', amount: '', planCode: '', memberId: members[0].id });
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
          
          {/* Templates Section */}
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

          <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">
            Enregistrer
          </button>
        </form>
      </Modal>
    </div>
  );
};

const PlanComptablePage: React.FC = () => {
    const { chartOfAccounts, updateAccount, addAccount } = useFamily();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editAccount, setEditAccount] = useState<ChartOfAccountItem | null>(null);

    const [newAccount, setNewAccount] = useState<{code: string, label: string, class: string, defaultType: string}>({
        code: '', label: '', class: '6', defaultType: 'EXPENSE'
    });

    const handleToggleActive = (code: string, currentStatus: boolean) => {
        updateAccount(code, { isActive: !currentStatus });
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

    // Group items by class for display
    const groupedAccounts = chartOfAccounts.reduce((acc, curr) => {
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
                <button onClick={() => setIsModalOpen(true)} className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2">
                    <Plus size={16} /> Ajouter un compte
                </button>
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
                                                         
                                                         {/* Badges for System vs Custom */}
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
                                                            <span className="text-[10px] text-slate-400 italic">(Désactivé)</span>
                                                         )}
                                                     </div>
                                                     <span className="text-[10px] text-slate-400 uppercase">{acc.defaultType}</span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                 <button 
                                                    onClick={() => setEditAccount(acc)}
                                                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                    title="Renommer"
                                                    disabled={!acc.isActive}
                                                 >
                                                    <Edit2 size={14} />
                                                 </button>
                                                 <button 
                                                    onClick={() => handleToggleActive(acc.code, acc.isActive)}
                                                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${acc.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                                    title={acc.isActive ? "Désactiver" : "Activer"}
                                                 >
                                                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition transition-transform ${acc.isActive ? 'translate-x-5' : 'translate-x-1'}`} />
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

            {/* Modal Creation Compte */}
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

            {/* Modal Edit Label */}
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

const InternalDebtsPage: React.FC = () => {
  const { internalDebts, members, addInternalDebt } = useFamily();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Debt Form State
  const [newDebt, setNewDebt] = useState<Partial<InternalDebt>>({
      debtorId: '',
      creditorId: '',
      amount: 0,
      startDate: new Date().toISOString().split('T')[0],
      expectedRepaymentDate: '',
      description: ''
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

  // Simple stats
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
              <button 
                  onClick={() => setIsModalOpen(true)}
                  className="bg-slate-900 text-white px-4 py-3 rounded-lg font-bold shadow-md hover:bg-slate-800 flex items-center gap-2"
              >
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
                                  <td className="py-4 text-slate-500">
                                      {debt.expectedRepaymentDate ? new Date(debt.expectedRepaymentDate).toLocaleDateString() : '-'}
                                  </td>
                                  <td className="py-4 text-slate-500 italic max-w-xs truncate">{debt.description}</td>
                                  <td className="py-4">
                                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                                          debt.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                                      }`}>
                                          {debt.status === 'PENDING' ? 'EN COURS' : 'PAYÉ'}
                                      </span>
                                  </td>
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
                          <select 
                              required
                              className="w-full p-2 border border-slate-300 rounded-lg"
                              value={newDebt.debtorId}
                              onChange={e => setNewDebt({...newDebt, debtorId: e.target.value})}
                          >
                              <option value="">Sélectionner...</option>
                              {members.map(m => (
                                  <option key={m.id} value={m.id} disabled={m.id === newDebt.creditorId}>{m.name}</option>
                              ))}
                          </select>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Qui prête ? (Créditeur)</label>
                          <select 
                              required
                              className="w-full p-2 border border-slate-300 rounded-lg"
                              value={newDebt.creditorId}
                              onChange={e => setNewDebt({...newDebt, creditorId: e.target.value})}
                          >
                              <option value="">Sélectionner...</option>
                              {members.map(m => (
                                  <option key={m.id} value={m.id} disabled={m.id === newDebt.debtorId}>{m.name}</option>
                              ))}
                          </select>
                      </div>
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Montant (€)</label>
                      <input 
                          type="number"
                          required
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          value={newDebt.amount || ''}
                          onChange={e => setNewDebt({...newDebt, amount: parseFloat(e.target.value)})}
                      />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Date du prêt</label>
                          <input 
                              type="date"
                              required
                              className="w-full p-2 border border-slate-300 rounded-lg"
                              value={newDebt.startDate}
                              onChange={e => setNewDebt({...newDebt, startDate: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Remboursement prévu</label>
                          <input 
                              type="date"
                              className="w-full p-2 border border-slate-300 rounded-lg"
                              value={newDebt.expectedRepaymentDate || ''}
                              onChange={e => setNewDebt({...newDebt, expectedRepaymentDate: e.target.value})}
                          />
                      </div>
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Motif / Description</label>
                      <textarea 
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          placeholder="Ex: Avance pour achat ordinateur"
                          rows={2}
                          value={newDebt.description}
                          onChange={e => setNewDebt({...newDebt, description: e.target.value})}
                      />
                  </div>

                  <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">
                      Enregistrer la dette
                  </button>
              </form>
          </Modal>
      </div>
  );
};

const AssetsPage: React.FC = () => {
    const { assets, addAsset } = useFamily();
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // Initial State for New Asset
    const [newAsset, setNewAsset] = useState<{
        name: string;
        type: Asset['type'];
        value: string;
        acquisitionDate: string;
        description: string;
    }>({
        name: '',
        type: 'REAL_ESTATE',
        value: '',
        acquisitionDate: new Date().toISOString().split('T')[0],
        description: ''
    });

    const handleCreateAsset = (e: React.FormEvent) => {
        e.preventDefault();
        if(newAsset.name && newAsset.value) {
            const asset: Asset = {
                id: Math.random().toString(36).substr(2, 9),
                name: newAsset.name,
                type: newAsset.type,
                value: parseFloat(newAsset.value),
                acquisitionDate: newAsset.acquisitionDate,
                description: newAsset.description
            };
            addAsset(asset);
            setIsModalOpen(false);
            setNewAsset({ name: '', type: 'REAL_ESTATE', value: '', acquisitionDate: new Date().toISOString().split('T')[0], description: '' });
        }
    };
    
    // Calculate total assets value
    const totalAssetsValue = assets.reduce((acc, curr) => acc + curr.value, 0);

    // Map types to Icons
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

    // Translator
    const translateType = (type: string) => {
        const map: Record<string, string> = {
            'REAL_ESTATE': 'Immobilier',
            'VEHICLE': 'Véhicule',
            'FINANCIAL': 'Financier',
            'VALUABLE': 'Objet de valeur',
            'EQUIPMENT': 'Équipement'
        };
        return map[type] || type;
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Summary */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                 <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl p-6 shadow-lg w-full md:w-auto min-w-[300px]">
                     <p className="text-slate-400 font-medium text-sm mb-1">Valorisation Totale des Actifs</p>
                     <h2 className="text-3xl font-bold">{totalAssetsValue.toLocaleString()} €</h2>
                     <div className="mt-3 text-xs bg-white/10 inline-block px-2 py-1 rounded">
                         {assets.length} éléments enregistrés
                     </div>
                 </div>
                 
                 <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl font-semibold shadow-md transition-colors w-full md:w-auto justify-center"
                 >
                     <Plus size={20} />
                     Ajouter un actif
                 </button>
            </div>

            <section>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-emerald-500 pl-3">Inventaire</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assets.map(asset => (
                        <div key={asset.id} className="group bg-white rounded-xl border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] overflow-hidden hover:border-emerald-200 hover:shadow-lg transition-all">
                             <div className="p-5">
                                 <div className="flex justify-between items-start mb-4">
                                     <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 group-hover:scale-105 transition-transform">
                                         {getIconForType(asset.type)}
                                     </div>
                                     <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                                         {translateType(asset.type)}
                                     </span>
                                 </div>
                                 
                                 <h4 className="font-bold text-slate-800 text-lg mb-1 line-clamp-1">{asset.name}</h4>
                                 {asset.description && <p className="text-xs text-slate-400 line-clamp-2 mb-3">{asset.description}</p>}
                                 
                                 <div className="flex items-end justify-between mt-4 border-t border-slate-50 pt-4">
                                     <div>
                                         <p className="text-[10px] uppercase text-slate-400 font-semibold mb-0.5">Valeur estimée</p>
                                         <p className="text-xl font-bold text-slate-900">{asset.value.toLocaleString()} €</p>
                                     </div>
                                     <div className="text-right">
                                         <div className="flex items-center gap-1 text-slate-400 text-xs" title="Date d'acquisition">
                                             <Calendar size={12} />
                                             <span>{new Date(asset.acquisitionDate).toLocaleDateString()}</span>
                                         </div>
                                     </div>
                                 </div>
                             </div>
                        </div>
                    ))}
                </div>
            </section>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Ajouter un Actif">
                <form onSubmit={handleCreateAsset} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom / Libellé</label>
                        <input 
                            type="text" 
                            required
                            placeholder="ex: Appartement Centre-Ville"
                            className="w-full p-2 border border-slate-300 rounded-lg"
                            value={newAsset.name}
                            onChange={e => setNewAsset({...newAsset, name: e.target.value})}
                        />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                             <select 
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={newAsset.type}
                                onChange={e => setNewAsset({...newAsset, type: e.target.value as any})}
                             >
                                 <option value="REAL_ESTATE">Immobilier</option>
                                 <option value="VEHICLE">Véhicule</option>
                                 <option value="FINANCIAL">Financier / Épargne</option>
                                 <option value="VALUABLE">Objet de valeur</option>
                                 <option value="EQUIPMENT">Équipement</option>
                             </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Valeur Estimée (€)</label>
                             <input 
                                type="number" 
                                required
                                className="w-full p-2 border border-slate-300 rounded-lg"
                                value={newAsset.value}
                                onChange={e => setNewAsset({...newAsset, value: e.target.value})}
                             />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date d'Acquisition</label>
                        <input 
                            type="date" 
                            required
                            className="w-full p-2 border border-slate-300 rounded-lg"
                            value={newAsset.acquisitionDate}
                            onChange={e => setNewAsset({...newAsset, acquisitionDate: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea 
                            rows={3}
                            className="w-full p-2 border border-slate-300 rounded-lg"
                            value={newAsset.description}
                            onChange={e => setNewAsset({...newAsset, description: e.target.value})}
                        />
                    </div>

                    <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">
                        Enregistrer l'actif
                    </button>
                </form>
            </Modal>
        </div>
    )
}

const BudgetPage: React.FC = () => {
  const { budget, projects, addProject } = useFamily();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newProject, setNewProject] = useState<{
      name: string;
      targetAmount: string;
      savedAmount: string;
      deadline: string;
      description: string;
  }>({
      name: '',
      targetAmount: '',
      savedAmount: '0',
      deadline: '',
      description: ''
  });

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
              description: newProject.description
          };
          addProject(project);
          setIsModalOpen(false);
          setNewProject({ name: '', targetAmount: '', savedAmount: '0', deadline: '', description: '' });
      }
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
              <button 
                onClick={() => setIsModalOpen(true)}
                className="text-indigo-600 font-medium text-sm hover:underline"
              >
                  + Nouveau Projet
              </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map(proj => {
                  const progress = (proj.savedAmount / proj.targetAmount) * 100;
                  return (
                      <Card key={proj.id} title={proj.name} className="relative overflow-hidden">
                          {proj.status === 'COMPLETED' && (
                              <div className="absolute top-4 right-4 text-emerald-500"><CheckCircle2 /></div>
                          )}
                          <p className="text-slate-500 text-sm mb-4">{proj.description}</p>
                          <div className="flex items-end gap-2 mb-2">
                              <span className="text-3xl font-bold text-slate-800">{proj.savedAmount.toLocaleString()}€</span>
                              <span className="text-sm text-slate-400 mb-1">sur {proj.targetAmount.toLocaleString()}€</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-3 mb-2">
                               <div className="bg-indigo-600 h-3 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                          </div>
                          <div className="flex justify-between text-xs text-slate-500 font-medium">
                              <span>Échéance : {proj.deadline}</span>
                              <span className={proj.status === 'COMPLETED' ? 'text-emerald-600' : 'text-indigo-600'}>
                                  {Math.round(progress)}% financé
                              </span>
                          </div>
                      </Card>
                  )
              })}
          </div>
      </section>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Créer un nouveau Projet">
          <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom du Projet</label>
                  <input 
                      type="text" 
                      required
                      placeholder="ex: Voyage New York"
                      className="w-full p-2 border border-slate-300 rounded-lg"
                      value={newProject.name}
                      onChange={e => setNewProject({...newProject, name: e.target.value})}
                  />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Objectif (€)</label>
                      <input 
                          type="number" 
                          required
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          value={newProject.targetAmount}
                          onChange={e => setNewProject({...newProject, targetAmount: e.target.value})}
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Déjà épargné (€)</label>
                      <input 
                          type="number" 
                          className="w-full p-2 border border-slate-300 rounded-lg"
                          value={newProject.savedAmount}
                          onChange={e => setNewProject({...newProject, savedAmount: e.target.value})}
                      />
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date cible (Deadline)</label>
                  <input 
                      type="date" 
                      required
                      className="w-full p-2 border border-slate-300 rounded-lg"
                      value={newProject.deadline}
                      onChange={e => setNewProject({...newProject, deadline: e.target.value})}
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea 
                      rows={2}
                      className="w-full p-2 border border-slate-300 rounded-lg"
                      value={newProject.description}
                      onChange={e => setNewProject({...newProject, description: e.target.value})}
                  />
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
  
  // Calculate simplistic stats
  const activeProposals = proposals.filter(p => p.status === 'OPEN');
  
  return (
    <div className="space-y-6 animate-fade-in">
       {/* Members Header */}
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

    const handleSaveSettings = () => {
        updateSettings(localSettings);
        alert('Paramètres de la famille sauvegardés !');
    };

    const handleAddMember = (e: React.FormEvent) => {
        e.preventDefault();
        if(newMember.name && newMember.role) {
            addMember({
                id: Math.random().toString(36).substr(2, 9),
                name: newMember.name,
                email: newMember.email,
                role: newMember.role as Role
            });
            setIsMemberModalOpen(false);
            setNewMember({ name: '', email: '', role: 'CONTRIBUTOR' });
        }
    };

    const roleLabels: Record<Role, string> = {
        'ADMIN': 'Administrateur',
        'FINANCE_MANAGER': 'Resp. Finances',
        'CONTRIBUTOR': 'Contributeur',
        'OBSERVER': 'Observateur'
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
            <Card title="Paramètres Généraux de la Famille">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom de la famille</label>
                        <input 
                            type="text" 
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            value={localSettings.name}
                            onChange={e => setLocalSettings({...localSettings, name: e.target.value})}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Devise</label>
                            <select 
                                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={localSettings.currency}
                                onChange={e => setLocalSettings({...localSettings, currency: e.target.value as any})}
                            >
                                <option value="EUR">Euro (€)</option>
                                <option value="USD">Dollar ($)</option>
                                <option value="XOF">CFA (XOF)</option>
                                <option value="CHF">Franc Suisse (CHF)</option>
                            </select>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Début Exercice</label>
                            <input 
                                type="text"
                                placeholder="MM-DD"
                                className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                value={localSettings.fiscalYearStart}
                                onChange={e => setLocalSettings({...localSettings, fiscalYearStart: e.target.value})}
                            />
                        </div>
                    </div>
                    <div className="pt-4 flex justify-end">
                        <button onClick={handleSaveSettings} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors">
                            <Save size={18} />
                            Enregistrer
                        </button>
                    </div>
                </div>
            </Card>

            <Card title="Gestion des Membres">
                 <div className="space-y-4">
                     {members.map(m => (
                         <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 group">
                             <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-sm">
                                     {m.name.charAt(0)}
                                 </div>
                                 <div>
                                     <p className="font-medium text-slate-800 text-sm">{m.name}</p>
                                     <div className="flex items-center gap-2 text-xs text-slate-500">
                                         <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">{roleLabels[m.role]}</span>
                                         {m.email && <span className="flex items-center gap-1"><Mail size={10} /> {m.email}</span>}
                                     </div>
                                 </div>
                             </div>
                             <div className="flex items-center gap-2">
                                <button className="p-2 text-slate-400 hover:text-indigo-600 rounded-full hover:bg-slate-100 transition-colors">
                                     <Settings size={16} />
                                 </button>
                                 <button 
                                    onClick={() => removeMember(m.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors"
                                    title="Supprimer ce membre"
                                 >
                                     <Trash2 size={16} />
                                 </button>
                             </div>
                         </div>
                     ))}
                     <button 
                        onClick={() => setIsMemberModalOpen(true)}
                        className="w-full py-3 border-2 border-dashed border-slate-200 text-slate-400 rounded-lg font-medium hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all flex items-center justify-center gap-2"
                     >
                         <Plus size={18} /> Inviter un membre
                     </button>
                 </div>
            </Card>

            <Modal isOpen={isMemberModalOpen} onClose={() => setIsMemberModalOpen(false)} title="Ajouter un Membre">
                <form onSubmit={handleAddMember} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nom complet</label>
                        <input 
                            type="text" 
                            required
                            placeholder="ex: Jean Dupont"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            value={newMember.name}
                            onChange={e => setNewMember({...newMember, name: e.target.value})}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email (optionnel)</label>
                        <input 
                            type="email" 
                            placeholder="jean@famille.com"
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            value={newMember.email}
                            onChange={e => setNewMember({...newMember, email: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Rôle Familial</label>
                        <select 
                            required
                            className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            value={newMember.role}
                            onChange={e => setNewMember({...newMember, role: e.target.value as Role})}
                        >
                            <option value="ADMIN">Administrateur (Tout pouvoir)</option>
                            <option value="FINANCE_MANAGER">Responsable Finances (Gestion)</option>
                            <option value="CONTRIBUTOR">Contributeur (Saisie simple)</option>
                            <option value="OBSERVER">Observateur (Lecture seule)</option>
                        </select>
                        <p className="text-xs text-slate-500 mt-1">
                            Définit les permissions d'accès aux données sensibles.
                        </p>
                    </div>

                    <button type="submit" className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold hover:bg-slate-800 transition-colors mt-2">
                        Ajouter le membre
                    </button>
                </form>
            </Modal>
        </div>
    )
}

// --- Layout Wrapper ---

const MainLayout: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { settings } = useFamily();
  
  // Header State
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const renderContent = () => {
    switch(currentView) {
      case View.DASHBOARD: return <DashboardPage />;
      case View.TRANSACTIONS: return <TransactionsPage />;
      case View.ASSETS: return <AssetsPage />;
      case View.INTERNAL_DEBTS: return <InternalDebtsPage />;
      case View.BILAN: return <BilanPage />;
      case View.RESULTAT: return <ResultatPage />;
      case View.BUDGET: return <BudgetPage />;
      case View.GOVERNANCE: return <GovernancePage />;
      case View.SETTINGS: return <SettingsPage />;
      case View.PLAN_COMPTABLE: return <PlanComptablePage />;
      default: return null;
    }
  };

  const getPageTitle = () => {
    switch(currentView) {
        case View.DASHBOARD: return 'Tableau de bord';
        case View.TRANSACTIONS: return 'Journal des écritures';
        case View.ASSETS: return 'Patrimoine & Dettes';
        case View.INTERNAL_DEBTS: return 'Dettes Internes';
        case View.BILAN: return 'Bilan Familial';
        case View.RESULTAT: return 'Compte de Résultat';
        case View.BUDGET: return 'Budgets & Projets';
        case View.GOVERNANCE: return 'Gouvernance';
        case View.SETTINGS: return 'Paramètres';
        case View.PLAN_COMPTABLE: return 'Plan Comptable';
        default: return 'FamilyManager';
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden glass"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        currentView={currentView} 
        setCurrentView={(view) => {
          setCurrentView(view);
          setIsSidebarOpen(false);
        }} 
        isOpen={isSidebarOpen} 
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg md:hidden"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h2 className="text-lg md:text-xl font-bold text-slate-800 truncate">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Search Bar (Desktop) */}
            <div className="hidden md:flex items-center bg-slate-100 rounded-lg px-3 py-1.5 w-64">
              <Search size={16} className="text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="Rechercher une opération..." 
                className="bg-transparent border-none focus:outline-none text-sm w-full"
              />
            </div>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
                <button 
                    onClick={() => setShowNotifs(!showNotifs)}
                    className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
                >
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

                {showNotifs && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in">
                        <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-semibold text-slate-800 text-sm">Notifications</h3>
                            <span className="text-xs text-indigo-600 font-medium cursor-pointer">Tout marquer lu</span>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {[
                                { id: 1, title: 'Budget dépassé', desc: 'Le budget "Loisirs" a dépassé 100%.', time: 'Il y a 2h', icon: <AlertCircle size={16} className="text-red-500" /> },
                                { id: 2, title: 'Nouvelle proposition', desc: 'Bob a proposé "Vacances Ski".', time: 'Il y a 5h', icon: <Vote size={16} className="text-indigo-500" /> },
                                { id: 3, title: 'Dépense ajoutée', desc: 'Alice a ajouté "Courses" (145€).', time: 'Hier', icon: <Wallet size={16} className="text-emerald-500" /> },
                            ].map(notif => (
                                <div key={notif.id} className="px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-0 cursor-pointer flex gap-3">
                                    <div className="mt-1">{notif.icon}</div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-800">{notif.title}</p>
                                        <p className="text-xs text-slate-500">{notif.desc}</p>
                                        <p className="text-[10px] text-slate-400 mt-1">{notif.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-2 text-center bg-slate-50 border-t border-slate-100">
                             <button className="text-xs font-medium text-slate-600 hover:text-indigo-600">Voir tout l'historique</button>
                        </div>
                    </div>
                )}
            </div>
            
            <div className="h-8 w-px bg-slate-200 mx-2 hidden md:block"></div>
            
            {/* User Profile Dropdown */}
            <div className="relative" ref={profileRef}>
                <button 
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-3 pl-2 pr-1 py-1 hover:bg-slate-50 rounded-full transition-colors border border-transparent hover:border-slate-200"
                >
                   <div className="text-right hidden md:block">
                      <p className="text-sm font-semibold text-slate-700 leading-tight">Admin</p>
                      <p className="text-[10px] text-slate-500 font-medium">{settings.name}</p>
                   </div>
                   <div className="h-9 w-9 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 border border-emerald-200 shadow-sm">
                      <UserCircle size={24} />
                   </div>
                </button>

                {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in">
                        <div className="px-4 py-3 border-b border-slate-50">
                            <p className="text-sm font-bold text-slate-800">Compte Principal</p>
                            <p className="text-xs text-slate-500 truncate">admin@family-manager.com</p>
                        </div>
                        <div className="py-1">
                            <button onClick={() => { setCurrentView(View.SETTINGS); setShowProfileMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2">
                                <Settings size={16} /> Paramètres Famille
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2">
                                <User size={16} /> Mon Profil
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2">
                                <BellRing size={16} /> Préférences Notifs
                            </button>
                        </div>
                        <div className="border-t border-slate-50 py-1 bg-slate-50">
                            <button className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                                <LogOut size={16} /> Déconnexion
                            </button>
                        </div>
                    </div>
                )}
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto pb-10">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* AI Assistant Chat Widget */}
      <AssistantChat />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <FamilyProvider>
      <MainLayout />
    </FamilyProvider>
  );
};

export default App;
