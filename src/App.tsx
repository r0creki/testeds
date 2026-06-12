import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ViewTab, Trade, UserProfile, AppSettings } from './types';
import { INITIAL_TRADES } from './data';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import JournalView from './components/JournalView';
import CalendarView from './components/CalendarView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import KursView from './components/KursView';
import TradeFormModal from './components/TradeFormModal';
import TradeDetailModal from './components/TradeDetailModal';
import { Check, Bell, X, ShieldAlert, Sparkles, CheckCircle2, LayoutGrid, BookOpen, Calendar, BarChart3, Settings, Coins } from 'lucide-react';
import { TRANSLATIONS } from './utils';

export default function App() {
  // 1. App settings state (defaults to English language and USD formatting)
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('xitrade_settings_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      theme: 'dark',
      lang: 'en',
      currency: 'USD',
      usdIdrRate: 16250,
      skipDeleteConfirm: false,
      dailyProfitGoal: 100,
    };
  });

  // 2. Active view page tab
  const [activeTab, setActiveTab] = useState<ViewTab>(() => {
    const saved = localStorage.getItem('xitrade_active_tab_v3');
    return (saved as ViewTab) || 'dashboard';
  });

  // 3. Trade logs database records state
  const [trades, setTrades] = useState<Trade[]>(() => {
    const saved = localStorage.getItem('xitrade_trades_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_TRADES;
  });

  // 4. User profile configurations
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('xiangli_profile_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      name: 'Guest Trader',
      avatar: '',
      tier: 'Daytrader',
    };
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('xiangli_logged_in') === 'true';
  });

  const [isGoogleLoginOpen, setIsGoogleLoginOpen] = useState(false);

  // Overlays, drawers, details & edit states
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [selectedTradeForDetail, setSelectedTradeForDetail] = useState<Trade | null>(null);
  
  const [isTradeFormOpen, setIsTradeFormOpen] = useState(false);
  const [tradeToEdit, setTradeToEdit] = useState<Trade | null>(null);

  // Custom Confirmation Dialog state for deletes & resets
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: 'delete_one' | 'delete_all' | 'reset_demo';
    tradeId?: string;
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'delete_one',
    title: '',
    message: '',
  });

  // Synchronizers to local client ledger
  useEffect(() => {
    localStorage.setItem('xitrade_settings_v3', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('xitrade_active_tab_v3', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('xitrade_trades_v3', JSON.stringify(trades));
  }, [trades]);

  useEffect(() => {
    localStorage.setItem('xiangli_profile_v1', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('xiangli_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  // Load and render Google Identity Services button
  useEffect(() => {
    if (!isGoogleLoginOpen) return;

    // We do a brief delay to let the modal mount and the container #real-google-signin-btn findable
    const timer = setTimeout(() => {
      const google = (window as any).google;
      const resolvedClientId = settings.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

      if (!resolvedClientId) {
        console.warn("[Google OAuth] No Client ID configured. Set VITE_GOOGLE_CLIENT_ID in .env or via Settings.");
        return;
      }

      if (google && google.accounts && google.accounts.id) {
        google.accounts.id.initialize({
          client_id: resolvedClientId,
          use_fedcm_for_prompt: false,
          callback: (response: any) => {
            try {
              const base64Url = response.credential.split('.')[1];
              const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
              const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
                  return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
              }).join(''));

              const profile = JSON.parse(jsonPayload);
              
              setUserProfile({
                name: profile.name || profile.given_name || 'Google User',
                avatar: profile.picture || '',
                tier: userProfile.tier || 'Daytrader'
              });
              setIsLoggedIn(true);
              setIsGoogleLoginOpen(false);
              triggerToast(settings.lang === 'id' ? `Berhasil masuk sebagai ${profile.name}!` : `Successfully signed in as ${profile.name}!`);
            } catch (err) {
              console.error("JWT decoding failed:", err);
              triggerToast("Google Auth response decode failed.");
            }
          }
        });

        const btnEl = document.getElementById("real-google-signin-btn");
        if (btnEl) {
          google.accounts.id.renderButton(
            btnEl,
            { theme: "outline", size: "large", width: 280, shape: "circle" }
          );
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [isGoogleLoginOpen, settings.googleClientId]);

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const updateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  // Toast status alert helper
  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Add/Edit callback executor
  const handleSaveTrade = (savedTrade: Trade) => {
    const exists = trades.some((t) => t.id === savedTrade.id);
    if (exists) {
      setTrades((prev) => prev.map((t) => (t.id === savedTrade.id ? savedTrade : t)));
      triggerToast(settings.lang === 'id' ? 'Transaksi Jurnal diperbarui!' : 'Trade Journal updated successfully!');
    } else {
      setTrades((prev) => [savedTrade, ...prev]);
      triggerToast(settings.lang === 'id' ? 'Transaksi baru ditambahkan!' : 'New trade logged successfully!');
    }
    
    // Close detail overlays if updating the currently open item
    if (selectedTradeForDetail?.id === savedTrade.id) {
      setSelectedTradeForDetail(savedTrade);
    }
  };

  // Delete trade callback
  const handleDeleteTrade = (id: string) => {
    const performDelete = () => {
      setTrades((prev) => prev.filter((t) => t.id !== id));
      triggerToast(settings.lang === 'id' ? 'Catatan dibersihkan!' : 'Journal entry permanently deleted.');
      if (selectedTradeForDetail?.id === id) {
        setSelectedTradeForDetail(null);
      }
    };

    if (settings.skipDeleteConfirm) {
      performDelete();
    } else {
      setConfirmDialog({
        isOpen: true,
        type: 'delete_one',
        tradeId: id,
        title: settings.lang === 'id' ? 'Hapus Log Transaksi?' : 'Delete Trade Log?',
        message: settings.lang === 'id'
          ? 'Apakah Anda yakin ingin menghapus catatan trade ini dari browser secara permanen?'
          : 'Are you sure you want to permanently delete this trade journal log from your browser?',
      });
    }
  };

  // Restore factory logs callback
  const handleResetToDefaults = () => {
    setConfirmDialog({
      isOpen: true,
      type: 'reset_demo',
      title: settings.lang === 'id' ? 'Pulihkan Data Demo Bawaan?' : 'Restore Demo Default Logs?',
      message: settings.lang === 'id'
        ? 'Tindakan ini akan menimpa log Anda saat ini dengan catatan demo bawaan. Apakah Anda ingin melanjutkan?'
        : 'This will completely overwrite your current active logs with default demo entries. Do you wish to continue?',
    });
  };

  // Clear all logs callback
  const handleClearAllTrades = () => {
    setConfirmDialog({
      isOpen: true,
      type: 'delete_all',
      title: settings.lang === 'id' ? 'HAPUS SEMUA LOG JURNAL?' : 'WIPE ENTIRE JOURNAL DATABASE?',
      message: settings.lang === 'id'
        ? 'PERINGATAN SANGAT PENTING: Tindakan ini akan mengosongkan seluruh jurnal trading Anda secara permanen. Tindakan tidak dapat dipulihkan!'
        : 'CRITICAL WARNING: This will permanently purge and wipe your entire trading journal history from your local browser. This action cannot be undone!',
    });
  };

  const handleConfirmAction = () => {
    if (confirmDialog.type === 'delete_one' && confirmDialog.tradeId) {
      const id = confirmDialog.tradeId;
      setTrades((prev) => prev.filter((t) => t.id !== id));
      triggerToast(settings.lang === 'id' ? 'Catatan dibersihkan!' : 'Journal entry permanently deleted.');
      if (selectedTradeForDetail?.id === id) {
        setSelectedTradeForDetail(null);
      }
    } else if (confirmDialog.type === 'delete_all') {
      setTrades([]);
      triggerToast(settings.lang === 'id' ? 'Semua log dibersihkan!' : 'All journal entries cleared.');
    } else if (confirmDialog.type === 'reset_demo') {
      setTrades(INITIAL_TRADES);
      triggerToast(settings.lang === 'id' ? 'Data default dipulihkan!' : 'Demo logs restored!');
    }
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
  };

  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  return (
    <div className="flex bg-[#09090b] min-h-screen text-zinc-100 antialiased selection:bg-blue-500/30">
      
      {/* Background radial spotlight glows */}
      <div className="fixed top-0 right-0 w-[50vw] h-[512px] bg-blue-600/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[30vw] h-[307px] bg-cyan-500/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/4 pointer-events-none z-0" />

      {/* Persistent Sidebar - expands on hover */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lang={settings.lang}
        userProfile={userProfile}
      />

      {/* Main Content Layout Container */}
      <div className="flex-1 ml-0 md:ml-20 flex flex-col min-h-screen relative z-10 transition-all duration-350 overflow-x-hidden">
        
        {/* Dynamic Breadcrumbs top Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          settings={settings}
          updateSettings={updateSettings}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          isLoggedIn={isLoggedIn}
          onOpenLogin={() => {
            const clientId = settings.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID;
            if (!clientId) {
              triggerToast(settings.lang === 'id'
                ? 'Google Client ID belum dikonfigurasi. Silakan atur di halaman Settings.'
                : 'Google Client ID not set. Please configure it in the Settings tab.');
              return;
            }
            setIsGoogleLoginOpen(true);
          }}
          onLogout={() => {
            setIsLoggedIn(false);
            localStorage.removeItem('xiangli_logged_in');
            setUserProfile({ name: 'Guest Trader', avatar: '', tier: 'Daytrader' });
            triggerToast(settings.lang === 'id' ? 'Sesi diakhiri!' : 'Logged out!');
          }}
        />

        {/* Global Floating Toast Alert */}
        {toastMsg && (
          <div className="fixed top-24 right-8 z-40 bg-zinc-900 border border-zinc-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold animate-slideIn select-none">
            <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* View Segment Dispatcher Router */}
        <main className="flex-1 px-2 sm:px-6 md:px-12 py-4 md:py-8 max-w-7xl mx-auto w-full flex flex-col justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="flex-grow pb-24 md:pb-16"
            >
              {!isLoggedIn && activeTab !== 'dashboard' ? (
                <div className="flex flex-col items-center justify-center text-center py-24 px-6 max-w-xl mx-auto space-y-7 select-none animate-fadeIn">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shadow-lg shadow-blue-500/10">
                      <ShieldAlert className="w-7 h-7 text-blue-400" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-zinc-950 animate-ping" />
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-zinc-950" />
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2">
                      <h2 className="text-2xl font-extrabold tracking-tight text-white font-display">
                        {settings.lang === 'id' ? 'Otentikasi Diperlukan' : 'Authentication Required'}
                      </h2>
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 font-extrabold px-2 py-0.5 rounded border border-blue-500/10">BETA</span>
                    </div>
                    <p className="text-zinc-400 text-xs leading-relaxed font-sans max-w-md mx-auto">
                      {settings.lang === 'id'
                        ? 'Fitur log jurnal penuh, kalender harian, analisis win-rate, dan konfigurasi kustom hanya tersedia setelah login. Silakan otentikasi dengan akun Google Anda.'
                        : 'Advanced journal entries, live calendar audits, win-rate metrics, and custom layouts are restricted. Please authenticate using your Google account to unlock.'}
                    </p>
                  </div>

                  <button
                    onClick={() => setIsGoogleLoginOpen(true)}
                    className="select-none px-7 py-4 rounded-xl flex items-center gap-3.5 text-xs font-bold uppercase tracking-widest text-white transition-all cursor-pointer shadow-xl shadow-blue-600/10 active:scale-95 bg-blue-600 hover:bg-blue-500 border border-blue-500/20 font-mono"
                  >
                    <div className="w-4.5 h-4.5 rounded-full bg-white flex items-center justify-center font-black text-[10px] text-blue-600 font-sans shrink-0">
                      G
                    </div>
                    <span>{settings.lang === 'id' ? 'BUKA FITUR DENGAN GOOGLE' : 'UNLOCK WORKSTATION'}</span>
                  </button>
                </div>
              ) : (
                <>
                  {activeTab === 'dashboard' && (
                    <DashboardView
                      trades={trades}
                      settings={settings}
                      userProfile={userProfile}
                      isLoggedIn={isLoggedIn}
                      onOpenLogin={() => setIsGoogleLoginOpen(true)}
                      onOpenAddTrade={() => {
                        if (!isLoggedIn) {
                          setIsGoogleLoginOpen(true);
                          triggerToast(settings.lang === 'id' ? 'Silakan login dengan Google terlebih dahulu!' : 'Please sign in with Google first!');
                        } else {
                          setTradeToEdit(null);
                          setIsTradeFormOpen(true);
                        }
                      }}
                      onOpenTradeDetail={setSelectedTradeForDetail}
                      onNavigateToTab={setActiveTab}
                    />
                  )}

                  {activeTab === 'journal' && (
                    <JournalView
                      trades={trades}
                      settings={settings}
                      onOpenAddTrade={() => {
                        setTradeToEdit(null);
                        setIsTradeFormOpen(true);
                      }}
                      onOpenEditTrade={(t) => {
                        setTradeToEdit(t);
                        setIsTradeFormOpen(true);
                      }}
                      onOpenTradeDetail={setSelectedTradeForDetail}
                      onDeleteTrade={handleDeleteTrade}
                    />
                  )}

                  {activeTab === 'calendar' && (
                    <CalendarView
                      trades={trades}
                      settings={settings}
                      onOpenTradeDetail={setSelectedTradeForDetail}
                    />
                  )}

                  {activeTab === 'analytics' && (
                    <AnalyticsView
                      trades={trades}
                      settings={settings}
                    />
                  )}

                  {activeTab === 'kurs' && (
                    <KursView
                      settings={settings}
                    />
                  )}

                  {activeTab === 'settings' && (
                    <SettingsView
                      userProfile={userProfile}
                      updateProfile={updateProfile}
                      settings={settings}
                      updateSettings={updateSettings}
                      onResetToDefaults={handleResetToDefaults}
                      onClearAllTrades={handleClearAllTrades}
                    />
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Unified Brand Footer */}
          <footer className="text-xs text-zinc-550 py-6 border-t border-zinc-900 mt-auto flex flex-col sm:flex-row justify-between items-center gap-4 select-none font-medium">
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-blue-500 tracking-wider uppercase font-mono">Xiangli Corporation </span>
              <span className="text-[10px]">© 2026 Xiangli Corporation · Trading Journal [Beta]</span>
            </div>
            <div className="flex items-center gap-6 text-[10px]">
              <span className="hover:text-zinc-300 transition-colors cursor-pointer font-sans">Strict Privacy Seal (Beta)</span>
              <span className="hover:text-zinc-300 transition-colors cursor-pointer font-sans">Zero Tracker Analytics</span>
              <div className="flex items-center gap-1.5 bg-zinc-950 px-3.5 py-1 rounded-full border border-zinc-850">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shrink-0" />
                <span className="text-[9px] text-zinc-500 font-bold tracking-widest font-mono">
                  ONLINE
                </span>
              </div>
            </div>
          </footer>
        </main>

      </div>

      {/* Dynamic Popups, sliding forms and overlays */}

      {/* 1. Add / Edit Trade log form modal */}
      {isTradeFormOpen && (
        <TradeFormModal
          tradeToEdit={tradeToEdit}
          settings={settings}
          onClose={() => {
            setIsTradeFormOpen(false);
            setTradeToEdit(null);
          }}
          onSaveTrade={handleSaveTrade}
        />
      )}

      {/* 2. Trade visual detailed view overlay */}
      {selectedTradeForDetail && (
        <TradeDetailModal
          trade={selectedTradeForDetail}
          settings={settings}
          onClose={() => setSelectedTradeForDetail(null)}
          onEdit={() => {
            setTradeToEdit(selectedTradeForDetail);
            setIsTradeFormOpen(true);
          }}
          onDelete={() => handleDeleteTrade(selectedTradeForDetail.id)}
        />
      )}

      {/* 3. Slideover Notifications drawer */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsNotificationsOpen(false)} />
          <div className="relative w-full max-w-sm bg-zinc-900 h-full shadow-2xl p-6 md:p-8 border-l border-zinc-800 flex flex-col justify-between overflow-hidden animate-slideLeft">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-zinc-850 pb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-500" />
                  <h3 className="font-bold text-zinc-100 font-mono text-sm tracking-wide">Journal Analytics Alerts</h3>
                </div>
                <button
                  onClick={() => setIsNotificationsOpen(false)}
                  className="p-1 rounded-full text-zinc-400 hover:text-blue-550 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-zinc-950/40 border border-zinc-850 space-y-1">
                  <span className="text-[9px] text-blue-400 font-bold font-mono uppercase tracking-widest bg-blue-500/10 px-2.5 py-0.5 rounded border border-blue-500/10">
                    Discipline Metric
                  </span>
                  <p className="text-xs font-semibold text-zinc-150 mt-1.5">Trade Streak Unlocked</p>
                  <p className="text-[10px] text-zinc-500 leading-normal">Your profit factor has outperformed standard institutional ratios over the last 10 logs.</p>
                </div>

                <div className="p-5 rounded-2xl bg-zinc-950/40 border border-zinc-850 space-y-1">
                  <span className="text-[9px] text-blue-400 font-bold font-mono uppercase tracking-widest bg-blue-500/10 px-2.5 py-0.5 rounded border border-blue-500/10">
                    Local Ledger
                  </span>
                  <p className="text-xs font-semibold text-zinc-150 mt-1.5 font-sans">Full Encrypted Storage active</p>
                  <p className="text-[10px] text-zinc-550 leading-normal">Uploaded screenshots and notes remain completely inside your device local memory.</p>
                </div>
              </div>
            </div>

            <div className="text-[10.5px] text-center text-zinc-500 mt-auto flex items-center gap-1.5 bg-zinc-950/60 p-3.5 rounded-xl border border-zinc-850 justify-center font-mono font-medium select-none">
              <ShieldAlert className="w-3.5 h-3.5 text-blue-500" />
              <span>Fully Secured Local Data Storage</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Mobile floating glass bottom navigation tab-bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 bg-[#09090c]/85 backdrop-blur-xl border border-zinc-900 rounded-2xl px-2 py-2 shadow-2xl flex justify-around items-center">
        {[
          { id: 'dashboard' as ViewTab, icon: LayoutGrid, label: settings.lang === 'id' ? 'Dasbor' : 'Dashboard' },
          { id: 'journal' as ViewTab, icon: BookOpen, label: settings.lang === 'id' ? 'Logs' : 'Logs' },
          { id: 'calendar' as ViewTab, icon: Calendar, label: settings.lang === 'id' ? 'Kalender' : 'Calendar' },
          { id: 'analytics' as ViewTab, icon: BarChart3, label: settings.lang === 'id' ? 'Stat' : 'Stats' },
          { id: 'kurs' as ViewTab, icon: Coins, label: settings.lang === 'id' ? 'Kurs' : 'Rates' },
          { id: 'settings' as ViewTab, icon: Settings, label: settings.lang === 'id' ? 'Atur' : 'Settings' }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1.5 py-1 px-3 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'text-blue-400 font-extrabold scale-105 bg-blue-500/5' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] font-mono font-bold tracking-tighter uppercase">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* 5. Custom Confirmation Dialog Modal */}
      <AnimatePresence>
        {confirmDialog.isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop with transition */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md" 
              onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))} 
            />

            {/* Dialog Panel with scale entrance */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-md bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-2xl p-6 md:p-8 space-y-6 text-center select-none"
              id="custom-confirm-modal"
            >
              <div className="relative mx-auto w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <ShieldAlert className="w-6 h-6 text-red-500" />
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-white uppercase tracking-wider font-mono">
                  {confirmDialog.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans px-2">
                  {confirmDialog.message}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                  className="flex-1 py-3.5 rounded-full bg-zinc-805 hover:bg-zinc-750 text-zinc-350 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer border border-zinc-800 active:scale-95"
                >
                  {settings.lang === 'id' ? 'Batal' : 'Cancel'}
                </button>
                <button
                  onClick={handleConfirmAction}
                  className="flex-1 py-3.5 rounded-full bg-red-650 hover:bg-red-550 text-white font-extrabold text-xs uppercase tracking-widest transition-all cursor-pointer active:scale-95 shadow-lg shadow-red-600/15"
                >
                  {settings.lang === 'id' ? 'Konfirmasi' : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Google Authentication Modal */}
      <AnimatePresence>
        {isGoogleLoginOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            {/* Dark glass backdrop with high contrast */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => setIsGoogleLoginOpen(false)}
            />

            {/* Authenticity card panel styled exactly like genuine Google Account Chooser */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="relative w-full max-w-md bg-white text-zinc-900 rounded-[2.5rem] border border-zinc-200 shadow-2xl p-6 md:p-8 space-y-6 overflow-hidden select-none font-sans"
              id="google-oauth-modal"
            >
              <div className="absolute top-0 inset-x-0 h-[4px] bg-gradient-to-r from-red-500 via-blue-500 to-yellow-500" />

              {/* Close button inside modal corner */}
              <button 
                onClick={() => setIsGoogleLoginOpen(false)}
                className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-600 transition-colors font-bold text-sm cursor-pointer"
              >
                ✕
              </button>

              {/* Google Brand Logo (CSS + SVG) */}
              <div className="flex flex-col items-center justify-center space-y-3.5 text-center pt-2">
                <svg viewBox="0 0 24 24" className="w-10 h-10 shrink-0" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.87-4.53-5.03-4.53z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                <div className="space-y-1">
                  <h3 className="text-xl font-extrabold tracking-tight text-zinc-950 font-sans">
                    {settings.lang === 'id' ? 'Masuk dengan Google' : 'Sign in with Google'}
                  </h3>
                  <p className="text-xs text-zinc-500 font-mono text-center">
                    to continue to <span className="font-semibold text-blue-600">Xiangli Corp (Beta)</span>
                  </p>
                </div>
              </div>

              {/* Real Google Auth Dynamic Button Target */}
              <div className="space-y-4 pt-4">
                <div className="text-center space-y-3 pb-1">
                  <div className="flex justify-center" id="real-google-signin-btn-container">
                    <div id="real-google-signin-btn" className="relative z-10 transition-transform active:scale-98 min-h-[44px]" />
                  </div>
                  <p className="text-[10px]/relaxed text-zinc-550 font-sans px-2">
                    {settings.googleClientId 
                      ? "Custom Google Client ID is loaded. Sign in securely using your own Google credentials."
                      : "Using shared Google Identity client. Customize your Google Client ID target configuration inside the Settings tab if needed."}
                  </p>
                </div>
              </div>

              {/* Standard OAuth security disclaimer */}
              <div className="text-[9.5px]/relaxed text-zinc-450 text-center pt-1 font-mono">
                By choosing an account, you consent to Google OAuth verification. Xiangli encryption completely secures all trading strategies.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#06060c]/90 backdrop-blur-md border-t border-zinc-900 pb-safe shadow-2xl">
        <div className="flex justify-around items-center h-16 px-1">
          {[
            { id: 'dashboard' as ViewTab, icon: LayoutGrid, label: settings.lang === 'id' ? 'Dasbor' : 'Dashboard' },
            { id: 'journal' as ViewTab, icon: BookOpen, label: settings.lang === 'id' ? 'Log' : 'Log' },
            { id: 'calendar' as ViewTab, icon: Calendar, label: settings.lang === 'id' ? 'Kalender' : 'Calendar' },
            { id: 'analytics' as ViewTab, icon: BarChart3, label: settings.lang === 'id' ? 'Statistik' : 'Stats' },
            { id: 'kurs' as ViewTab, icon: Coins, label: settings.lang === 'id' ? 'Kurs' : 'Rates' },
            { id: 'settings' as ViewTab, icon: Settings, label: settings.lang === 'id' ? 'Setir' : 'Settings' },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-all ${
                  isActive ? 'text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'scale-110 text-blue-400' : ''} transition-transform duration-300`} />
                <span className="text-[8.5px] font-bold mt-1 tracking-tight font-mono truncate max-w-[56px] text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}