
import { Transaction, TransactionType, AccountClass, Asset, Member, BudgetItem, Project, Proposal, ChartOfAccountItem, InternalDebt, FamilyDocument } from './types';

export const CURRENT_FAMILY_NAME = "Famille Martin";

// --- Plan Comptable Familial Standardisé ---
export const FAMILY_PLAN_COMPTABLE: ChartOfAccountItem[] = [
  // Classe 7 : Revenus (Produits)
  { code: '701', label: 'Salaires & Primes', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true, isDefault: true },
  { code: '702', label: 'Revenus Financiers / Dividendes', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true },
  { code: '703', label: 'Allocations & Aides (CAF)', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true },
  { code: '704', label: 'Revenus Locatifs', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true },
  { code: '705', label: 'Cadeaux & Ventes d\'objets', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true },
  { code: '706', label: 'Revenus Auto-Entrepreneur', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true, isCustom: true },
  { code: '707', label: 'Pensions & Rentes', class: AccountClass.PRODUITS, defaultType: TransactionType.REVENUE, isActive: true },

  // Classe 6 : Dépenses (Charges)
  { code: '601', label: 'Alimentation & Supermarché', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true, isDefault: true },
  { code: '602', label: 'Logement (Loyer, Eau, Elec)', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true, isDefault: true },
  { code: '603', label: 'Transport & Véhicule', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true },
  { code: '604', label: 'Santé & Assurances', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true },
  { code: '605', label: 'Éducation & Scolarité', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true },
  { code: '606', label: 'Loisirs & Vacances', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true },
  { code: '607', label: 'Shopping & Vêtements', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true },
  { code: '608', label: 'Impôts & Taxes', class: AccountClass.CHARGES, defaultType: TransactionType.EXPENSE, isActive: true },
  
  // Classe 2 : Investissements (Immobilisations)
  { code: '201', label: 'Achat Immobilier', class: AccountClass.IMMOBILISATIONS, defaultType: TransactionType.ASSET_ACQUISITION, isActive: true, isDefault: true },
  { code: '202', label: 'Achat Véhicule', class: AccountClass.IMMOBILISATIONS, defaultType: TransactionType.ASSET_ACQUISITION, isActive: true },
  { code: '203', label: 'Placements Financiers', class: AccountClass.IMMOBILISATIONS, defaultType: TransactionType.ASSET_ACQUISITION, isActive: true },

  // Classe 4 : Dettes
  { code: '401', label: 'Remboursement Emprunt', class: AccountClass.TIERS, defaultType: TransactionType.DEBT_PAYMENT, isActive: true, isDefault: true },
];

export const MOCK_MEMBERS: Member[] = [
  { 
    id: '1', 
    name: 'Alice Martin', 
    role: 'ADMIN',
    email: 'alice@famille-martin.com',
    phone: '06 12 34 56 78',
    bio: 'Gestionnaire principale de la comptabilité familiale.',
    personalGoals: [
      { id: 'pg1', title: 'Épargne Retraite', targetAmount: 50000, currentAmount: 12500, deadline: '2030-01-01' }
    ],
    preferences: { emailNotifications: true, appNotifications: true }
  },
  { 
    id: '2', 
    name: 'Bob Martin', 
    role: 'FINANCE_MANAGER',
    email: 'bob@famille-martin.com',
    personalGoals: [],
    preferences: { emailNotifications: false, appNotifications: true }
  },
  { 
    id: '3', 
    name: 'Charlie Martin', 
    role: 'CONTRIBUTOR',
    personalGoals: [],
    preferences: { emailNotifications: false, appNotifications: false }
  },
];

export const MOCK_ASSETS: Asset[] = [
  {
    id: 'a1',
    name: 'Maison Principale',
    type: 'REAL_ESTATE',
    value: 450000,
    acquisitionDate: '2015-06-15',
    description: 'Résidence principale à Lyon'
  },
  {
    id: 'a2',
    name: 'Tesla Model Y',
    type: 'VEHICLE',
    value: 42000,
    acquisitionDate: '2023-01-20',
  },
  {
    id: 'a3',
    name: 'PEA',
    type: 'FINANCIAL',
    value: 25000,
    acquisitionDate: '2020-03-01',
  }
];

