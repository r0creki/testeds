import React, { useState } from 'react';
import { AppSettings, UserProfile } from '../types';
import { TRANSLATIONS } from '../utils';
import { User, ShieldAlert, Check, RefreshCw, Landmark, Eye, ToggleLeft, ToggleRight, Trash2, Target, ChevronDown } from 'lucide-react';

interface SettingsViewProps {
  userProfile: UserProfile;
  updateProfile: (profile: UserProfile) => void;
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  onResetToDefaults: () => void;
  onClearAllTrades: () => void;
}

export default function SettingsView({
  userProfile,
  updateProfile,
  settings,
  updateSettings,
  onResetToDefaults,
  onClearAllTrades,
}: SettingsViewProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  // Temp state for profile form
  const [profileName, setProfileName] = useState(userProfile.name);
  const [profileTier, setProfileTier] = useState(userProfile.tier);
  const [rateInput, setRateInput] = useState(settings.usdIdrRate.toString());
  const [goalInput, setGoalInput] = useState((settings.dailyProfitGoal ?? 100).toString());
  const [clientIdInput, setClientIdInput] = useState(settings.googleClientId || '');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState<string>(userProfile.avatar);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    processFile(file);
  };

  const processFile = (file: File) => {
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    const validExtensions = ['.png', '.jpg', '.jpeg'];
    const validMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    const isValidExt = validExtensions.some(ext => extension === ext);
    const isValidMime = validMimeTypes.includes(file.type);

    if (!isValidExt || !isValidMime) {
      setAvatarError(
        settings.lang === 'id'
          ? 'Hanya menerima file gambar berformat JPG atau PNG (.jpg, .jpeg, .png)!'
          : 'Only JPG and PNG image formats are allowed (.jpg, .jpeg, .png)!'
      );
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError(
        settings.lang === 'id'
          ? 'Ukuran file gambar maksimal adalah 2MB!'
          : 'Maximum image file size is 2MB!'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.onerror = () => {
      setAvatarError(
        settings.lang === 'id'
          ? 'Gagal membaca berkas gambar!'
          : 'Failed to read image file!'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleResetAvatar = () => {
    setAvatarPreview('');
    setAvatarError(null);
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update profile
    updateProfile({
      ...userProfile,
      name: profileName,
      tier: profileTier,
      avatar: avatarPreview,
    });

    // Update settings
    const parsedRate = parseFloat(rateInput);
    const parsedGoal = parseFloat(goalInput);
    updateSettings({
      usdIdrRate: isNaN(parsedRate) || parsedRate <= 0 ? 16250 : parsedRate,
      dailyProfitGoal: isNaN(parsedGoal) || parsedGoal <= 0 ? 100 : parsedGoal,
      googleClientId: clientIdInput.trim() || undefined,
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-12 animate-fadeIn" id="settings-view">
      {/* View Header */}
      <section className="space-y-2">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white font-display">
          {t('settings')}
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
          {t('settingsSub')}
        </p>
      </section>

      {/* Save Toast notification */}
      {saveSuccess && (
        <div className="bg-blue-600/15 text-blue-400 px-5 py-4 rounded-2xl border border-blue-500/25 flex items-center gap-3 text-xs font-semibold animate-pulse shadow-md font-sans">
          <Check className="w-5 h-5 shrink-0 text-blue-500" />
          <span>Settings, rate parameters and premium details synchronized successfully!</span>
        </div>
      )}

      {/* Main Grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Settings form */}
        <div className="bg-[#0a0a0c] p-6 md:p-8 rounded-[2rem] border border-zinc-900 shadow-xl flex flex-col justify-between">
          <form onSubmit={handleSaveAll} className="space-y-6">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-800 pb-3 font-display">
              <User className="w-4 h-4 text-blue-500" />
              {t('profileSettings')}
            </h3>

            {/* Avatar Drag-and-Drop and Selection */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`flex flex-col sm:flex-row items-center gap-5 p-5 rounded-2xl border transition-all duration-300 ${
                dragActive 
                  ? 'bg-blue-600/10 border-blue-500 border-dashed scale-[1.01]' 
                  : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-800'
              }`}
            >
              <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-zinc-800 bg-zinc-950 shrink-0 shadow-lg group flex items-center justify-center">
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt={profileName}
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="text-zinc-300 font-extrabold text-lg select-none font-mono">
                    {profileName ? profileName.charAt(0).toUpperCase() : 'T'}
                  </span>
                )}
              </div>
              <div className="flex-1 space-y-1.5 text-center sm:text-left">
                <p className="text-xs font-bold text-zinc-300">
                  {settings.lang === 'id' ? 'Foto Profil Kustom' : 'Custom Profile Picture'}
                </p>
                <p className="text-[10px] text-zinc-500 leading-normal">
                  {settings.lang === 'id' 
                    ? 'Seret gambar ke sini atau klik tombol di bawah. Hanya file .jpg, .jpeg, atau .png yang diizinkan (maks 2MB).' 
                    : 'Drag & drop your picture or click below. Only JPG and PNG file types allowed (max 2MB).'}
                </p>
                <div className="flex flex-wrap gap-2.5 items-center justify-center sm:justify-start pt-1">
                  <label className="px-3.5 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-[10px] font-extrabold uppercase tracking-wider text-blue-400 rounded-lg cursor-pointer border border-blue-500/10 hover:border-blue-500/20 transition-all select-none active:scale-95">
                    {settings.lang === 'id' ? 'Pilih Gambar' : 'Choose File'}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                  </label>
                  {avatarPreview !== '' && (
                    <button
                      type="button"
                      onClick={handleResetAvatar}
                      className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 hover:text-red-400 px-2 py-1 transition-colors select-none cursor-pointer"
                    >
                      {settings.lang === 'id' ? 'Reset Avatar' : 'Reset Default'}
                    </button>
                  )}
                </div>
                {avatarError && (
                  <div className="text-[10px] text-red-500 font-extrabold mt-1.5 flex items-center gap-1 justify-center sm:justify-start bg-red-500/10 border border-red-500/10 p-2 rounded-lg">
                    <span>⚠️ {avatarError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Display Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono">
                {settings.lang === 'id' ? 'Nama Tampilan' : 'Display Name'}
              </label>
              <input
                type="text"
                className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium outline-none"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
              />
            </div>

            {/* Custom Styled Dropdown for Trade Style */}
            <div className="space-y-1.5 relative">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono">
                {t('accountLevel')}
              </label>
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full flex items-center justify-between bg-zinc-950 text-white border border-zinc-800 rounded-xl px-4 py-3.5 text-sm font-semibold outline-none transition-all focus:border-blue-500/80 focus:ring-1 focus:ring-blue-500/25 cursor-pointer text-left shadow-lg"
                >
                  <span>{profileTier || 'Daytrader'}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-500 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsDropdownOpen(false)} />
                    <div className="absolute top-[110%] left-0 right-0 z-40 bg-[#0e0e12] border border-zinc-800 rounded-2xl p-2 shadow-2xl space-y-1 animate-slideIn">
                      {[
                        { 
                          value: 'Swing Trader', 
                          label: 'Swing Trader', 
                          desc: settings.lang === 'id' ? 'Menahan posisi berhari-hari / berminggu-minggu' : 'Holds trades for days or weeks to capture multi-day swings' 
                        },
                        { 
                          value: 'Daytrader', 
                          label: 'Daytrader', 
                          desc: settings.lang === 'id' ? 'Transaksi intraday, tutup sebelum sesi berakhir' : 'Executes intraday, closing all positions before session close' 
                        },
                        { 
                          value: 'Scalper', 
                          label: 'Scalper', 
                          desc: settings.lang === 'id' ? 'Kecepatan tinggi, menit bahkan detik' : 'High frequency, very short duration price ticks' 
                        }
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setProfileTier(opt.value);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left p-3 rounded-xl flex items-start justify-between transition-all cursor-pointer ${
                            profileTier === opt.value
                              ? 'bg-blue-600/10 text-blue-400 border border-blue-500/15'
                              : 'hover:bg-zinc-900 border border-transparent text-zinc-300'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold">{opt.label}</p>
                            <p className="text-[10px] text-zinc-500 leading-tight">{opt.desc}</p>
                          </div>
                          {profileTier === opt.value && (
                            <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                          )}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Manual conversion Rate adjustment */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-blue-500" />
                {t('usdRateLabel')}
              </label>
              <div className="flex gap-2 items-center">
                <span className="text-sm text-zinc-400 font-bold font-mono">1 USD =</span>
                <input
                  type="number"
                  step="any"
                  className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-blue-500 transition-all font-mono outline-none"
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  placeholder="16250"
                />
                <span className="text-xs text-zinc-500 font-bold">IDR</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed font-sans mt-1">
                {t('usdRateSub')}
              </p>
            </div>

            {/* Daily Profit Target */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-500" />
                {t('dailyProfitGoal')}
              </label>
              <div className="flex gap-2 items-center">
                <span className="text-sm text-zinc-400 font-bold font-mono">$</span>
                <input
                  type="number"
                  step="any"
                  className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-blue-500 transition-all font-mono outline-none"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="100"
                />
                <span className="text-xs text-zinc-500 font-bold">USD</span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed font-sans mt-1">
                {t('dailyProfitGoalSub')}
                {settings.currency === 'IDR' && !isNaN(parseFloat(goalInput)) && (
                  <span className="block text-green-400 font-mono font-bold mt-0.5">
                    ≈ Rp {(parseFloat(goalInput) * settings.usdIdrRate).toLocaleString('id-ID')}
                  </span>
                )}
              </p>
            </div>

            {/* Custom Google Client ID (OAuth) */}
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${(clientIdInput || import.meta.env.VITE_GOOGLE_CLIENT_ID) ? 'bg-green-500' : 'bg-zinc-600'}`} />
                Google Client ID (OAuth)
                {import.meta.env.VITE_GOOGLE_CLIENT_ID && !clientIdInput && (
                  <span className="ml-auto text-[9px] font-bold bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full font-mono tracking-widest">
                    ✓ ENV AKTIF
                  </span>
                )}
                {clientIdInput && (
                  <span className="ml-auto text-[9px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-mono tracking-widest">
                    ✓ MANUAL SET
                  </span>
                )}
              </label>
              <input
                type="text"
                className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-blue-500 transition-all font-mono outline-none placeholder:text-zinc-700"
                value={clientIdInput}
                onChange={(e) => setClientIdInput(e.target.value)}
                placeholder={
                  import.meta.env.VITE_GOOGLE_CLIENT_ID
                    ? `${import.meta.env.VITE_GOOGLE_CLIENT_ID.slice(0, 28)}… (from .env)`
                    : "xxxxx.apps.googleusercontent.com"
                }
              />
              <p className="text-[10px] text-zinc-500 leading-relaxed font-sans">
                {import.meta.env.VITE_GOOGLE_CLIENT_ID && !clientIdInput
                  ? (settings.lang === 'id'
                    ? 'Client ID sudah terbaca dari variabel environment (.env). Kolom ini opsional — isi hanya jika ingin override.'
                    : 'Client ID loaded from .env file. This field is optional — fill only to override.')
                  : (settings.lang === 'id'
                    ? 'Masukkan Google OAuth 2.0 Client ID. Buat di Google Cloud Console → APIs & Services → Credentials.'
                    : 'Enter your Google OAuth 2.0 Client ID. Create one at Google Cloud Console → APIs & Services → Credentials.')
                }
              </p>
              {!clientIdInput && !import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                <div className="flex items-start gap-2 bg-amber-500/5 border border-amber-500/15 rounded-xl p-3 mt-1">
                  <span className="text-amber-400 text-xs shrink-0">⚠</span>
                  <p className="text-[10px] text-amber-400/80 leading-relaxed font-sans">
                    {settings.lang === 'id'
                      ? 'Google Login tidak akan berfungsi tanpa Client ID. Tambahkan VITE_GOOGLE_CLIENT_ID ke file .env atau isi kolom di atas.'
                      : 'Google Login will not work without a Client ID. Add VITE_GOOGLE_CLIENT_ID to your .env or fill the field above.'}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-full bg-blue-600 text-white font-bold text-xs uppercase tracking-widest hover:bg-blue-500 transition-all cursor-pointer shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 active:scale-95"
            >
              {t('verifySave')}
            </button>
          </form>
        </div>

        {/* Currency displays, Languages, Confirmation warning flags */}
        <div className="space-y-6">
          {/* Main settings options card */}
          <div className="bg-[#0a0a0c] p-6 md:p-8 rounded-[2rem] border border-zinc-900 shadow-xl space-y-6">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-zinc-900 pb-3 font-display">
              <RefreshCw className="w-4 h-4 text-blue-500 animate-spin-slow" />
              {t('ledgerManagement')}
            </h3>

            {/* Language switch */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/20 border border-zinc-900/60">
              <div>
                <p className="text-xs font-bold text-white tracking-wide uppercase font-mono">{t('interfaceLang')}</p>
                <p className="text-[10px] text-zinc-400 mt-1">{t('interfaceLangSub')}</p>
              </div>
              <div className="flex gap-1 bg-zinc-905 p-1 rounded-xl border border-zinc-900">
                <button
                  onClick={() => updateSettings({ lang: 'en' })}
                  className={`px-3 py-1.5 text-xs font-bold font-mono rounded-lg transition-all ${
                    settings.lang === 'en' ? 'bg-blue-600 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => updateSettings({ lang: 'id' })}
                  className={`px-3 py-1.5 text-xs font-bold font-mono rounded-lg transition-all ${
                    settings.lang === 'id' ? 'bg-blue-600 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  ID
                </button>
              </div>
            </div>

            {/* Currency toggle */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/20 border border-zinc-900/60">
              <div>
                <p className="text-xs font-bold text-white tracking-wide uppercase font-mono">{t('displayCurrency')}</p>
                <p className="text-[10px] text-zinc-400 mt-1">{t('displayCurrencySub')}</p>
              </div>
              <div className="flex gap-1 bg-zinc-905 p-1 rounded-xl border border-zinc-900">
                <button
                  onClick={() => updateSettings({ currency: 'USD' })}
                  className={`px-3 py-1.5 text-xs font-bold font-mono rounded-lg transition-all ${
                    settings.currency === 'USD' ? 'bg-blue-600 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  USD ($)
                </button>
                <button
                  onClick={() => updateSettings({ currency: 'IDR' })}
                  className={`px-3 py-1.5 text-xs font-bold font-mono rounded-lg transition-all ${
                    settings.currency === 'IDR' ? 'bg-blue-600 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  IDR (Rp)
                </button>
              </div>
            </div>

            {/* Skip Confirmation warnings */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950/20 border border-zinc-900/60">
              <div>
                <p className="text-xs font-bold text-white tracking-wide uppercase font-mono">
                  {settings.lang === 'id' ? 'Konfirmasi Hapus' : 'Delete Confirmation'}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1">
                  {settings.lang === 'id' ? 'Tampilkan pop-up peringatan sebelum menghapus trade' : 'Show safety window before clearing individual logs'}
                </p>
              </div>
              <button
                onClick={() => updateSettings({ skipDeleteConfirm: !settings.skipDeleteConfirm })}
                className="text-zinc-300 hover:text-blue-500 transition-colors cursor-pointer"
              >
                {settings.skipDeleteConfirm ? (
                  <ToggleRight className="w-10 h-10 text-red-500" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-zinc-500" />
                )}
              </button>
            </div>
          </div>

          {/* Destructive state manipulation */}
          <div className="bg-[#0a0a0c] p-6 md:p-8 rounded-[2rem] border border-zinc-900 shadow-xl space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
              {settings.lang === 'id' ? 'Tindakan Berbahaya' : 'Danger Zone Operations'}
            </h4>
            <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">
              Restore default TradeZella demo logs to populate charts, or permanently wipe the database completely from your local device.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={onResetToDefaults}
                className="flex-1 py-3 px-4 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer select-none active:scale-95 text-center"
              >
                {t('restoreDefaults')}
              </button>
              <button
                onClick={onClearAllTrades}
                className="flex-1 py-3 px-4 rounded-full bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 hover:border-red-500/40 text-red-400 text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer select-none active:scale-95 text-center"
              >
                {settings.lang === 'id' ? 'Kosongkan Semua Log' : 'Clear All Trade Logs'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Zero Knowledge session block */}
      <section className="bg-zinc-950/20 rounded-[2rem] p-6 md:p-8 border border-zinc-900 flex items-start gap-4">
        <ShieldAlert className="text-blue-500 w-6 h-6 shrink-0 mt-0.5 animate-pulse" />
        <div>
          <h4 className="text-sm font-bold text-white font-display">{t('sandboxShield')}</h4>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed font-sans">
            {t('sandboxSub')}
          </p>
        </div>
      </section>
    </div>
  );
}