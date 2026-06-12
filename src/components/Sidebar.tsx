import { LayoutGrid, BookOpen, Calendar, BarChart3, Settings, Milestone, Coins } from 'lucide-react';
import { ViewTab } from '../types';

interface SidebarProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  lang: 'en' | 'id';
  userProfile: {
    name: string;
    avatar: string;
    tier: string;
  };
}

export default function Sidebar({ activeTab, setActiveTab, lang, userProfile }: SidebarProps) {
  // Bilingual labeling mapping
  const labels: Record<string, { en: string; id: string }> = {
    dashboard: { en: 'Dashboard', id: 'Dasbor' },
    journal: { en: 'Trade Log', id: 'Log Trading' },
    calendar: { en: 'Calendar', id: 'Kalender' },
    analytics: { en: 'Statistics', id: 'Statistik' },
    kurs: { en: 'Exchange Rates', id: 'Kurs Rupiah' },
    settings: { en: 'Settings', id: 'Pengaturan' }
  };

  const navItems = [
    { id: 'dashboard' as ViewTab, icon: LayoutGrid },
    { id: 'journal' as ViewTab, icon: BookOpen },
    { id: 'calendar' as ViewTab, icon: Calendar },
    { id: 'analytics' as ViewTab, icon: BarChart3 },
    { id: 'kurs' as ViewTab, icon: Coins },
    { id: 'settings' as ViewTab, icon: Settings },
  ];

  return (
    <aside
      id="side-bar"
      className="hidden md:flex fixed left-0 top-0 h-screen w-20 hover:w-64 bg-[#040406] border-r border-zinc-950 flex-col py-8 z-40 transition-all duration-500 overflow-hidden shadow-2xl group cursor-pointer"
    >
      {/* Brand logo */}
      <div className="px-6 mb-12 flex items-center gap-4">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
          <Milestone className="text-white w-4.5 h-4.5" />
        </div>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center gap-1.5">
            <h1 className="font-sans text-xl font-extrabold text-blue-500 tracking-tighter">XIANGLI</h1>
            <span className="text-[8px] bg-blue-500/10 text-blue-400 font-bold px-1.5 py-0.5 rounded border border-blue-500/10">BETA</span>
          </div>
          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">CORPORATION</p>
        </div>
      </div>

      {/* Main Nav Items */}
      <nav className="flex-1 flex flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const label = labels[item.id]?.[lang] || item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 px-4 py-3 mx-2 rounded-xl transition-all duration-300 relative group/item ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 font-bold'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Profile info footer */}
      <div className="mt-auto px-4 py-4 border-t border-zinc-900">
        <div className="flex items-center gap-4 cursor-pointer hover:bg-zinc-905 p-2 rounded-xl transition-all duration-300" onClick={() => setActiveTab('settings')}>
          <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 bg-zinc-800 flex items-center justify-center border border-zinc-700">
            {userProfile.avatar ? (
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-zinc-300 font-extrabold font-mono text-xs select-none">
                {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : 'T'}
              </span>
            )}
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap overflow-hidden">
            <p className="text-xs font-semibold text-zinc-200">{userProfile.name}</p>
            <p className="text-[10px] text-blue-500 uppercase tracking-tighter">{userProfile.tier}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

