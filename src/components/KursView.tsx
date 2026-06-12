import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AppSettings } from '../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Coins, ShieldCheck, RefreshCw, TrendingUp, TrendingDown, Clock, HelpCircle, Activity } from 'lucide-react';

interface KursViewProps {
  settings: AppSettings;
}

interface CurrencyRate {
  currency: string;
  rate: number;
  change: number;
  changePercentage: number;
  history: Array<{ day: string; rate: number }>;
}

interface ApiResponse {
  source: string;
  data: {
    timestamp: string;
    base: string;
    rates: CurrencyRate[];
  };
}

const KURS_TRANSLATIONS = {
  en: {
    title: "Live Exchange Rates",
    sub: "Real-time global currency monitoring against Indonesian Rupiah (IDR) powered by docs.api.co.id proxy engine.",
    selectedTrend: "Price Trend Line (Last 5 Days)",
    currency: "Currency",
    rate: "Current Rate",
    change: "Change (24h)",
    apiStatus: "Secured Connection Seal",
    connectedMsg: "Authenticated & secure endpoint connected using custom credential ledger.",
    noData: "Failed to establish currency session. Try again later.",
    selectCard: "Select any currency card above to map its 5-day historic transaction curve.",
    historyTitle: "Historical Price Timeline",
    source: "Data Lineage",
    apiPlaceholder: "Enterprise Credential Active",
    lastUpdated: "Session Timestamp",
    refreshCooldown: "Refresh Cooldown",
    cooldownActive: "Sync Cooldown",
    cooldownDesc: "Manual synchronization is limited to once every 12 hours to conserve network bandwidth. Next scan available in: ",
    hours: "h",
    minutes: "m",
    seconds: "s",
  },
  id: {
    title: "Kurs Rupiah",
    sub: "Pemantauan mata uang global secara real-time terhadap Rupiah (IDR) yang ditenagai oleh mesin proksi docs.api.co.id.",
    selectedTrend: "Garis Tren Harga (5 Hari Terakhir)",
    currency: "Mata Uang",
    rate: "Kurs Sekarang",
    change: "Perubahan (24j)",
    apiStatus: "Koneksi API Aman",
    connectedMsg: "Endpoint aman terhubung menggunakan kredensial kustom pengguna.",
    noData: "Gagal memuat sesi mata uang secara real-time. Coba sesaat lagi.",
    selectCard: "Pilih salah satu kartu mata uang di atas untuk memetakan grafik tren historis 5 hari.",
    historyTitle: "Garis Waktu Harga Historis",
    source: "Silsilah Data",
    apiPlaceholder: "Kredensial Perusahaan Aktif",
    lastUpdated: "Durasi Sesi",
    refreshCooldown: "Penyegaran Cooldown",
    cooldownActive: "Selang Waktu",
    cooldownDesc: "Sinkronisasi manual dibatasi sekali setiap 12 jam untuk menghemat lebar pita jaringan. Sesi pemindaian berikutnya: ",
    hours: "j",
    minutes: "menit",
    seconds: "detik",
  }
};

interface CooldownHeaderProps {
  t: any;
  isLoading: boolean;
  lastRefresh: number;
  onRefreshTrigger: () => void;
}

function CooldownHeader({ t, isLoading, lastRefresh, onRefreshTrigger }: CooldownHeaderProps) {
  const COOLDOWN_DURATION = 12 * 60 * 60 * 1000; // 12 hours
  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    if (lastRefresh === 0) {
      setTimeRemaining(0);
      return;
    }

    const updateRemaining = () => {
      const elapsed = Date.now() - lastRefresh;
      const remaining = COOLDOWN_DURATION - elapsed;
      if (remaining <= 0) {
        setTimeRemaining(0);
      } else {
        setTimeRemaining(remaining);
      }
    };

    updateRemaining();
    const intervalId = setInterval(updateRemaining, 1000);
    return () => clearInterval(intervalId);
  }, [lastRefresh]);

  const formatCooldownTime = (ms: number) => {
    if (ms <= 0) return '';
    const totalSecs = Math.floor(ms / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;

    const hStr = hours > 0 ? `${hours}${t.hours} ` : '';
    const mStr = minutes > 0 ? `${minutes}${t.minutes} ` : '';
    const sStr = `${seconds}${t.seconds}`;
    return `${hStr}${mStr}${sStr}`;
  };

  const handleRefreshClick = () => {
    if (timeRemaining > 0) return;
    onRefreshTrigger();
  };

  return (
    <>
      {/* Header and Sync Actions */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white font-display flex items-center gap-3">
            <Coins className="w-8 h-8 text-blue-500 animate-spin-slow" />
            {t.title}
          </h1>
          <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
            {t.sub}
          </p>
        </div>

        <button
          onClick={handleRefreshClick}
          disabled={isLoading || timeRemaining > 0}
          className={`btn font-bold text-xs uppercase tracking-wider px-4.5 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-md shrink-0 border ${
            timeRemaining > 0
              ? 'bg-zinc-950 border-zinc-900 text-zinc-500 cursor-not-allowed'
              : 'text-zinc-350 hover:text-white bg-zinc-950 border-zinc-850 hover:border-zinc-800 cursor-pointer active:scale-95'
          }`}
        >
          {isLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin text-blue-400" />
          ) : timeRemaining > 0 ? (
            <Clock className="w-4 h-4 text-amber-500/80 animate-pulse" />
          ) : (
            <RefreshCw className="w-4 h-4 text-zinc-400" />
          )}
          <span>
            {isLoading ? 'SYNC...' : timeRemaining > 0 ? formatCooldownTime(timeRemaining) : 'REFRESH'}
          </span>
        </button>
      </section>

      {timeRemaining > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 flex items-center gap-3 animate-fadeIn">
          <Clock className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="text-xs text-zinc-400 leading-normal font-medium">
            <span className="text-amber-400 font-bold uppercase tracking-wider text-[9px] bg-amber-500/10 px-1.5 py-0.5 rounded mr-1.5">
              {t.cooldownActive}
            </span>
            {t.cooldownDesc} <span className="font-mono text-zinc-200 font-extrabold">{formatCooldownTime(timeRemaining)}</span>
          </p>
        </div>
      )}
    </>
  );
}

