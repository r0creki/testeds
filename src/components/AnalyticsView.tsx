import { useState, useMemo } from 'react';
import { Trade, AppSettings } from '../types';
import { TRANSLATIONS, formatCurrencyValue, calculateTradeStatistics } from '../utils';
import { Award, Zap, TrendingUp, TrendingDown, Hourglass, Shield, HelpCircle, Activity } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Cell, AreaChart, Area } from 'recharts';

interface AnalyticsViewProps {
  trades: Trade[];
  settings: AppSettings;
}

export default function AnalyticsView({ trades, settings }: AnalyticsViewProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  const parseLocalDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // 0-indexed
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
    return new Date(dateStr + 'T00:00:00');
  };

  const [activeTab, setActiveTab] = useState<'all' | 'year' | 'month'>('all');
  const [monthChartType, setMonthChartType] = useState<'bar' | 'line'>('line');
  const [dayChartType, setDayChartType] = useState<'bar' | 'line'>('line');

  // Filter trades based on activeTab
  const filteredTrades = useMemo(() => {
    const now = new Date();
    return trades.filter((tr) => {
      if (activeTab === 'all') return true;
      const d = parseLocalDate(tr.date);
      if (activeTab === 'year') return d.getFullYear() === now.getFullYear();
      if (activeTab === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      return true;
    });
  }, [trades, activeTab]);

  const stats = useMemo(() => calculateTradeStatistics(filteredTrades), [filteredTrades]);

  // --- Graph Calc 1: P/L by Month ---
  const monthlyPnlData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredTrades.forEach((tr) => {
      const d = parseLocalDate(tr.date);
      const monthLabel = d.toLocaleString(settings.lang === 'id' ? 'id-ID' : 'en-US', { month: 'short' });
      const yearLabel = d.getFullYear().toString().slice(-2);
      const key = `${monthLabel} '${yearLabel}`;
      map[key] = (map[key] || 0) + tr.pnl;
    });
    return Object.entries(map).map(([month, pnl]) => ({ label: month, value: pnl }));
  }, [filteredTrades, settings.lang]);

  // Find max monthly value for SVG scale
  const maxMonthValue = useMemo(() => {
    const values = monthlyPnlData.map((d) => Math.abs(d.value));
    return values.length > 0 ? Math.max(...values, 100) : 100;
  }, [monthlyPnlData]);

  // --- Graph Calc 2: P/L by Weekday ---
  const weekdayPnlData = useMemo(() => {
    const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const daysId = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const pnlMapMap = [0, 0, 0, 0, 0, 0, 0]; // 0=Sun, 1=Mon, etc.

    filteredTrades.forEach((tr) => {
      const d = parseLocalDate(tr.date);
      pnlMapMap[d.getDay()] += tr.pnl;
    });

    const activeLabelList = settings.lang === 'id' ? daysId : daysEn;

    // Filter out weekend days if empty to keep it compact
    const weekdays = [1, 2, 3, 4, 5]; // Mon to Fri
    if (pnlMapMap[0] !== 0 || pnlMapMap[6] !== 0) {
      weekdays.unshift(0); // Add Sunday if traded
      weekdays.push(6); // Add Saturday if traded
    }

    return weekdays.map((idx) => ({
      label: activeLabelList[idx],
      value: pnlMapMap[idx],
    }));
  }, [filteredTrades, settings.lang]);

  const maxWeekdayValue = useMemo(() => {
    const values = weekdayPnlData.map((d) => Math.abs(d.value));
    return values.length > 0 ? Math.max(...values, 100) : 100;
  }, [weekdayPnlData]);

  // --- Graph Calc 3: Win Rate by Instrument ---
  const pairPerformanceList = useMemo(() => {
    const map: Record<string, { wins: number; total: number; pnl: number }> = {};
    filteredTrades.forEach((tr) => {
      if (!map[tr.pair]) map[tr.pair] = { wins: 0, total: 0, pnl: 0 };
      map[tr.pair].total++;
      map[tr.pair].pnl += tr.pnl;
      if (tr.pnl > 0) map[tr.pair].wins++;
    });

    return Object.entries(map)
      .map(([pair, info]) => {
        const wr = info.total > 0 ? Math.round((info.wins / info.total) * 100) : 0;
        return { pair, wr, total: info.total, pnl: info.pnl };
      })
      .sort((a, b) => b.pnl - a.pnl);
  }, [filteredTrades]);

  // --- Best / Worst Trades ---
  const bestAndWorstTrades = useMemo(() => {
    const list = [...filteredTrades].sort((a, b) => b.pnl - a.pnl);
    return {
      best: list.slice(0, 3).filter((t) => t.pnl > 0),
      worst: list.slice(-3).reverse().filter((t) => t.pnl < 0),
    };
  }, [filteredTrades]);

  // --- Tag performance efficacy ---
  const tagPerformanceList = useMemo(() => {
    const map: Record<string, { wins: number; total: number; pnl: number }> = {};
    filteredTrades.forEach((tr) => {
      (tr.tags || []).forEach((tg) => {
        if (!map[tg]) map[tg] = { wins: 0, total: 0, pnl: 0 };
        map[tg].total++;
        map[tg].pnl += tr.pnl;
        if (tr.pnl > 0) map[tg].wins++;
      });
    });

    return Object.entries(map)
      .map(([tag, info]) => {
        const wr = info.total > 0 ? Math.round((info.wins / info.total) * 100) : 0;
        return { tag, wr, total: info.total, pnl: info.pnl };
      })
      .sort((a, b) => b.pnl - a.pnl);
  }, [filteredTrades]);

  return (
    <div className="space-y-8 animate-fadeIn" id="analytics-view">
      {/* Header and Period Filter Tabs */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white font-display">
            {t('statistics')}
          </h1>
          <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
            {t('statsSub')}
          </p>
        </div>

        {/* Period selection */}
        <div className="flex gap-1 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-850">
          {(['all', 'year', 'month'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setActiveTab(period)}
              className={`px-4 py-2 text-xs font-bold rounded-xl uppercase tracking-wider transition-all select-none cursor-pointer ${
                activeTab === period 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {period === 'all' ? t('all') : period === 'year' ? t('year') : t('month')}
            </button>
          ))}
        </div>
      </section>

      {/* Core Performance Grid cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Win Rate */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-5 rounded-2xl shadow-xl hover:border-blue-500/30 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('winRate')}
          </span>
          <p className="text-2xl font-mono font-bold text-blue-400 mt-1">{stats.winRate}%</p>
          <p className="text-[10px] text-zinc-500 mt-2 font-semibold">
            {stats.wins} Wins · {stats.losses} Losses
          </p>
        </div>

        {/* Expectancy */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-5 rounded-2xl shadow-xl hover:border-green-500/30 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('expectancy')}
          </span>
          <p className={`text-2xl font-mono font-bold mt-1 ${stats.expectancy >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {formatCurrencyValue(stats.expectancy, settings)}
          </p>
          <p className="text-[10px] text-zinc-500 mt-2 font-semibold">
            Expected return per trade
          </p>
        </div>

        {/* Profit Factor */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-5 rounded-2xl shadow-xl hover:border-purple-500/30 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('profitFactor')}
          </span>
          <p className={`text-2xl font-mono font-bold mt-1 ${stats.profitFactor >= 1.5 ? 'text-green-400' : 'text-zinc-300'}`}>
            {stats.profitFactor === 99.9 ? '∞' : stats.profitFactor}
          </p>
          <p className="text-[10px] text-zinc-500 mt-2 font-semibold font-sans">
            Gross Gain / Gross Loss Ratio
          </p>
        </div>

        {/* Avg R:R */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-5 rounded-2xl shadow-xl hover:border-blue-500/30 transition-all duration-300">
          <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('avgRR')}
          </span>
          <p className="text-2xl font-mono font-bold text-blue-400 mt-1">1:{stats.avgRR}</p>
          <p className="text-[10px] text-zinc-500 mt-2 font-semibold">
            Average risk-to-reward ratio 
          </p>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* P/L by Month Recharts area */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-900/60 pb-3">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-500 animate-pulse" />
              {t('plByMonth')}
            </h3>
            
            {/* Chart type selection buttons */}
            <div className="flex gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-850">
              {(['bar', 'line'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMonthChartType(type)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                    monthChartType === type
                      ? 'bg-blue-650 text-white shadow'
                      : 'text-zinc-500 hover:text-zinc-350'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 pt-4">
            {monthlyPnlData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                {t('noDataYet')}
              </div>
            ) : monthChartType === 'bar' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyPnlData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        return (
                          <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-xs font-mono shadow-xl">
                            <p className="text-zinc-500 font-bold">{payload[0].payload.label}</p>
                            <p className={val >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                              {val >= 0 ? '+' : ''}{formatCurrencyValue(val, settings)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#27272a" />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {monthlyPnlData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value >= 0 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'} stroke={entry.value >= 0 ? '#10b981' : '#ef4444'} strokeWidth={1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyPnlData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="month-pnl-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        return (
                          <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-xs font-mono shadow-xl">
                            <p className="text-zinc-500 font-bold">{payload[0].payload.label}</p>
                            <p className={val >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                              {val >= 0 ? '+' : ''}{formatCurrencyValue(val, settings)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#27272a" />
                  <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2.5} fill="url(#month-pnl-grad)" dot={{ r: 4, fill: '#3b82f6', stroke: '#020203', strokeWidth: 1.5 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* P/L by Weekday Recharts area */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6">
          <div className="flex justify-between items-center border-b border-zinc-900/60 pb-3">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-blue-500" />
              {t('plByDay')}
            </h3>
            
            {/* Chart type selection buttons */}
            <div className="flex gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-850">
              {(['bar', 'line'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setDayChartType(type)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer ${
                    dayChartType === type
                      ? 'bg-blue-650 text-white shadow'
                      : 'text-zinc-500 hover:text-zinc-350'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 pt-4">
            {filteredTrades.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-zinc-500">
                {t('noDataYet')}
              </div>
            ) : dayChartType === 'bar' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekdayPnlData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        return (
                          <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-xs font-mono shadow-xl">
                            <p className="text-zinc-500 font-bold">{payload[0].payload.label}</p>
                            <p className={val >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                              {val >= 0 ? '+' : ''}{formatCurrencyValue(val, settings)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#27272a" />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {weekdayPnlData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value >= 0 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'} stroke={entry.value >= 0 ? '#10b981' : '#ef4444'} strokeWidth={1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekdayPnlData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="day-pnl-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#18181b" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#71717a', fontSize: 9, fontWeight: 700, fontFamily: 'monospace' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const val = payload[0].value as number;
                        return (
                          <div className="bg-zinc-950 border border-zinc-900 p-2.5 rounded-xl text-xs font-mono shadow-xl">
                            <p className="text-zinc-500 font-bold">{payload[0].payload.label}</p>
                            <p className={val >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                              {val >= 0 ? '+' : ''}{formatCurrencyValue(val, settings)}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="#27272a" />
                  <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#day-pnl-grad)" dot={{ r: 4, fill: '#8b5cf6', stroke: '#020203', strokeWidth: 1.5 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* Streak and Drawdowns, Win rate by Pairs list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Streak card details */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <Award className="w-4 h-4 text-blue-500" />
            {t('streakAnalysis')}
          </h3>

          <div className="grid grid-cols-3 gap-3">
            {/* Win streak */}
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                {t('bestWinStreak')}
              </span>
              <p className="text-2xl font-mono font-bold text-green-400 mt-1">
                +{stats.maxWinStreak}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1 font-semibold">{t('tradesText')}</p>
            </div>

            {/* Loss streak */}
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                {t('worstLossStreak')}
              </span>
              <p className="text-2xl font-mono font-bold text-red-500 mt-1">
                -{stats.maxLossStreak}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1 font-semibold">{t('tradesText')}</p>
            </div>

            {/* Current Day streak */}
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                {t('currentStreak')}
              </span>
              <p className={`text-2xl font-mono font-bold mt-1 ${
                stats.currentStreak > 0 ? 'text-green-400' : stats.currentStreak < 0 ? 'text-red-400' : 'text-zinc-500'
              }`}>
                {stats.currentStreak > 0 ? `+${stats.currentStreak}` : stats.currentStreak}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1 font-semibold">
                {stats.currentStreak === 0 ? t('noStreak') : t('tradesText')}
              </p>
            </div>
          </div>

          {/* Max drawdown bar overlay */}
          <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-850 space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span className="text-zinc-400">{t('maxDrawdown')}</span>
              <span className="text-red-500 font-mono font-semibold">
                {formatCurrencyValue(stats.maxDrawdown, settings)}
              </span>
            </div>
            <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden">
              <div 
                className="h-full bg-red-500 rounded-full transition-all duration-800" 
                style={{ width: stats.totalPnl > 0 ? `${Math.min(100, Math.round((stats.maxDrawdown / stats.totalPnl) * 100))}%` : '40%' }}
              />
            </div>
            <p className="text-[10px] text-zinc-500 leading-normal font-sans">
              Est. peak-to-trough drop depth from your highest equity scale recorded. Keep drawdown under 10% of total profit targets.
            </p>
          </div>
        </div>

        {/* Win Rate by trades Pair list */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-blue-500" />
            {t('winRateByPair')}
          </h3>

          <div className="space-y-4 h-64 overflow-y-auto pr-1">
            {pairPerformanceList.length === 0 ? (
              <div className="text-center text-zinc-500 text-xs py-12">
                {t('noDataYet')}
              </div>
            ) : (
              pairPerformanceList.map((item, idx) => {
                const isPositive = item.wr >= 50;

                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-zinc-150 font-mono">{item.pair}</span>
                      <span className={`font-mono ${isPositive ? 'text-green-400' : 'text-zinc-400'}`}>
                        {item.wr}% WR <span className="text-[10px] text-zinc-500">({item.total}T)</span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900/60">
                      <div
                        className={`h-full rounded-full transition-all duration-800 ${
                          isPositive ? 'bg-green-500' : 'bg-red-400'
                        }`}
                        style={{ width: `${item.wr}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Best / Worst pairs and Tag efficacy listing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Best / Worst pairs list table */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <Hourglass className="w-4 h-4 text-blue-500" />
            {t('bestWorstPairs')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Best */}
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-green-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Best Profitable
              </p>
              <div className="space-y-2 bg-zinc-950 p-4 rounded-2xl border border-green-500/10">
                {bestAndWorstTrades.best.length === 0 ? (
                  <span className="text-xs text-zinc-500 block text-center py-6">{t('noDataYet')}</span>
                ) : (
                  bestAndWorstTrades.best.slice(0, 3).map((tr, i) => (
                    <div key={i} className="flex justify-between items-center text-xs border-b border-zinc-900 pb-1.5 last:border-0 last:pb-0">
                      <div>
                        <span className="font-mono text-zinc-200 font-bold">{tr.pair}</span>
                        <span className="text-[10px] text-zinc-500 block">{tr.date}</span>
                      </div>
                      <span className="font-mono font-bold text-green-400">
                        {formatCurrencyValue(tr.pnl, settings)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Worst */}
            <div className="space-y-3">
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest font-mono flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" /> Worst Drawdowns
              </p>
              <div className="space-y-2 bg-zinc-950 p-4 rounded-2xl border border-red-500/10">
                {bestAndWorstTrades.worst.length === 0 ? (
                  <span className="text-xs text-zinc-500 block text-center py-6">{t('noDataYet')}</span>
                ) : (
                  bestAndWorstTrades.worst.slice(0, 3).map((tr, i) => (
                    <div key={i} className="flex justify-between items-center text-xs border-b border-zinc-900 pb-1.5 last:border-0 last:pb-0">
                      <div>
                        <span className="font-mono text-zinc-200 font-bold">{tr.pair}</span>
                        <span className="text-[10px] text-zinc-500 block">{tr.date}</span>
                      </div>
                      <span className="font-mono font-bold text-red-400">
                        {formatCurrencyValue(tr.pnl, settings)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tag efficiency analyzer lists */}
        <div className="bg-[#0a0a0c] border border-zinc-900 p-6 md:p-8 rounded-[2rem] shadow-2xl space-y-6">
          <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-blue-500 animate-spin-slow" />
            {t('tagPerformance')}
          </h3>

          <div className="space-y-4 max-h-[160px] overflow-y-auto pr-1">
            {tagPerformanceList.length === 0 ? (
              <div className="text-center text-zinc-500 text-xs py-8">
                {t('noTagsYet')}
              </div>
            ) : (
              tagPerformanceList.slice(0, 4).map((item, idx) => (
                <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-zinc-950 border border-zinc-850 hover:border-zinc-700 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold bg-zinc-900 text-zinc-200 px-2.5 py-1 rounded border border-zinc-800 font-mono">
                      {item.tag}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-semibold uppercase">{item.total} Trades</span>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-bold font-mono ${item.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatCurrencyValue(item.pnl, settings)}
                    </span>
                    <span className="text-[10px] text-zinc-500 block font-semibold">{item.wr}% Win Rate</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
