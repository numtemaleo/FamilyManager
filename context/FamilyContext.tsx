
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  Transaction, Asset, Member, Liability, BudgetItem, FamilySettings, 
  TransactionType, Project, Proposal, Vote, ChartOfAccountItem, InternalDebt 
} from '../types';
import { 
  MOCK_TRANSACTIONS, MOCK_ASSETS, MOCK_MEMBERS, MOCK_BUDGET, 
  CURRENT_FAMILY_NAME, MOCK_PROJECTS, MOCK_PROPOSALS, FAMILY_PLAN_COMPTABLE,
  MOCK_INTERNAL_DEBTS 
} from '../constants';

interface FamilyState {
  settings: FamilySettings;
  members: Member[];
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  internalDebts: InternalDebt[];
  budget: BudgetItem[];
  projects: Project[];
  proposals: Proposal[];
  chartOfAccounts: ChartOfAccountItem[];
}

interface FamilyContextType extends FamilyState {
  addTransaction: (tx: Transaction) => void;
  addAsset: (asset: Asset) => void;
  updateSettings: (settings: Partial<FamilySettings>) => void;
  addProject: (project: Project) => void;
  addProposal: (proposal: Proposal) => void;
  castVote: (proposalId: string, vote: Vote) => void;
  addAccount: (account: ChartOfAccountItem) => void;
  updateAccount: (code: string, updates: Partial<ChartOfAccountItem>) => void;
  addInternalDebt: (debt: InternalDebt) => void;
  addMember: (member: Member) => void;
  removeMember: (id: string) => void;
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

  // --- Actions ---
  const addTransaction = (tx: Transaction) => {
    setTransactions(prev => [tx, ...prev]);
    // Also update budget actuals if applicable (simplified logic)
    if(tx.type === TransactionType.EXPENSE) {
       setBudget(prev => prev.map(b => 
         b.category === tx.category ? { ...b, actual: b.actual + tx.amount } : b
       ));
    }
  };

  const addAsset = (asset: Asset) => {
    setAssets(prev => [...prev, asset]);
  };

  const updateSettings = (newSettings: Partial<FamilySettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const addProject = (project: Project) => {
    setProjects(prev => [...prev, project]);
  };

  const addProposal = (proposal: Proposal) => {
    setProposals(prev => [proposal, ...prev]);
  };

  const castVote = (proposalId: string, vote: Vote) => {
    setProposals(prev => prev.map(p => {
      if (p.id !== proposalId) return p;
      // Remove existing vote by same member if any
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

  const addMember = (member: Member) => {
    setMembers(prev => [...prev, member]);
  };

  const removeMember = (id: string) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  };

  // --- Computed Logic (Selectors) ---
  const getFinancialSummary = () => {
    const totalAssetsVal = assets.reduce((sum, a) => sum + a.value, 0);
    const totalLiabilitiesVal = liabilities.reduce((sum, l) => sum + l.remainingAmount, 0);
    const netWorth = totalAssetsVal - totalLiabilitiesVal;

    // Simple monthly calc (should be filtered by date in real app)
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
    members,
    transactions,
    assets,
    liabilities,
    internalDebts,
    budget,
    projects,
    proposals,
    chartOfAccounts,
    addTransaction,
    addAsset,
    updateSettings,
    addProject,
    addProposal,
    castVote,
    addAccount,
    updateAccount,
    addInternalDebt,
    addMember,
    removeMember,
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
