import { useState, useMemo } from 'react';
import { Trade, AppSettings } from '../types';
import { TRANSLATIONS, formatCurrencyValue, calculateTradeStatistics } from '../utils';
import { Award, Zap, TrendingUp, TrendingDown, Hourglass, Plus, CheckCircle, ArrowRight, ShieldCheck, Milestone } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, Tooltip, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, Cell } from 'recharts';

interface DashboardViewProps {
  trades: Trade[];
  settings: AppSettings;
  userProfile: { name: string; avatar: string; tier: string };
  isLoggedIn: boolean;
  onOpenLogin: () => void;
  onOpenAddTrade: () => void;
  onOpenTradeDetail: (trade: Trade) => void;
  onNavigateToTab: (tab: any) => void;
}

export default function DashboardView({
  trades,
  settings,
  userProfile,
  isLoggedIn,
  onOpenLogin,
  onOpenAddTrade,
  onOpenTradeDetail,
  onNavigateToTab,
}: DashboardViewProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  // Chart visualization configuration
  const [dashboardChartType, setDashboardChartType] = useState<'line' | 'bar'>('line');

  // Active hover index state for cumulative equity curve tooltip
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Total summary of all trade logs
  const stats = useMemo(() => calculateTradeStatistics(trades), [trades]);

  // Today's Date formatted YYYY-MM-DD
  const todayDateStr = useMemo(() => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  // Today's Trades & Net P&L
  const todayTrades = useMemo(() => {
    return trades.filter((tr) => tr.date === todayDateStr);
  }, [trades, todayDateStr]);

  const todayNetPnl = useMemo(() => {
    return todayTrades.reduce((sum, tr) => sum + tr.pnl, 0);
  }, [todayTrades]);

  const targetGoal = settings.dailyProfitGoal ?? 100;
  
  const goalProgressPercent = useMemo(() => {
    if (targetGoal <= 0) return 0;
    return Math.round((todayNetPnl / targetGoal) * 100);
  }, [todayNetPnl, targetGoal]);

  // Generate last 7 calendar days (including today)
  const last7DaysData = useMemo(() => {
    const list = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateString = `${year}-${month}-${day}`;
      
      const dayTrades = trades.filter(tr => tr.date === dateString);
      const netPnl = dayTrades.reduce((sum, tr) => sum + tr.pnl, 0);
      
      const label = date.toLocaleDateString(settings.lang === 'id' ? 'id-ID' : 'en-US', {
        weekday: 'short',
        day: 'numeric'
      });
      
      list.push({
        date: dateString,
        label,
        pnl: netPnl,
      });
    }
    return list;
  }, [trades, settings.lang]);

  const last7DaysNetPnl = useMemo(() => {
    return last7DaysData.reduce((sum, item) => sum + item.pnl, 0);
  }, [last7DaysData]);

  // Sorted trades chronologically for calculations
  const sortedTrades = useMemo(() => {
    return [...trades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [trades]);

  const hoveredTrade = hoveredIndex !== null ? sortedTrades[hoveredIndex] : null;

  // Net return breakdown by instrument pair
  const instrumentBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    trades.forEach((tr) => {
      const pair = tr.pair.toUpperCase();
      map[pair] = (map[pair] || 0) + tr.pnl;
    });
    return Object.entries(map).map(([pair, pnl]) => ({ pair, pnl })).sort((a, b) => b.pnl - a.pnl);
  }, [trades]);

  // Equity Curve calculations structured for Recharts Line & Bar switches
  const equityCurveData = useMemo(() => {
    let currentSum = 0;
    return sortedTrades.map((t, idx) => {
      currentSum += t.pnl;
      const formattedDate = new Date(t.date).toLocaleDateString(settings.lang === 'id' ? 'id-ID' : 'en-US', {
        month: 'short',
        day: 'numeric'
      });
      return {
        tradeIndex: idx + 1,
        date: formattedDate,
        pair: t.pair.toUpperCase(),
        pnl: t.pnl,
        equity: parseFloat(currentSum.toFixed(2)),
        direction: t.direction,
        session: t.session || 'London',
      };
    });
  }, [sortedTrades, settings.lang]);

  return (
    <div className="space-y-10 animate-fadeIn" id="dashboard-view">
      {/* Bento Grid Header - Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl md:rounded-[2.5rem] bg-[#0a0a0c] border border-zinc-900 p-5 sm:p-6 md:p-10 shadow-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        {/* Glow behind */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-600/10 blur-[100px] pointer-events-none rounded-full" />
        
        <div className="space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3.5 py-1 rounded-full text-blue-400 tracking-wide font-mono text-[10px] font-bold uppercase">
            <Milestone className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            <span>Trading Portfolio [Beta]</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-none font-display">
            {isLoggedIn 
              ? (settings.lang === 'id' ? `Selamat Datang, ${userProfile.name}!` : `Welcome, ${userProfile.name}!`) 
              : (settings.lang === 'id' ? 'Selamat Datang!' : 'Welcome!')}
          </h1>
          <p className="text-zinc-400 text-sm max-w-xl font-medium">
            {t('dashSub')}
          </p>
        </div>

        {/* Quick Action Button */}
        <button
          onClick={onOpenAddTrade}
          className="btn btn-primary select-none px-6 py-4 rounded-full flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white transition-all cursor-pointer shadow-lg shadow-blue-500/25 active:scale-95 shrink-0"
        >
          <Plus className="w-4.5 h-4.5 text-white" />
          <span>{t('addTrade')}</span>
        </button>
      </section>

      {/* Prominent Daily Profit Target Progress Tracker Widget */}
      <section className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] p-5 sm:p-6 md:p-8 shadow-xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute right-0 bottom-0 w-64 h-64 bg-blue-500/5 blur-[80px] pointer-events-none rounded-full" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono flex items-center gap-1.5 select-none">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              {settings.lang === 'id' ? 'Log Pencapaian Target Harian' : 'Daily Profit Goal Progress'}
            </span>
            <h3 className="text-sm font-bold text-zinc-200">
              {settings.lang === 'id' ? 'Kemajuan Target Trading Hari Ini' : 'Today\'s Trading Target Performance'}
            </h3>
          </div>
          <div className="flex items-baseline gap-2 font-mono">
            <span className={`text-xl font-extrabold ${todayNetPnl > 0 ? 'text-green-400' : todayNetPnl < 0 ? 'text-red-400' : 'text-zinc-400'}`}>
              {formatCurrencyValue(todayNetPnl, settings)}
            </span>
            <span className="text-zinc-500 text-xs">/</span>
            <span className="text-zinc-400 font-bold text-sm">
              {formatCurrencyValue(targetGoal, settings)}
            </span>
            <span className="text-xs bg-blue-400/10 text-blue-400 font-black px-2.5 py-0.5 rounded-lg ml-2 border border-blue-500/10">
              {goalProgressPercent}%
            </span>
          </div>
        </div>
        
        {/* Dynamic Multi-state Progress Track bar */}
        <div className="mt-5 relative">
          <div className="w-full bg-zinc-950 h-3 rounded-full overflow-hidden border border-zinc-900/60 p-[1px]">
            <div 
              className={`h-full rounded-full transition-all duration-700 ${
                goalProgressPercent >= 100 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-400 shadow-[0_0_12px_rgba(74,222,128,0.4)]' 
                  : todayNetPnl > 0 
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-400' 
                  : todayNetPnl < 0 
                  ? 'bg-gradient-to-r from-red-500 to-rose-400' 
                  : 'bg-zinc-800'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, goalProgressPercent))}%` }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center mt-3 text-[10px] font-mono text-zinc-500 select-none">
          <span>0%</span>
          <span className="text-zinc-400 font-bold text-center px-4">
            {goalProgressPercent >= 100 
              ? (settings.lang === 'id' ? '✨ Target Tercapai! Kerja Bagus!' : '✨ Daily Target Achieved! Excellent trading!') 
              : todayNetPnl > 0 
              ? `${formatCurrencyValue(targetGoal - todayNetPnl, settings)} ${settings.lang === 'id' ? 'tersisa untuk mencapai target' : 'remaining to reach target'}`
              : (settings.lang === 'id' ? 'Catat trading menguntungkan Anda hari ini untuk memenuhi target' : 'Log profitable trades to start reaching today\'s target')}
          </span>
          <span>100%</span>
        </div>
      </section>

      {/* Main Row: Dashboard Core cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Total profit/losses overall */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-4 sm:p-5 rounded-2xl hover:border-blue-500/20 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('totalPL')}
          </span>
          <p className={`text-2xl font-mono font-bold mt-1 ${stats.totalPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {formatCurrencyValue(stats.totalPnl, settings)}
          </p>
          <p className="text-[10px] text-zinc-500 mt-2 font-semibold font-sans">
            Net capital change registered
          </p>
        </div>

        {/* Win rate precision indicators */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-4 sm:p-5 rounded-2xl hover:border-blue-500/20 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('winRate')}
          </span>
          <p className="text-2xl font-mono font-bold text-blue-400 mt-1">{stats.winRate}%</p>
          <p className="text-[10px] text-zinc-550 mt-2 font-semibold">
            {stats.wins}W · {stats.losses}L · {stats.be}BE
          </p>
        </div>

        {/* Profit factor */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-4 sm:p-5 rounded-2xl hover:border-blue-500/20 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('profitFactor')}
          </span>
          <p className={`text-2xl font-mono font-bold mt-1 ${stats.profitFactor >= 1.5 ? 'text-green-400' : 'text-zinc-400'}`}>
            {stats.profitFactor === 99.9 ? '∞' : stats.profitFactor}
          </p>
          <p className="text-[10px] text-zinc-500 mt-2 font-semibold font-sans">
            Gross gains vs. losses 
          </p>
        </div>

        {/* Total logged executions */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-4 sm:p-5 rounded-2xl hover:border-blue-500/20 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('totalTrades')}
          </span>
          <p className="text-2xl font-mono font-bold text-zinc-200 mt-1">{stats.total}</p>
          <p className="text-[10px] text-zinc-550 mt-2 font-semibold">
            Trades indexed inside browser
          </p>
        </div>

        {/* Daily Profit Target Tracking */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-4 sm:p-5 rounded-2xl hover:border-blue-500/20 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1.5 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            {settings.lang === 'id' ? 'Target Harian' : 'Daily Target'}
          </span>
          <p className="text-2xl font-mono font-bold mt-1 text-white">
            {goalProgressPercent}%
          </p>
          {/* Progress bar */}
          <div className="w-full bg-zinc-950 h-1.5 rounded-full mt-2.5 overflow-hidden border border-zinc-900 relative">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${
                goalProgressPercent >= 100 
                  ? 'bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.5)]' 
                  : todayNetPnl > 0 
                  ? 'bg-blue-500' 
                  : todayNetPnl < 0 
                  ? 'bg-red-400' 
                  : 'bg-zinc-800'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, goalProgressPercent))}%` }}
            />
          </div>
          <p className="text-[9.5px] text-zinc-550 font-bold font-sans mt-2 truncate flex items-center justify-between select-none">
            <span>
              {settings.lang === 'id' ? 'Hari ini: ' : 'Today: '}
              <span className={todayNetPnl > 0 ? 'text-green-400 font-bold' : todayNetPnl < 0 ? 'text-red-400 font-bold' : ''}>
                {formatCurrencyValue(todayNetPnl, settings)}
              </span>
            </span>
            <span className="text-zinc-600">
              / {formatCurrencyValue(targetGoal, settings)}
            </span>
          </p>
        </div>

        {/* 7-Day Trend Sparkline */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-4 sm:p-5 rounded-2xl hover:border-blue-500/20 transition-all duration-300 flex flex-col justify-between" id="7day-sparkline-card">
          <div>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono flex items-center gap-1.5 select-none">
              <span className={`w-1.5 h-1.5 rounded-full ${last7DaysNetPnl >= 0 ? 'bg-green-400' : 'bg-red-400'}`} />
              {settings.lang === 'id' ? 'Tren 7 Hari' : '7-Day Trend'}
            </span>
            <div className="h-10 w-full mt-2.5">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={last7DaysData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                  <defs>
                    <linearGradient id="sparkline-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={last7DaysNetPnl >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0.15} />
                      <stop offset="100%" stopColor={last7DaysNetPnl >= 0 ? '#10b981' : '#ef4444'} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const isPositive = data.pnl > 0;
                        const isNegative = data.pnl < 0;
                        return (
                          <div className="bg-zinc-950/95 border border-zinc-900 p-2 rounded-xl text-[10px] font-mono shadow-xl pointer-events-none">
                            <p className="text-zinc-500 font-bold leading-none mb-1">{data.label}</p>
                            <p className={`font-black ${isPositive ? 'text-green-400' : isNegative ? 'text-red-400' : 'text-zinc-400'}`}>
                              {data.pnl > 0 ? '+' : ''}{formatCurrencyValue(data.pnl, settings)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                    cursor={{ stroke: '#18181b', strokeWidth: 1, strokeDasharray: '2 2' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pnl"
                    stroke={last7DaysNetPnl >= 0 ? '#10b981' : '#ef4444'}
                    fill="url(#sparkline-grad)"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: last7DaysNetPnl >= 0 ? '#10b981' : '#ef4444', strokeWidth: 1, stroke: '#020203' }}
                    activeDot={{ r: 4, strokeWidth: 1, stroke: '#020203' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <p className="text-[9.5px] text-zinc-550 font-bold font-sans mt-2 truncate flex justify-between select-none">
            <span>
              {settings.lang === 'id' ? 'Total P/L: ' : 'Net sum: '}
              <span className={last7DaysNetPnl >= 0 ? 'text-green-400' : 'text-red-400 font-bold'}>
                {formatCurrencyValue(last7DaysNetPnl, settings)}
              </span>
            </span>
          </p>
        </div>
      </div>

      {/* Bento Section: Equity graph curve & Win-Loss relative stats side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recharts Equity growth Curve & Bar Chart (takes 2 of 3 columns) */}
        <div className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] p-6 md:p-8 shadow-xl flex flex-col justify-between overflow-hidden lg:col-span-2 space-y-6 relative">
          <div className="flex justify-between items-center border-b border-zinc-950 pb-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5 select-none">
              <TrendingUp className="w-4 h-4 text-blue-500" />
              Equity Curve P/L Growth
            </h3>
            
            {/* Chart type selection buttons */}
            <div className="flex gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-850 select-none">
              {(['line', 'bar'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDashboardChartType(type)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                    dashboardChartType === type
                      ? 'bg-blue-650 text-white shadow'
                      : 'text-zinc-500 hover:text-zinc-350'
                  }`}
                >
                  {type === 'line' ? (settings.lang === 'id' ? 'Garis' : 'Line') : 'Bar'}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts Cumulative Equity Curve */}
          <div className="h-48 w-full relative">
            {trades.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-500">
                {t('noTradesYet')}
              </div>
            ) : dashboardChartType === 'line' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={equityCurveData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="dashboard-equity-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.16} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-zinc-950/95 backdrop-blur-md border border-zinc-900 p-3 rounded-2xl flex flex-col gap-1.5 shadow-2xl z-30 min-w-[190px]">
                            <div className="flex justify-between items-center gap-2">
                              <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded font-mono font-bold">{data.pair}</span>
                              <span className={`text-[9px] font-black uppercase tracking-wider ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {data.direction === 'Long' ? '↑ LONG' : '↓ SHORT'}
                              </span>
                            </div>
                            <div className="text-[10px] text-zinc-500 font-semibold">{data.date} · {data.session}</div>
                            <div className="border-t border-zinc-900/60 pt-1.5 mt-1 flex justify-between items-center">
                              <span className="text-[9.5px] text-zinc-400 font-bold uppercase font-mono">Equity:</span>
                              <span className={`text-xs font-mono font-black ${data.equity >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {formatCurrencyValue(data.equity, settings)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-[9.5px] text-zinc-550 italic font-mono">Trade P/L:</span>
                              <span className={`text-[10.5px] font-mono font-extrabold ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {data.pnl >= 0 ? '+' : ''}{formatCurrencyValue(data.pnl, settings)}
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#27272a" />
                  <Area
                    type="monotone"
                    dataKey="equity"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fill="url(#dashboard-equity-grad)"
                    dot={{ r: 4, fill: '#3b82f6', stroke: '#020203', strokeWidth: 1.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={equityCurveData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-zinc-950/95 backdrop-blur-md border border-zinc-900 p-3 rounded-2xl flex flex-col gap-1.5 shadow-2xl z-30 min-w-[190px]">
                            <div className="flex justify-between items-center gap-2">
                              <span className="text-[10px] bg-zinc-900 border border-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded font-mono font-bold">{data.pair}</span>
                              <span className={`text-[9px] font-black uppercase tracking-wider ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {data.direction === 'Long' ? '↑ LONG' : '↓ SHORT'}
                              </span>
                            </div>
                            <div className="text-[10px] text-zinc-500 font-semibold">{data.date} · {data.session}</div>
                            <div className="border-t border-zinc-900/60 pt-1.5 mt-1 flex justify-between items-center">
                              <span className="text-[9.5px] text-zinc-400 font-bold uppercase font-mono">Equity:</span>
                              <span className={`text-xs font-mono font-black ${data.equity >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {formatCurrencyValue(data.equity, settings)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-[9.5px] text-zinc-550 italic font-mono">Trade P/L:</span>
                              <span className={`text-[10.5px] font-mono font-extrabold ${data.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {data.pnl >= 0 ? '+' : ''}{formatCurrencyValue(data.pnl, settings)}
                              </span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#27272a" />
                  <Bar dataKey="equity" radius={[4, 4, 0, 0]}>
                    {equityCurveData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.equity >= 0 ? 'rgba(34, 197, 94, 0.22)' : 'rgba(239, 68, 68, 0.22)'}
                        stroke={entry.equity >= 0 ? '#10b981' : '#ef4444'}
                        strokeWidth={1.5}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <p className="text-[10.5px] text-zinc-500 leading-normal font-sans pt-1 select-none">
            Visualizes overall compounding equity path across all logged trades chronologically. Interactivity with tooltips is fully responsive.
          </p>
        </div>

        {/* Win-Loss outcome proportion (takes 1 of 3 columns) */}
        <div className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] p-6 md:p-8 shadow-xl flex flex-col justify-between space-y-6">
          <div className="border-b border-zinc-955 pb-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5 select-none">
              <CheckCircle className="w-4 h-4 text-blue-500" />
              {t('outcomeBreakdown')}
            </h3>
          </div>

          {/* Simple relative Stacked Bar indicator representing ratios */}
          {trades.length === 0 ? (
            <div className="flex-grow flex items-center justify-center text-xs text-zinc-600 select-none">
              {t('noDataYet')}
            </div>
          ) : (
            <div className="space-y-5 flex-grow flex flex-col justify-center">
              {/* TP percentage bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-green-400 font-mono text-[10.5px] tracking-wide font-bold">{t('hitTP')} ({stats.wins}T)</span>
                  <span className="text-zinc-350 font-mono font-extrabold">
                    {Math.round((stats.wins / stats.total) * 100)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                  <div className="h-full bg-green-500 rounded-full transition-all duration-500" style={{ width: `${(stats.wins / stats.total) * 100}%` }} />
                </div>
              </div>

              {/* SL percentage bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-red-400 font-mono text-[10.5px] tracking-wide font-bold">{t('hitSL')} ({stats.losses}T)</span>
                  <span className="text-zinc-350 font-mono font-extrabold">
                    {Math.round((stats.losses / stats.total) * 100)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                  <div className="h-full bg-red-400 rounded-full transition-all duration-500" style={{ width: `${(stats.losses / stats.total) * 100}%` }} />
                </div>
              </div>

              {/* BE percentage bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-yellow-500 font-mono text-[10.5px] tracking-wide font-bold">{t('breakEven')} ({stats.be}T)</span>
                  <span className="text-zinc-350 font-mono font-extrabold">
                    {Math.round((stats.be / stats.total) * 100)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                  <div className="h-full bg-yellow-500 rounded-full transition-all duration-500" style={{ width: `${(stats.be / stats.total) * 100}%` }} />
                </div>
              </div>
            </div>
          )}

          <p className="text-[10px] text-zinc-500 leading-normal font-sans pt-1 select-none">
            Distribution outlines trade exit frequencies. Strive to maximize TP efficiency ratio.
          </p>
        </div>

      </div>

      {/* Row Contribution of Instruments Chart (Super beautiful Custom Graphic) */}
      <div className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] p-6 md:p-8 shadow-xl flex flex-col justify-between space-y-4">
        <div className="flex justify-between items-center border-b border-zinc-900 pb-4 select-none">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5 select-none font-display">
            <Zap className="w-4.5 h-4.5 text-blue-500" />
            Net Return by Trading Asset
          </h3>
          <span className="text-[10px] text-zinc-500 font-mono font-bold uppercase">Dynamic Breakdown</span>
        </div>

        {instrumentBreakdown.length === 0 ? (
          <div className="text-center py-8 text-xs text-zinc-550 font-sans">{t('noDataYet')}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {instrumentBreakdown.slice(0, 6).map(({ pair, pnl }) => {
              const maxVal = Math.max(...instrumentBreakdown.map(x => Math.abs(x.pnl)), 100);
              const percent = Math.min(100, Math.round((Math.abs(pnl) / maxVal) * 100));
              return (
                <div key={pair} className="space-y-2 bg-zinc-950/60 p-4 rounded-2xl border border-zinc-900/80">
                  <div className="flex justify-between items-center text-xs font-semibold select-none">
                    <span className="text-white font-mono font-extrabold">{pair}</span>
                    <span className={`font-mono font-extrabold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {pnl >= 0 ? '+' : ''}{formatCurrencyValue(pnl, settings)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${pnl >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Trades logged ledger block */}
      <div className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] p-6 md:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-zinc-950 pb-5 mb-5 select-none text-zinc-400">
          <div className="flex items-center gap-2">
            <Hourglass className="w-4.5 h-4.5 text-blue-500" />
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono">
              {t('recentTrades')}
            </h3>
          </div>
          <button
            onClick={() => onNavigateToTab('journal')}
            className="text-xs font-bold text-blue-400 hover:text-blue-500 transition-colors flex items-center gap-1.5 select-none group pointer-cursor"
          >
            <span>{t('viewAll')}</span>
            <ArrowRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Vertically styled stack of recent trade lists instead of heavy tables for extreme responsive tablet/mobile fluidity! */}
        <div className="space-y-4">
          {trades.length === 0 ? (
            <div className="text-center py-10 text-zinc-500 font-sans">
              <CheckCircle className="w-8 h-8 text-zinc-600 mx-auto mb-2.5 animate-pulse" />
              <span>{t('noTradesYet')}</span>
            </div>
          ) : (
            trades.slice(0, 4).map((trade) => {
              const isProfit = trade.pnl > 0;
              const isLoss = trade.pnl < 0;

              return (
                <div
                  key={trade.id}
                  onClick={() => onOpenTradeDetail(trade)}
                  className="bg-zinc-950/20 hover:bg-zinc-950/60 border border-zinc-900/60 hover:border-zinc-800 rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer transition-all duration-200 group/item"
                >
                  <div className="flex items-center gap-4">
                    {/* Circle badge representing Direction */}
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                      trade.direction === 'Long' 
                        ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                        : 'bg-red-500/10 border-red-500/20 text-red-400'
                    }`}>
                      <span className="font-mono font-bold text-sm tracking-tighter">
                        {trade.direction === 'Long' ? 'LN' : 'SH'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-white font-mono tracking-wide">
                          {trade.pair}
                        </span>
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          trade.outcome === 'TP' ? 'bg-green-500/5 text-green-400' :
                          trade.outcome === 'SL' ? 'bg-red-500/5 text-red-500' :
                          trade.outcome === 'BE' ? 'bg-yellow-500/5 text-yellow-500' :
                          'bg-blue-500/5 text-blue-400'
                        }`}>
                          {trade.outcome}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-semibold uppercase tracking-wider">
                        <span>{trade.date}</span>
                        <span>•</span>
                        <span>{trade.session || 'Tokyo'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Profit Pnl */}
                  <div className="text-right self-end sm:self-center font-mono space-y-1">
                    <p className={`text-base font-extrabold tracking-tight ${isProfit ? 'text-green-400' : isLoss ? 'text-red-400' : 'text-zinc-500'}`}>
                      {formatCurrencyValue(trade.pnl, settings)}
                    </p>
                    {trade.rr && (
                      <p className="text-[10px] font-bold text-blue-400 uppercase">
                        R:R {trade.rr}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
