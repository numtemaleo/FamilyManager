
export type Currency = 'EUR' | 'USD' | 'XOF' | 'CHF';

export enum TransactionType {
  REVENUE = 'REVENUE', // Classe 7
  EXPENSE = 'EXPENSE', // Classe 6
  TRANSFER = 'TRANSFER', // Virement interne (Classe 5)
  DEBT_PAYMENT = 'DEBT_PAYMENT', // Remboursement dette (Classe 4/1)
  ASSET_ACQUISITION = 'ASSET_ACQUISITION', // Achat patrimoine (Classe 2)
  ASSET_SALE = 'ASSET_SALE', // Vente patrimoine
}

export enum AccountClass {
  CAPITAUX = 1,      // Capitaux propres, emprunts long terme
  IMMOBILISATIONS = 2, // Actifs durables
  STOCKS = 3,        // Stocks (optionnel)
  TIERS = 4,         // Créances et Dettes court terme
  TRESORERIE = 5,    // Banque, Caisse
  CHARGES = 6,       // Dépenses
  PRODUITS = 7,      // Revenus
}

export interface ChartOfAccountItem {
  code: string;
  label: string;
  class: AccountClass;
  defaultType: TransactionType;
  isActive: boolean;
  isCustom?: boolean; // Indicates if the account was added by the user
  isDefault?: boolean; // Indicates if this is the primary account for this type
}

export interface Transaction {
  id: string;
  date: string;
  label: string;
  amount: number;
  type: TransactionType;
  category: string; // Ex: Alimentation, Salaire (Linked to ChartOfAccountItem.label)
  subCategory?: string;
  accountClass: AccountClass;
  memberId: string; // Qui a fait la dépense
  projectId?: string; // Linked Project ID
  proofUrl?: string; // Photo du ticket
  notes?: string;
}

export interface Asset {
  id: string;
  name: string;
  type: 'REAL_ESTATE' | 'VEHICLE' | 'FINANCIAL' | 'VALUABLE' | 'EQUIPMENT';
  value: number;
  acquisitionDate: string;
  description?: string;
  ownerId?: string; // Si appartient à un membre spécifique
}

export interface Liability {
  id: string;
  name: string; // Ex: Prêt Immo
  totalAmount: number;
  remainingAmount: number;
  monthlyPayment: number;
  interestRate: number;
  endDate: string;
  creditor: string; // Banque X, Oncle Y
}

export interface InternalDebt {
  id: string;
  debtorId: string; // Member who owes money
  creditorId: string; // Member who lent money
  amount: number;
  startDate: string;
  expectedRepaymentDate?: string;
  status: 'PENDING' | 'PAID' | 'PARTIAL';
  description?: string;
}

export interface BudgetItem {
  category: string;
  planned: number;
  actual: number; // Calculé dynamiquement
  period: string; // "2023-10"
}

// --- Project Types (Enhanced) ---
export interface ProjectTask {
  id: string;
  label: string;
  isDone: boolean;
  assigneeId?: string;
}

export interface ProjectDocument {
  id: string;
  name: string;
  type: 'PDF' | 'IMAGE' | 'OTHER';
  url: string; // Mock URL
  uploadDate: string;
}

export interface Project {
  id: string;
  name: string; // Ex: "Mariage Alice", "Voyage Japon"
  targetAmount: number;
  savedAmount: number; // Argent mis de côté ou dépensé pour le projet
  deadline: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'PAUSED';
  description?: string;
  fundingType: 'REAL' | 'VIRTUAL'; // REAL = Compte épargne dédié, VIRTUAL = Juste un suivi budgétaire
  tasks: ProjectTask[];
  documents: ProjectDocument[];
}

// --- Personal Profile Types ---
export interface PersonalGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
}

export type Role = 'ADMIN' | 'FINANCE_MANAGER' | 'CONTRIBUTOR' | 'OBSERVER';

export interface Member {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  role: Role;
  avatarUrl?: string;
  bio?: string;
  personalGoals?: PersonalGoal[];
  preferences?: {
    emailNotifications: boolean;
    appNotifications: boolean;
  };
}

// --- Governance Types ---
export type VoteOption = 'YES' | 'NO' | 'ABSTAIN';

export interface Vote {
  memberId: string;
  option: VoteOption;
  comment?: string;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  createdBy: string; // memberId
  createdAt: string;
  deadline: string;
  status: 'OPEN' | 'APPROVED' | 'REJECTED';
  votes: Vote[];
  impactAmount?: number; // Si la décision implique une dépense
}

export interface FamilySettings {
  name: string;
  currency: Currency;
  fiscalYearStart: string; // "01-01"
}

// --- Reporting Interfaces ---
export interface FinancialSummary {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  cashflow: number;
}
// --- Subscription Type ---
export type SubscriptionFrequency = 'MONTHLY' | 'YEARLY' | 'WEEKLY';

export interface Subscription {
  id: string;
  name: string; // Ex: Netflix, Loyer
  amount: number;
  frequency: SubscriptionFrequency;
  nextPaymentDate: string;
  category: string; // Linked to Plan Comptable
  isActive: boolean;
  logoUrl?: string;
}

// --- Digital Safe Types ---
export type DocumentCategory = 'IDENTITY' | 'HOUSING' | 'FINANCE' | 'TAX' | 'INSURANCE' | 'OTHER';

export interface FamilyDocument {
    id: string;
    title: string;
    category: DocumentCategory;
    uploadDate: string;
    fileType: 'PDF' | 'JPG' | 'PNG';
    size: string;
    ownerId?: string; // Linked to a specific member
    tags?: string[];
    isConfidential: boolean; // Needs special access
}
