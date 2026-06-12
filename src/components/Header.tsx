import { Bell, Settings, Languages, DollarSign, Globe, LogIn, LogOut } from 'lucide-react';
import { ViewTab, AppSettings } from '../types';
import { TRANSLATIONS } from '../utils';

interface HeaderProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  onOpenNotifications: () => void;
  isLoggedIn: boolean;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export default function Header({
  activeTab,
  setActiveTab,
  settings,
  updateSettings,
  onOpenNotifications,
  isLoggedIn,
  onOpenLogin,
  onLogout,
}: HeaderProps) {
  // Translate current active tab descriptions dynamically
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  return (
    <header className="flex justify-between items-center px-4 md:px-12 w-full sticky top-0 z-30 bg-[#020203]/85 backdrop-blur-md h-20 border-b border-zinc-950 select-none">
      
      {/* Tab breadcrumb description */}
      <div className="flex items-center gap-1.5 md:gap-3">
        <span className="hidden sm:inline text-xs font-bold text-zinc-500 uppercase tracking-widest font-mono">
          {t('tradingJournal')}
        </span>
        <span className="hidden sm:inline text-zinc-700 text-xs font-sans">/</span>
        <span className="text-xs font-extrabold text-blue-400 uppercase tracking-widest font-mono bg-blue-500/10 px-2.5 py-1 rounded">
          {activeTab === 'dashboard' ? t('dashboard') :
           activeTab === 'journal' ? t('tradeLog') :
           activeTab === 'calendar' ? t('calendar') :
           activeTab === 'analytics' ? t('statistics') :
           t('settings')
          }
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Quick Language toggler button directly on header for rapid validation accessibility! */}
        <button
          onClick={() => updateSettings({ lang: settings.lang === 'en' ? 'id' : 'en' })}
          className="p-2 rounded-xl text-zinc-400 hover:text-blue-500 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold font-mono uppercase"
          title="Toggle Language / Ganti Bahasa"
        >
          <Globe className="w-4 h-4 text-zinc-500" />
          <span className="text-[10px] tracking-wider text-zinc-400">{settings.lang.toUpperCase()}</span>
        </button>

        {/* Quick currency switch indicator */}
        <button
          onClick={() => updateSettings({ currency: settings.currency === 'USD' ? 'IDR' : 'USD' })}
          className="p-2 rounded-xl text-zinc-400 hover:text-blue-500 hover:bg-zinc-900 border border-transparent hover:border-zinc-805 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold font-mono"
          title="Toggle Display Currency"
        >
          <span className="text-blue-500 text-xs font-bold font-mono">$</span>
          <span className="text-[10px] tracking-wide text-zinc-400">{settings.currency}</span>
        </button>

        {/* Action Buttons */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl text-zinc-400 hover:text-blue-500 hover:bg-zinc-900 transition-all cursor-pointer border border-transparent hover:border-zinc-800"
        >
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className="p-2 rounded-xl text-zinc-400 hover:text-blue-500 hover:bg-zinc-900 transition-all cursor-pointer border border-transparent hover:border-zinc-800"
        >
          <Settings className="w-4.5 h-4.5" />
        </button>

        {isLoggedIn ? (
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-mono text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
            title="Log Out (Sign out of session)"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">EXIT</span>
          </button>
        ) : (
          <button
            onClick={onOpenLogin}
            className="flex items-center gap-2 bg-blue-600/10 hover:bg-blue-600/15 border border-blue-500/25 px-3.5 py-1.5 rounded-xl text-blue-400 hover:text-blue-300 transition-all cursor-pointer text-xs font-bold font-mono uppercase"
          >
            <div className="w-3.5 h-3.5 rounded-full bg-blue-400 flex items-center justify-center font-bold text-[8.5px] text-zinc-950 font-sans shrink-0">
              G
            </div>
            <span>LOGIN</span>
          </button>
        )}
      </div>
    </header>
  );
}
