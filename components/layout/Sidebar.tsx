
import React from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  FileText, 
  TrendingUp, 
  Building2, 
  PieChart, 
  Users, 
  Settings, 
  LogOut,
  ChevronRight,
  ShieldCheck,
  BookOpen,
  ArrowLeftRight,
  FileBarChart,
  Calendar,
  FolderLock
} from 'lucide-react';
import { useFamily } from '../../context/FamilyContext';

export enum View {
  DASHBOARD = 'DASHBOARD',
  TRANSACTIONS = 'TRANSACTIONS',
  BILAN = 'BILAN',
  RESULTAT = 'RESULTAT',
  REPORTS = 'REPORTS',
  CALENDAR = 'CALENDAR',
  ASSETS = 'ASSETS',
  INTERNAL_DEBTS = 'INTERNAL_DEBTS',
  BUDGET = 'BUDGET',
  GOVERNANCE = 'GOVERNANCE',
  SETTINGS = 'SETTINGS',
  PLAN_COMPTABLE = 'PLAN_COMPTABLE',
  PROFILE = 'PROFILE',
  DOCUMENTS = 'DOCUMENTS',
}

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  isOpen: boolean;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, isOpen, onLogout }) => {
  const { settings } = useFamily();

  const menuGroups = [
    {
      title: "PILOTAGE",
      items: [
        { id: View.DASHBOARD, label: 'Tableau de bord', icon: LayoutDashboard },
        { id: View.REPORTS, label: 'Rapports & Exports', icon: FileBarChart },
        { id: View.CALENDAR, label: 'Calendrier Financier', icon: Calendar },
      ]
    },
    {
      title: "COMPTABILITÉ",
      items: [
        { id: View.TRANSACTIONS, label: 'Journal', icon: Wallet },
        { id: View.PLAN_COMPTABLE, label: 'Plan Comptable', icon: BookOpen },
        { id: View.BILAN, label: 'Bilan', icon: FileText },
        { id: View.RESULTAT, label: 'Résultat', icon: TrendingUp },
      ]
    },
    {
      title: "PATRIMOINE",
      items: [
        { id: View.ASSETS, label: 'Actifs & Dettes', icon: Building2 },
        { id: View.INTERNAL_DEBTS, label: 'Dettes Internes', icon: ArrowLeftRight },
      ]
    },
    {
      title: "GESTION",
      items: [
        { id: View.BUDGET, label: 'Budgets & Projets', icon: PieChart },
        { id: View.GOVERNANCE, label: 'Gouvernance', icon: Users },
        { id: View.DOCUMENTS, label: 'Coffre-fort Numérique', icon: FolderLock },
      ]
    }
  ];

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    md:translate-x-0 md:static md:flex md:flex-col
  `;

  return (
    <div className={sidebarClasses}>
      {/* Brand */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800 bg-slate-950">
        <ShieldCheck className="text-emerald-500 mr-2" size={24} />
        <div>
          <h1 className="text-white font-bold text-lg tracking-tight">Financy</h1>
          <p className="text-xs text-slate-500 uppercase tracking-wider truncate max-w-[140px]">{settings.name}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-8">
        {menuGroups.map((group, groupIdx) => (
          <div key={groupIdx}>
            <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              {group.title}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentView(item.id)}
                    className={`
                      w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' 
                        : 'hover:bg-slate-800 hover:text-white group'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'} />
                      <span>{item.label}</span>
                    </div>
                    {isActive && <ChevronRight size={14} className="text-emerald-200" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-slate-800 bg-slate-950">
        <button 
          onClick={() => setCurrentView(View.SETTINGS)}
          className={`flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium transition-colors mb-1
            ${currentView === View.SETTINGS ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}
          `}
        >
          <Settings size={18} />
          <span>Paramètres</span>
        </button>
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors"
        >
          <LogOut size={18} />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