export const MOCK_BUDGET: BudgetItem[] = [
  { category: 'Alimentation & Supermarché', planned: 800, actual: 650, period: '2023-10' },
  { category: 'Logement (Loyer, Eau, Elec)', planned: 1200, actual: 1200, period: '2023-10' },
  { category: 'Transport & Véhicule', planned: 300, actual: 420, period: '2023-10' },
  { category: 'Loisirs & Vacances', planned: 400, actual: 150, period: '2023-10' },
  { category: 'Santé & Assurances', planned: 100, actual: 45, period: '2023-10' },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    date: '2023-10-25',
    label: 'Salaire Alice',
    amount: 3500,
    type: TransactionType.REVENUE,
    category: 'Salaires & Primes',
    accountClass: AccountClass.PRODUITS,
    memberId: '1'
  },
  {
    id: 't2',
    date: '2023-10-26',
    label: 'Courses Carrefour',
    amount: 145.50,
    type: TransactionType.EXPENSE,
    category: 'Alimentation & Supermarché',
    accountClass: AccountClass.CHARGES,
    memberId: '2'
  },
  {
    id: 't3',
    date: '2023-10-27',
    label: 'Remboursement Prêt Immo',
    amount: 1100,
    type: TransactionType.EXPENSE, // Cash out
    category: 'Remboursement Emprunt',
    accountClass: AccountClass.TIERS, // Reduces debt
    memberId: '1'
  },
  {
    id: 't4',
    date: '2023-10-28',
    label: 'Freelance Bob',
    amount: 1200,
    type: TransactionType.REVENUE,
    category: 'Revenus Auto-Entrepreneur',
    accountClass: AccountClass.PRODUITS,
    memberId: '2'
  },
  {
    id: 't5',
    date: '2023-10-29',
    label: 'Essence',
    amount: 65,
    type: TransactionType.EXPENSE,
    category: 'Transport & Véhicule',
    accountClass: AccountClass.CHARGES,
    memberId: '2'
  },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'Voyage Japon 2024',
    targetAmount: 8000,
    savedAmount: 3200,
    deadline: '2024-06-01',
    status: 'IN_PROGRESS',
    description: 'Voyage familial de 3 semaines.',
    fundingType: 'VIRTUAL',
    tasks: [
      { id: 't1', label: 'Réserver billets avion', isDone: false },
      { id: 't2', label: 'Lister hôtels', isDone: true, assigneeId: '1' }
    ],
    documents: [
      { id: 'd1', name: 'Devis Agence.pdf', type: 'PDF', url: '#', uploadDate: '2023-09-15' }
    ]
  },
  {
    id: 'p2',
    name: 'Travaux Cuisine',
    targetAmount: 15000,
    savedAmount: 15000,
    deadline: '2023-12-01',
    status: 'COMPLETED',
    fundingType: 'REAL',
    tasks: [],
    documents: []
  }
];

export const MOCK_PROPOSALS: Proposal[] = [
  {
    id: 'prop1',
    title: 'Achat Appartement Locatif',
    description: 'Opportunité d\'acheter un studio à rénover au centre-ville pour 90k€.',
    createdBy: '1',
    createdAt: '2023-10-20',
    deadline: '2023-11-01',
    status: 'OPEN',
    impactAmount: 90000,
    votes: [
      { memberId: '1', option: 'YES', comment: 'Bon rendement potentiel' }
    ]
  },
  {
    id: 'prop2',
    title: 'Augmentation argent de poche Charlie',
    description: 'Passer de 30€ à 50€ par mois.',
    createdBy: '3',
    createdAt: '2023-10-15',
    deadline: '2023-10-25',
    status: 'REJECTED',
    impactAmount: 20,
    votes: [
      { memberId: '1', option: 'NO', comment: 'Résultats scolaires insuffisants' },
      { memberId: '2', option: 'YES' }
    ]
  }
];

export const MOCK_INTERNAL_DEBTS: InternalDebt[] = [
  {
    id: 'id1',
    debtorId: '2', // Bob
    creditorId: '1', // Alice
    amount: 500,
    startDate: '2023-09-15',
    expectedRepaymentDate: '2023-12-15',
    status: 'PENDING',
    description: 'Avance pour réparation voiture'
  },
  {
    id: 'id2',
    debtorId: '3', // Charlie
    creditorId: '1', // Alice
    amount: 50,
    startDate: '2023-10-01',
    status: 'PENDING',
    description: 'Avance argent de poche'
  }
];

export const MOCK_DOCUMENTS: FamilyDocument[] = [
    {
        id: 'doc1', title: 'Livret de Famille', category: 'IDENTITY', 
        uploadDate: '2023-01-10', fileType: 'PDF', size: '2.4 Mo', 
        tags: ['Important', 'Vital'], isConfidential: false
    },
    {
        id: 'doc2', title: 'Acte de Propriété Maison', category: 'HOUSING', 
        uploadDate: '2015-06-20', fileType: 'PDF', size: '5.1 Mo', 
        tags: ['Notaire', 'Immo'], isConfidential: true
    },
    {
        id: 'doc3', title: 'Contrat Assurance Vie', category: 'FINANCE', 
        uploadDate: '2022-03-15', fileType: 'PDF', size: '1.2 Mo', 
        ownerId: '1', isConfidential: true
    },
    {
        id: 'doc4', title: 'Passeport Alice', category: 'IDENTITY', 
        uploadDate: '2023-05-01', fileType: 'JPG', size: '3.5 Mo', 
        ownerId: '1', isConfidential: false
    },
    {
        id: 'doc5', title: 'Avis Impôt 2022', category: 'TAX', 
        uploadDate: '2023-09-01', fileType: 'PDF', size: '0.8 Mo', 
        isConfidential: true
    }
];
