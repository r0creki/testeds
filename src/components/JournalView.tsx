import { useState, useMemo } from 'react';
import { Trade, AppSettings } from '../types';
import { TRANSLATIONS, formatCurrencyValue, calculateTradeStatistics } from '../utils';
import { Search, Plus, Trash2, Edit, CheckCircle2, XCircle, AlertCircle, HelpCircle, Calendar, Tag } from 'lucide-react';

interface CustomDropdownProps<T> {
  label: string;
  value: T;
  onChange: (val: T) => void;
  options: { value: T; label: string }[];
}

function CustomDropdown<T extends string>({ label, value, onChange, options }: CustomDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="space-y-1 relative">
      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono pl-1">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 text-zinc-200 hover:text-white rounded-xl px-4 py-3 text-xs font-semibold flex justify-between items-center transition-all cursor-pointer outline-none select-none text-left"
      >
        <span>{selectedOption?.label || value}</span>
        <span className={`text-[9px] text-zinc-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setIsOpen(false)} />
          <ul className="absolute top-full left-0 right-0 mt-1.5 bg-zinc-950 border border-zinc-900 rounded-xl py-1 z-45 shadow-2xl max-h-56 overflow-y-auto animate-fadeIn select-none">
            {options.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-blue-600/10 hover:text-blue-400 transition-colors ${
                    opt.value === value ? 'text-blue-400 bg-blue-600/5' : 'text-zinc-400'
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

interface JournalViewProps {
  trades: Trade[];
  settings: AppSettings;
  onOpenAddTrade: () => void;
  onOpenEditTrade: (trade: Trade) => void;
  onOpenTradeDetail: (trade: Trade) => void;
  onDeleteTrade: (id: string) => void;
}

export default function JournalView({
  trades,
  settings,
  onOpenAddTrade,
  onOpenEditTrade,
  onOpenTradeDetail,
  onDeleteTrade,
}: JournalViewProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  // Search & Filtering State
  const [search, setSearch] = useState('');
  const [filterPeriod, setFilterPeriod] = useState<'day' | 'week' | 'month' | 'year' | 'all'>('all');
  const [filterDirection, setFilterDirection] = useState<'all' | 'Long' | 'Short'>('all');
  const [filterOutcome, setFilterOutcome] = useState<'all' | 'TP' | 'SL' | 'BE' | 'Manual'>('all');
  const [filterTag, setFilterTag] = useState<string>('all');

  // Multi-lingual tags label list
  const uniqueTagsList = useMemo(() => {
    const set = new Set<string>();
    trades.forEach((t) => (t.tags || []).forEach((tag) => set.add(tag)));
    return Array.from(set);
  }, [trades]);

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

  // Handle active period conversions
  const filteredTrades = useMemo(() => {
    const now = new Date();
    return trades.filter((tr) => {
      // 1. Period filter
      if (filterPeriod !== 'all') {
        const trDate = parseLocalDate(tr.date);
        if (filterPeriod === 'day') {
          if (trDate.toDateString() !== now.toDateString()) return false;
        } else if (filterPeriod === 'week') {
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay());
          weekStart.setHours(0, 0, 0, 0);
          if (trDate < weekStart) return false;
        } else if (filterPeriod === 'month') {
          if (trDate.getMonth() !== now.getMonth() || trDate.getFullYear() !== now.getFullYear()) return false;
        } else if (filterPeriod === 'year') {
          if (trDate.getFullYear() !== now.getFullYear()) return false;
        }
      }

      // 2. Direction filter
      if (filterDirection !== 'all' && tr.direction !== filterDirection) return false;

      // 3. Outcome filter
      if (filterOutcome !== 'all' && tr.outcome !== filterOutcome) return false;

      // 4. Tag Filter
      if (filterTag !== 'all' && !(tr.tags || []).includes(filterTag)) return false;

      // 5. Search box filter (matches pair, entry model, note, or tags)
      if (search) {
        const norm = search.toLowerCase();
        const matchesPair = tr.pair.toLowerCase().includes(norm);
        const matchesNote = (tr.note || '').toLowerCase().includes(norm);
        const matchesModel = (tr.entryModel || '').toLowerCase().includes(norm);
        const matchesTags = (tr.tags || []).some((tg) => tg.toLowerCase().includes(norm));
        if (!matchesPair && !matchesNote && !matchesModel && !matchesTags) return false;
      }

      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [trades, search, filterPeriod, filterDirection, filterOutcome, filterTag]);

  // Statistics calculation for the current subset of trade logs
  const stats = useMemo(() => calculateTradeStatistics(filteredTrades), [filteredTrades]);

  return (
    <div className="space-y-8 animate-fadeIn" id="journal-view">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white font-display">
            {t('tradeLog')}
          </h1>
          <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
            {t('tradeLogSub')}
          </p>
        </div>
        <button
          onClick={onOpenAddTrade}
          className="btn btn-primary select-none px-5 py-3 rounded-full flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white transition-all cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4 text-white" />
          <span>{t('addTrade')}</span>
        </button>
      </section>

      {/* Filter and Query Selection Bar */}
      <div className="bg-[#0a0a0c] p-6 rounded-[2rem] border border-zinc-900 flex flex-col gap-5 shadow-xl">
        <div className="flex flex-col xl:flex-row gap-4 items-stretch xl:items-center">
          
          {/* Query input */}
          <div className="relative flex-grow">
            <Search className="w-4.5 h-4.5 text-zinc-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-full pl-11 pr-5 py-3 text-sm focus:ring-1 focus:ring-blue-500 transition-all font-medium placeholder-zinc-500 outline-none"
              placeholder={t('searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Period selector */}
          <div className="flex sm:flex-row flex-col gap-1.5 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-801 self-stretch">
            {(['day', 'week', 'month', 'year', 'all'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setFilterPeriod(period)}
                className={`px-4 py-2 text-xs font-bold rounded-xl uppercase tracking-wider transition-all select-none ${
                  filterPeriod === period 
                    ? 'bg-blue-600 text-white shadow' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {t(period)}
              </button>
            ))}
          </div>

        </div>

        {/* Dropdowns row filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Direction custom dropdown */}
          <CustomDropdown
            label={t('direction')}
            value={filterDirection}
            onChange={(val) => setFilterDirection(val as any)}
            options={[
              { value: 'all', label: t('allDirections') },
              { value: 'Long', label: `🗺️ ${t('long')}` },
              { value: 'Short', label: `📉 ${t('short')}` }
            ]}
          />

          {/* Outcome Custom Dropdown */}
          <CustomDropdown
            label={t('outcome')}
            value={filterOutcome}
            onChange={(val) => setFilterOutcome(val as any)}
            options={[
              { value: 'all', label: t('allOutcomes') },
              { value: 'TP', label: `🎯 ${t('hitTP')}` },
              { value: 'SL', label: `🛑 ${t('hitSL')}` },
              { value: 'BE', label: `⚖️ ${t('breakEven')}` },
              { value: 'Manual', label: `🚪 ${t('manualClose')}` }
            ]}
          />

          {/* User Tag custom dropdown */}
          <CustomDropdown
            label={t('tags')}
            value={filterTag}
            onChange={setFilterTag}
            options={[
              { value: 'all', label: t('allTags') },
              ...uniqueTagsList.map((tg) => ({ value: tg, label: `🏷️ ${tg}` }))
            ]}
          />
        </div>
      </div>

      {/* Aggregate metrics sub-bar for filtered entries */}
      <div className="flex flex-wrap gap-4">
        {/* Total Trades card */}
        <div className="bg-[#0a0a0c] border border-zinc-900 px-5 py-4 rounded-2xl flex-grow md:flex-grow-0 md:min-w-[155px] shadow-md hover:border-blue-500/10 transition-all duration-300">
          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono mb-1">{t('totalTrades')}</p>
          <p className="text-xl font-mono font-bold text-white leading-none">{stats.total}</p>
          <p className="text-[10px] text-zinc-550 mt-2 font-medium">
            {stats.wins}W · {stats.losses}L · {stats.be}BE
          </p>
        </div>

        {/* Realized PnL card */}
        <div className="bg-[#0a0a0c] border border-zinc-900 px-5 py-4 rounded-2xl flex-grow md:flex-grow-0 md:min-w-[180px] shadow-md hover:border-blue-500/10 transition-all duration-300">
          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono mb-1">{t('totalPL')}</p>
          <p className={`text-xl font-mono font-bold leading-none ${stats.totalPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {formatCurrencyValue(stats.totalPnl, settings)}
          </p>
          <p className="text-[10px] text-zinc-550 mt-2 font-medium">
            {stats.total > 0 ? (stats.totalPnl >= 0 ? '🏆 POSITIVE ADVANTAGE' : '⚠️ OUT OF TARGET') : '—'}
          </p>
        </div>

        {/* Win Rate */}
        <div className="bg-[#0a0a0c] border border-zinc-900 px-5 py-4 rounded-2xl flex-grow md:flex-grow-0 md:min-w-[155px] shadow-md hover:border-blue-500/10 transition-all duration-300">
          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono mb-1">{t('winRate')}</p>
          <p className="text-xl font-mono font-bold text-blue-400 leading-none">{stats.winRate}%</p>
          <p className="text-[10px] text-zinc-550 mt-2 font-medium">
            Calculated over {stats.total} trades
          </p>
        </div>

        {/* Profit factor */}
        <div className="bg-[#0a0a0c] border border-zinc-900 px-5 py-4 rounded-2xl flex-grow md:flex-grow-0 md:min-w-[155px] shadow-md hover:border-blue-500/10 transition-all duration-300">
          <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono mb-1">{t('profitFactor')}</p>
          <p className={`text-xl font-mono font-bold leading-none ${stats.profitFactor >= 1.5 ? 'text-green-400' : 'text-zinc-350'}`}>
            {stats.profitFactor === 99.9 ? '∞' : stats.profitFactor}
          </p>
          <p className="text-[10px] text-zinc-550 mt-2 font-medium">
            Gross gains ÷ gross losses
          </p>
        </div>
      </div>

      {/* Main Trade Logs listing element */}
      <div className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] overflow-hidden shadow-2xl">
        <div>
          {filteredTrades.length === 0 ? (
            <div className="text-center py-20 text-zinc-500 font-sans px-4">
              <Calendar className="w-12 h-12 text-zinc-700 mx-auto mb-3.5 animate-pulse" />
              <p className="text-sm font-semibold">{t('noTradesFound')}</p>
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[800px]">
                  <thead>
                    <tr className="border-b border-zinc-800 shrink-0">
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('date')}</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('pair')}</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('direction')}</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('outcome')}</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('entryPrice')}</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">P/L</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">R:R</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('tags')}</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/40">
                    {filteredTrades.map((trade) => {
                      const isProfit = trade.pnl > 0;
                      const isLoss = trade.pnl < 0;

                      return (
                        <tr
                          key={trade.id}
                          onClick={() => onOpenTradeDetail(trade)}
                          className="hover:bg-zinc-950/40 cursor-pointer group/tr transition-colors duration-150"
                        >
                          <td className="px-6 py-4">
                            <div className="font-mono text-xs font-bold text-zinc-400">
                              {trade.date}
                            </div>
                            <div className="text-[10px] text-zinc-500 font-semibold mt-0.5 uppercase tracking-wide">
                              {trade.session || 'Tokyo'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-extrabold text-zinc-100 font-mono tracking-wide text-sm">
                              {trade.pair}
                            </div>
                            {trade.entryModel && (
                              <div className="text-[10px] text-zinc-550 truncate max-w-[120px] font-semibold mt-0.5">
                                {trade.entryModel}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                              trade.direction === 'Long' ? 'bg-green-500/10 text-green-400 border border-green-500/10' : 'bg-red-500/10 text-red-500 border border-red-500/10'
                            }`}>
                              {trade.direction === 'Long' ? '↑ LONG' : '↓ SHORT'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider font-mono px-2.5 py-0.5 rounded-full border ${
                              trade.outcome === 'TP' ? 'bg-green-500/5 text-green-400 border-green-500/15' :
                              trade.outcome === 'SL' ? 'bg-red-500/5 text-red-400 border-red-500/15' :
                              trade.outcome === 'BE' ? 'bg-yellow-500/5 text-yellow-500 border-yellow-500/15' :
                              'bg-blue-500/5 text-blue-400 border-blue-500/15'
                            }`}>
                              {trade.outcome === 'TP' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              {trade.outcome === 'SL' && <XCircle className="w-3.5 h-3.5" />}
                              {trade.outcome === 'BE' && <AlertCircle className="w-3.5 h-3.5" />}
                              {trade.outcome === 'Manual' && <HelpCircle className="w-3.5 h-3.5" />}
                              {t(`hit${trade.outcome}` as any) || trade.outcome}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono font-semibold text-xs text-zinc-400">
                            {trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td className={`px-6 py-4 font-bold font-mono text-sm tracking-tight ${
                            isProfit ? 'text-green-400' : isLoss ? 'text-red-400' : 'text-zinc-500'
                          }`}>
                            {formatCurrencyValue(trade.pnl, settings)}
                          </td>
                          <td className="px-6 py-4 font-mono text-blue-400 font-bold text-xs">
                            {trade.rr || '—'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                              {(trade.tags || []).slice(0, 2).map((tg) => (
                                <span key={tg} className="text-[10px] bg-zinc-950 font-bold px-2 py-0.5 rounded border border-zinc-800 text-zinc-400">
                                  {tg}
                                </span>
                              ))}
                              {(trade.tags || []).length > 2 && (
                                <span className="text-[9px] bg-zinc-950 text-zinc-500 px-1 py-0.5 rounded">
                                  +{(trade.tags || []).length - 2}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => onOpenEditTrade(trade)}
                                className="p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-blue-500 transition-colors cursor-pointer select-none"
                                title={t('editTrade')}
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => onDeleteTrade(trade.id)}
                                className="p-2 rounded-lg bg-zinc-950 hover:bg-red-500/10 border border-zinc-800 text-zinc-400 hover:text-red-500 hover:border-red-550 transition-colors cursor-pointer select-none"
                                title={t('delete')}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Beautiful Card List View */}
              <div className="block md:hidden divide-y divide-zinc-900 px-4 py-2">
                {filteredTrades.map((trade) => {
                  const isProfit = trade.pnl > 0;
                  const isLoss = trade.pnl < 0;

                  return (
                    <div
                      key={trade.id}
                      onClick={() => onOpenTradeDetail(trade)}
                      className="py-5 space-y-4 cursor-pointer active:bg-zinc-950/20 group transition-all duration-150"
                    >
                      {/* Top row: Instrument, session + direction */}
                      <div className="flex justify-between items-center">
                        <div className="space-y-1">
                          <p className="font-black text-white font-mono tracking-wide text-base flex items-center gap-2">
                            <span>{trade.pair}</span>
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                              trade.direction === 'Long' ? 'bg-green-500/10 text-green-400 border border-green-500/10' : 'bg-red-500/10 text-red-500 border border-red-500/10'
                            }`}>
                              {trade.direction === 'Long' ? 'BUY' : 'SELL'}
                            </span>
                          </p>
                          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider font-mono">
                            {trade.date} · {trade.session || 'Tokyo'} Session
                          </p>
                        </div>

                        {/* Outcome Pill */}
                        <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest font-mono px-3 py-1 rounded-full border ${
                          trade.outcome === 'TP' ? 'bg-green-500/5 text-green-400 border-green-500/20' :
                          trade.outcome === 'SL' ? 'bg-red-500/5 text-red-400 border-red-500/20' :
                          trade.outcome === 'BE' ? 'bg-yellow-500/5 text-yellow-500 border-yellow-500/20' :
                          'bg-blue-500/5 text-blue-400 border-blue-500/20'
                        }`}>
                          {trade.outcome}
                        </span>
                      </div>

                      {/* Financial statistics grid */}
                      <div className="grid grid-cols-3 gap-3 bg-zinc-950 p-3 rounded-2xl border border-zinc-900 font-mono text-center">
                        <div>
                          <span className="text-zinc-600 block text-[9px] font-bold uppercase tracking-widest mb-1">Net P/L</span>
                          <span className={`text-xs font-black tracking-tight ${isProfit ? 'text-green-400' : isLoss ? 'text-red-400' : 'text-zinc-500'}`}>
                            {formatCurrencyValue(trade.pnl, settings)}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-600 block text-[9px] font-bold uppercase tracking-widest mb-1">Entry Price</span>
                          <span className="text-xs text-zinc-300 font-bold">
                            {trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-650 block text-[9px] font-bold uppercase tracking-widest mb-1">R:R Ratio</span>
                          <span className="text-xs text-blue-400 font-extrabold">{trade.rr || '—'}</span>
                        </div>
                      </div>

                      {/* Tool line: tags & operations action trigger footer */}
                      <div className="flex justify-between items-center" onClick={(e) => e.stopPropagation()}>
                        {/* Tags list */}
                        <div className="flex flex-wrap gap-1.5">
                          {(trade.tags || []).slice(0, 2).map((tg) => (
                            <span key={tg} className="text-[10px] bg-zinc-950 font-bold px-2.5 py-1 rounded-lg border border-zinc-900 text-zinc-400">
                              #{tg}
                            </span>
                          ))}
                        </div>

                        {/* Secondary inline trade edits trigger button */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => onOpenEditTrade(trade)}
                            className="p-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 text-zinc-400 hover:text-blue-400 transition-colors cursor-pointer"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteTrade(trade.id)}
                            className="p-2.5 rounded-xl bg-zinc-950 hover:bg-red-500/10 border border-zinc-900 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
