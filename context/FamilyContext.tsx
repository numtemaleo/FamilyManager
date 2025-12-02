
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  Transaction, Asset, Member, Liability, BudgetItem, FamilySettings, 
  TransactionType, Project, Proposal, Vote, ChartOfAccountItem, InternalDebt, Subscription, FamilyDocument 
} from '../types';
import { 
  MOCK_TRANSACTIONS, MOCK_ASSETS, MOCK_MEMBERS, MOCK_BUDGET, 
  CURRENT_FAMILY_NAME, MOCK_PROJECTS, MOCK_PROPOSALS, FAMILY_PLAN_COMPTABLE,
  MOCK_INTERNAL_DEBTS, MOCK_DOCUMENTS
} from '../constants';

interface FamilyState {
  settings: FamilySettings;
  currentUser: Member;
  members: Member[];
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  internalDebts: InternalDebt[];
  budget: BudgetItem[];
  projects: Project[];
  proposals: Proposal[];
  chartOfAccounts: ChartOfAccountItem[];
  subscriptions: Subscription[];
  documents: FamilyDocument[];
}

interface FamilyContextType extends FamilyState {
  addTransaction: (tx: Transaction) => void;
  removeTransaction: (id: string) => void;
  addAsset: (asset: Asset) => void;
  removeAsset: (id: string) => void;
  addLiability: (liability: Liability) => void; // Added
  removeLiability: (id: string) => void; // Added
  updateSettings: (settings: Partial<FamilySettings>) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  removeProject: (id: string) => void;
  addProposal: (proposal: Proposal) => void;
  removeProposal: (id: string) => void;
  castVote: (proposalId: string, vote: Vote) => void;
  addAccount: (account: ChartOfAccountItem) => void;
  updateAccount: (code: string, updates: Partial<ChartOfAccountItem>) => void;
  addInternalDebt: (debt: InternalDebt) => void;
  removeInternalDebt: (id: string) => void;
  addMember: (member: Member) => void;
  removeMember: (id: string) => void;
  updateCurrentUser: (updates: Partial<Member>) => void;
  addSubscription: (sub: Subscription) => void;
  removeSubscription: (id: string) => void;
  addDocument: (doc: FamilyDocument) => void;
  removeDocument: (id: string) => void;
  getFinancialSummary: () => any;
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export const FamilyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // --- State Initialization ---
  const [settings, setSettings] = useState<FamilySettings>({
    name: CURRENT_FAMILY_NAME,
    currency: 'EUR',
    fiscalYearStart: '01-01'
  });

  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS);
  const [currentUser, setCurrentUser] = useState<Member>(MOCK_MEMBERS[0]); 

  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [assets, setAssets] = useState<Asset[]>(MOCK_ASSETS);
  
  const [liabilities, setLiabilities] = useState<Liability[]>([
    {
      id: 'l1', name: 'Prêt Immobilier', totalAmount: 300000, remainingAmount: 180000, 
      monthlyPayment: 1100, interestRate: 1.5, endDate: '2035-05-01', creditor: 'Banque Populaire'
    }
  ]);

  const [internalDebts, setInternalDebts] = useState<InternalDebt[]>(MOCK_INTERNAL_DEBTS);

  const [budget, setBudget] = useState<BudgetItem[]>(MOCK_BUDGET);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [proposals, setProposals] = useState<Proposal[]>(MOCK_PROPOSALS);
  const [chartOfAccounts, setChartOfAccounts] = useState<ChartOfAccountItem[]>(FAMILY_PLAN_COMPTABLE);
  
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([
      { id: 'sub1', name: 'Netflix', amount: 17.99, frequency: 'MONTHLY', nextPaymentDate: '2023-11-05', category: 'Loisirs & Vacances', isActive: true },
      { id: 'sub2', name: 'Assurance Habitation', amount: 45.00, frequency: 'MONTHLY', nextPaymentDate: '2023-11-01', category: 'Logement (Loyer, Eau, Elec)', isActive: true },
      { id: 'sub3', name: 'Spotify Famille', amount: 14.99, frequency: 'MONTHLY', nextPaymentDate: '2023-11-12', category: 'Loisirs & Vacances', isActive: true },
  ]);

  const [documents, setDocuments] = useState<FamilyDocument[]>(MOCK_DOCUMENTS);

  // --- Actions ---
  const addTransaction = (tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
    if(tx.type === TransactionType.EXPENSE) {
       setBudget(prev => prev.map(b => 
         b.category === tx.category ? { ...b, actual: b.actual + tx.amount } : b
       ));
    }
    if (tx.projectId) {
        setProjects(prev => prev.map(p => {
            if (p.id === tx.projectId) {
                if (tx.type === TransactionType.TRANSFER || tx.type === TransactionType.REVENUE) {
                    return { ...p, savedAmount: p.savedAmount + tx.amount };
                }
            }
            return p;
        }));
    }
  };

  const removeTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addAsset = (asset: Asset) => {
    setAssets(prev => [...prev, asset]);
  };

  const removeAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const addLiability = (liability: Liability) => {
    setLiabilities(prev => [...prev, liability]);
  };

  const removeLiability = (id: string) => {
    setLiabilities(prev => prev.filter(l => l.id !== id));
  };

  const updateSettings = (newSettings: Partial<FamilySettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const addProject = (project: Project) => {
    setProjects(prev => [...prev, project]);
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => 
        p.id === id ? { ...p, ...updates } : p
    ));
  };

  const removeProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const addProposal = (proposal: Proposal) => {
    setProposals(prev => [proposal, ...prev]);
  };

  const removeProposal = (id: string) => {
    setProposals(prev => prev.filter(p => p.id !== id));
  };

  const castVote = (proposalId: string, vote: Vote) => {
    setProposals(prev => prev.map(p => {
      if (p.id !== proposalId) return p;
      const otherVotes = p.votes.filter(v => v.memberId !== vote.memberId);
      return { ...p, votes: [...otherVotes, vote] };
    }));
  };

  const addAccount = (account: ChartOfAccountItem) => {
    setChartOfAccounts(prev => [...prev, account].sort((a, b) => a.code.localeCompare(b.code)));
  };

  const updateAccount = (code: string, updates: Partial<ChartOfAccountItem>) => {
    setChartOfAccounts(prev => prev.map(acc => 
      acc.code === code ? { ...acc, ...updates } : acc
    ));
  };

  const addInternalDebt = (debt: InternalDebt) => {
    setInternalDebts(prev => [...prev, debt]);
  };

  const removeInternalDebt = (id: string) => {
    setInternalDebts(prev => prev.filter(d => d.id !== id));
  };

  const addMember = (member: Member) => {
    setMembers(prev => [...prev, member]);
  };

  const removeMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  const updateCurrentUser = (updates: Partial<Member>) => {
    setCurrentUser(prev => ({ ...prev, ...updates }));
    setMembers(prev => prev.map(m => m.id === currentUser.id ? { ...m, ...updates } : m));
  };

  const addSubscription = (sub: Subscription) => {
      setSubscriptions(prev => [...prev, sub]);
  };

  const removeSubscription = (id: string) => {
    setSubscriptions(prev => prev.filter(s => s.id !== id));
  };

  const addDocument = (doc: FamilyDocument) => {
      setDocuments(prev => [...prev, doc]);
  };

  const removeDocument = (id: string) => {
      setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const getFinancialSummary = () => {
    const totalAssetsVal = assets.reduce((sum, a) => sum + a.value, 0);
    const totalLiabilitiesVal = liabilities.reduce((sum, l) => sum + l.remainingAmount, 0);
    const netWorth = totalAssetsVal - totalLiabilitiesVal;

    const monthlyIncome = transactions
      .filter(t => t.type === TransactionType.REVENUE)
      .reduce((sum, t) => sum + t.amount, 0);
      
    const monthlyExpenses = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalAssets: totalAssetsVal,
      totalLiabilities: totalLiabilitiesVal,
      netWorth,
      monthlyIncome,
      monthlyExpenses,
      cashflow: monthlyIncome - monthlyExpenses
    };
  };

  const value = {
    settings,
    currentUser,
    members,
    transactions,
    assets,
    liabilities,
    internalDebts,
    budget,
    projects,
    proposals,
    chartOfAccounts,
    subscriptions,
    documents,
    addTransaction,
    removeTransaction,
    addAsset,
    removeAsset,
    addLiability,
    removeLiability,
    updateSettings,
    addProject,
    updateProject,
    removeProject,
    addProposal,
    removeProposal,
    castVote,
    addAccount,
    updateAccount,
    addInternalDebt,
    removeInternalDebt,
    addMember,
    removeMember,
    updateCurrentUser,
    addSubscription,
    removeSubscription,
    addDocument,
    removeDocument,
    getFinancialSummary
  };

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
};

export const useFamily = () => {
  const context = useContext(FamilyContext);
  if (!context) {
    throw new Error('useFamily must be used within a FamilyProvider');
  }
  return context;
};