export default function KursView({ settings }: KursViewProps) {
  const lang = settings.lang === 'id' ? 'id' : 'en';
  const t = KURS_TRANSLATIONS[lang];

  const [rates, setRates] = useState<CurrencyRate[]>([]);
  const [timestamp, setTimestamp] = useState<string>('');
  const [dataSource, setDataSource] = useState<string>('');
  const [selectedCurrency, setSelectedCurrency] = useState<CurrencyRate | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  const [lastRefresh, setLastRefresh] = useState<number>(() => {
    const saved = localStorage.getItem('last_rates_refresh_time');
    return saved ? parseInt(saved, 10) : 0;
  });

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMsg(null);

    fetch('/api/kurs')
      .then(res => {
        if (!res.ok) throw new Error('Network error fetching rates');
        return res.json();
      })
      .then((resData: ApiResponse) => {
        if (!active) return;
        setRates(resData.data.rates);
        setTimestamp(resData.data.timestamp);
        setDataSource(resData.source);
        
        // Default to select USD first
        const usdRate = resData.data.rates.find(r => r.currency === 'USD') || resData.data.rates[0];
        setSelectedCurrency(usdRate || null);
        setIsLoading(false);

        // Record successful manual refresh cooldown
        if (retryCount > 0) {
          const now = Date.now();
          localStorage.setItem('last_rates_refresh_time', now.toString());
          setLastRefresh(now);
        }
      })
      .catch(err => {
        if (!active) return;
        console.error(err);
        setErrorMsg(t.noData);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount, t.noData]);

  const handleRefreshTrigger = () => {
    setRetryCount(prev => prev + 1);
  };

  const formatIDRCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  // Mask user's API Key elegant presentation
  const rawApiKey = "dm94gMxduhCpavGPswDA0lqJpo27TYgkoBgnAOjQnbY5lurf5Z";
  const maskedKey = `${rawApiKey.slice(0, 5)}••••••••••••••••••••••••••••${rawApiKey.slice(-5)}`;

  return (
    <div className="space-y-8 animate-fadeIn" id="kurs-view-panel">
      <CooldownHeader
        t={t}
        isLoading={isLoading}
        lastRefresh={lastRefresh}
        onRefreshTrigger={handleRefreshTrigger}
      />

      {/* API Connection Indicator Card */}
      <div className="bg-[#0a0a0c]/80 border border-zinc-900 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5.5 h-5.5 text-blue-400" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
              {t.apiStatus}
            </span>
            <p className="text-xs text-zinc-300 font-semibold">{t.connectedMsg}</p>
            <p className="text-[9.5px] text-zinc-500 font-mono mt-0.5">{maskedKey}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 items-center">
          <span className="text-[9.5px] font-bold font-mono text-zinc-400 bg-zinc-950/80 px-3 py-1.5 rounded-lg border border-zinc-900">
            {t.source}: <span className="text-blue-500">{dataSource || "Fallback Sync"}</span>
          </span>
          {timestamp && (
            <span className="text-[9.5px] font-bold font-mono text-zinc-500 bg-zinc-950/80 px-3 py-1.5 rounded-lg border border-zinc-900 flex items-center gap-1">
              <Clock className="w-3 h-3 text-zinc-500" />
              <span>{new Date(timestamp).toLocaleTimeString()}</span>
            </span>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="h-96 flex flex-col items-center justify-center space-y-4">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest font-mono">Building Live Rate Matrix...</p>
        </div>
      ) : errorMsg ? (
        <div className="bg-red-500/10 border border-red-500/25 p-8 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
          <p className="text-sm font-semibold text-red-400">{errorMsg}</p>
          <button onClick={handleRefreshTrigger} className="btn btn-primary px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider">
            Retry Connection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Currency List Cards (Left Column, col-span-2 on large screen) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rates.map((item) => {
                const isSelected = selectedCurrency?.currency === item.currency;
                const isUp = item.changePercentage >= 0;

                return (
                  <div
                    key={item.currency}
                    onClick={() => setSelectedCurrency(item)}
                    className={`p-5 rounded-[1.8rem] border transition-all duration-300 cursor-pointer flex flex-col justify-between h-40 group select-none ${
                      isSelected
                        ? 'bg-[#0f0f15] border-blue-500/40 shadow-xl'
                        : 'bg-[#0a0a0c] border-zinc-900 hover:border-zinc-850 hover:bg-zinc-950/30'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold tracking-tight text-xs border ${
                          isSelected ? 'bg-blue-500/10 text-blue-400 border-blue-500/10' : 'bg-zinc-950 text-zinc-300 border-zinc-900 group-hover:border-zinc-800'
                        }`}>
                          {item.currency}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white leading-none">{item.currency} / IDR</p>
                          <p className="text-[10px] text-zinc-500 mt-1 font-semibold">{t.currency}</p>
                        </div>
                      </div>

                      <div className={`flex items-center gap-1 text-[10px] font-black tracking-wide font-mono px-2 py-1 rounded-lg ${
                        isUp ? 'text-green-400 bg-green-500/10 border border-green-500/10' : 'text-red-400 bg-red-400/10 border border-red-500/10'
                      }`}>
                        {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        <span>{isUp ? '+' : ''}{item.changePercentage}%</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <p className="text-xl font-bold font-mono text-zinc-150 leading-none">
                        {formatIDRCurrency(item.rate)}
                      </p>
                      <div className="flex justify-between items-center text-[10px] text-zinc-550 mt-2 font-semibold">
                        <span>{t.rate}</span>
                        <span className={isUp ? 'text-green-400' : 'text-red-400 font-bold'}>
                          {isUp ? '+' : ''}{item.change.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sparkline Detailed Panel (Right Column) */}
          <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6 flex flex-col justify-between">
            {selectedCurrency ? (
              <div className="space-y-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                      {t.selectedTrend}
                    </span>
                    <span className="text-[11px] font-extrabold text-blue-400 font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/10">
                      {selectedCurrency.currency} / IDR
                    </span>
                  </div>

                  <div className="space-y-1.5 mt-4">
                    <h2 className="text-2xl font-bold font-mono text-white tracking-tight">
                      {formatIDRCurrency(selectedCurrency.rate)}
                    </h2>
                    <p className={`text-[10.5px] font-bold flex items-center gap-1 font-mono ${
                      selectedCurrency.changePercentage >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {selectedCurrency.changePercentage >= 0 ? '+' : ''}{selectedCurrency.changePercentage}% ({selectedCurrency.changePercentage >= 0 ? 'Surging' : 'Descending'} 24h)
                    </p>
                  </div>

                  {/* Recharts Curve for selected pair */}
                  <div className="h-44 w-full mt-6 scale-[1.02]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={selectedCurrency.history} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                        <defs>
                          <linearGradient id="selected-rate-gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.16} />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis
                          dataKey="day"
                          tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          domain={['dataMin', 'dataMax']}
                          tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }}
                          tickLine={false}
                          axisLine={false}
                          width={48}
                          tickFormatter={(v) => Math.round(v).toString()}
                        />
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-[10px] font-mono shadow-2xl pointer-events-none">
                                  <p className="text-zinc-500 font-black mb-0.5">{payload[0].payload.day}</p>
                                  <p className="text-blue-400 font-bold">
                                    {formatIDRCurrency(payload[0].value as number)}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <CartesianGrid stroke="#18181b" strokeDasharray="2 2" vertical={false} />
                        <Area
                          type="monotone"
                          dataKey="rate"
                          stroke="#3b82f6"
                          fill="url(#selected-rate-gradient)"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#3b82f6', stroke: '#020203', strokeWidth: 1 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 mt-4">
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-semibold">
                    💡 <span className="text-zinc-350">{t.historyTitle}</span>: This details recent valuations. High spikes denote weakening of IDR purchasing parity against standard reserves.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center self-center py-20 px-4 space-y-3">
                <HelpCircle className="w-8 h-8 text-zinc-600 animate-bounce" />
                <p className="text-xs text-zinc-500 font-medium max-w-[200px] leading-normal">{t.selectCard}</p>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
