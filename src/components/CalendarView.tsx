import { useState } from 'react';
import { Trade, AppSettings } from '../types';
import { TRANSLATIONS, formatCurrencyValue } from '../utils';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';

interface CalendarViewProps {
  trades: Trade[];
  settings: AppSettings;
  onOpenTradeDetail: (trade: Trade) => void;
}

export default function CalendarView({ trades, settings, onOpenTradeDetail }: CalendarViewProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  const weekdayNames = settings.lang === 'id' 
    ? ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const monthNames = settings.lang === 'id'
    ? ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const now = new Date();
  const [currentYear, setCurrentYear] = useState(now.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(now.getMonth()); // 0-indexed
  const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate());

  // Navigation handlers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Helper date lists
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  // Create cell days
  const calendarCells: { day: number; isCurrentMonth: boolean; dateString: string }[] = [];

  // Prev month padding
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const padDay = daysInPrevMonth - i;
    const prevMonthIdx = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const dateString = `${prevYear}-${String(prevMonthIdx + 1).padStart(2, '0')}-${String(padDay).padStart(2, '0')}`;
    calendarCells.push({ day: padDay, isCurrentMonth: false, dateString });
  }

  // Current month days
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calendarCells.push({ day: d, isCurrentMonth: true, dateString });
  }

  // Next month padding to fill full grid rows (6 rows x 7 days)
  const remainingCells = 42 - calendarCells.length;
  for (let d = 1; d <= remainingCells; d++) {
    const nextMonthIdx = currentMonth === 11 ? 0 : currentMonth + 1;
    const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
    const dateString = `${nextYear}-${String(nextMonthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    calendarCells.push({ day: d, isCurrentMonth: false, dateString });
  }

  // Aggregate daily trade logs
  const getDailyTradesAndPnl = (dateString: string) => {
    const dayTrades = trades.filter((t) => t.date === dateString);
    const dayNetPnl = dayTrades.reduce((sum, t) => sum + t.pnl, 0);
    const wins = dayTrades.filter((t) => t.pnl > 0).length;
    const wr = dayTrades.length > 0 ? Math.round((wins / dayTrades.length) * 100) : 0;
    return {
      tradesList: dayTrades,
      netPnl: dayNetPnl,
      count: dayTrades.length,
      winRate: wr,
    };
  };

  // Extract trades for selected cell date
  const selectedDateCells = selectedDay 
    ? calendarCells.find((c) => c.isCurrentMonth && c.day === selectedDay)
    : null;

  const selectedDateString = selectedDateCells?.dateString || '';
  const { tradesList: selectedDayTrades, netPnl: selectedDayNetPnl } = getDailyTradesAndPnl(selectedDateString);

  return (
    <div className="space-y-8 animate-fadeIn" id="calendar-view">
      {/* Page Header */}
      <section className="space-y-2">
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white font-display">
          {t('calendar')}
        </h1>
        <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
          {t('calendarSub')}
        </p>
      </section>

      {/* Calendar Card layout */}
      <div className="bg-[#0a0a0c] border border-zinc-900 rounded-3xl md:rounded-[2.5rem] p-3 sm:p-6 md:p-8 shadow-2xl relative overflow-hidden transition-all duration-300">
        <div className="relative z-10 space-y-6">
          
          {/* Header navigation bar */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-zinc-900 pb-5">
            <div className="flex items-center gap-4 bg-zinc-950 px-4 py-2 rounded-2xl border border-zinc-900 w-full sm:w-auto justify-between sm:justify-start">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors pointer-cursor"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-sm md:text-base font-bold text-white min-w-[120px] md:min-w-[140px] text-center font-display">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors pointer-cursor"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Micro Legended Indicators */}
            <div className="flex gap-4 text-[11px] md:text-xs font-semibold text-zinc-400 justify-center w-full sm:w-auto">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-green-500/20 rounded border border-green-500/30" />
                <span>{t('profit')}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-red-500/20 rounded border border-red-500/30" />
                <span>{t('loss')}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-yellow-500/15 rounded border border-yellow-500/30" />
                <span>{t('even')}</span>
              </span>
            </div>
          </div>

          {/* Grid setup */}
          <div className="grid grid-cols-7 gap-1 md:gap-2">
            {/* Week Titles */}
            {weekdayNames.map((name) => (
              <div
                key={name}
                className="text-center text-[10px] xs:text-xs font-black text-zinc-400 uppercase tracking-widest py-1 font-mono"
              >
                {name}
              </div>
            ))}

            {/* Interactive Day Cells */}
            {calendarCells.map(({ day, isCurrentMonth, dateString }, idx) => {
              const { netPnl, count, winRate } = getDailyTradesAndPnl(dateString);
              const isSelected = isCurrentMonth && selectedDay === day;
              
              // Dynamic CSS classes for color styling
              let cellColorClass = 'hover:bg-zinc-950/60 border-transparent';
              let textPnlColor = 'text-zinc-500';

              if (count > 0) {
                if (netPnl > 0) {
                  cellColorClass = 'bg-green-500/5 hover:bg-green-500/10 border-green-500/10 shadow-sm';
                  textPnlColor = 'text-green-400';
                } else if (netPnl < 0) {
                  cellColorClass = 'bg-red-500/5 hover:bg-red-500/10 border-red-500/10';
                  textPnlColor = 'text-red-400';
                } else {
                  cellColorClass = 'bg-yellow-500/5 hover:bg-yellow-500/10 border-yellow-500/10';
                  textPnlColor = 'text-yellow-550';
                }
              }

              // Dim cells not belonging to current viewing month
              const opacityClass = isCurrentMonth ? 'opacity-100' : 'opacity-20 pointer-events-none';

              return (
                <div
                  key={`${dateString}-${idx}`}
                  onClick={() => isCurrentMonth && setSelectedDay(day)}
                  className={`min-h-[82px] xs:min-h-[94px] sm:min-h-[114px] md:min-h-[132px] lg:min-h-[142px] px-1 py-1.5 xs:p-2 sm:p-2.5 md:p-3 flex flex-col justify-between rounded-xl md:rounded-2xl border transition-all duration-300 cursor-pointer ${cellColorClass} ${opacityClass} ${
                    isSelected ? 'ring-2 ring-blue-500 bg-zinc-950/90 border-blue-500 shadow-lg shadow-blue-500/10' : ''
                  }`}
                >
                  {/* Day marker */}
                  <div className="flex justify-between items-center font-mono">
                    <span className={`text-[9.5px] xs:text-xs sm:text-sm md:text-base font-black ${isSelected ? 'text-blue-400' : 'text-zinc-200'}`}>
                      {day}
                    </span>
                    {count > 0 && (
                      <span className="text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] bg-zinc-950/90 text-zinc-400 font-extrabold px-1 py-[1.5px] rounded border border-zinc-900 leading-none shadow-inner scale-[0.85] xs:scale-100 origin-right">
                        {count}T
                      </span>
                    )}
                  </div>

                  {/* Profit indicator & daily Win-rate badge / PnL text - aligned and padded cleanly */}
                  {count > 0 ? (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mt-auto pt-0.5 sm:pt-1.5 sm:border-t sm:border-zinc-900/30 w-full overflow-hidden">
                      {/* Win Rate label */}
                      <span className={`inline-block text-[7.5px] xs:text-[8.5px] sm:text-[9.5px] md:text-[10px] lg:text-[11px] font-mono font-extrabold px-1 py-[1.5px] sm:py-0.5 rounded leading-none select-none tracking-tighter whitespace-nowrap truncate w-fit ${
                        netPnl > 0 ? 'bg-green-500/10 text-green-400 border border-green-500/5' :
                        netPnl < 0 ? 'bg-red-500/10 text-red-500 border border-red-500/5' :
                        'bg-yellow-500/10 text-yellow-500 border border-yellow-500/5'
                      }`}>
                        {winRate}%<span className="hidden sm:inline font-bold opacity-80 text-[8px] lg:text-[9px] ml-0.5">WR</span>
                      </span>

                      {/* Compact, responsive PnL text */}
                      <div className={`font-mono text-[8px] xs:text-[9.5px] sm:text-xs md:text-sm font-black truncate tracking-tighter sm:tracking-tight text-left sm:text-right ${textPnlColor}`}>
                        {netPnl !== 0 
                          ? (netPnl > 0 ? '+' : '-') + (() => {
                              if (settings.currency === 'IDR') {
                                const absVal = Math.abs(netPnl) * settings.usdIdrRate;
                                if (absVal >= 1000000000) {
                                  // Over 1 Billion IDR is a Billion ("M" for Miliar in Indonesian)
                                  return `Rp ${(absVal / 1000000000).toFixed(1).replace('.0', '')}M`;
                                } else if (absVal >= 1000000) {
                                  // Over 1 Million IDR is a Million ("Jt" for Juta in Indonesian)
                                  return `Rp ${(absVal / 1000000).toFixed(1).replace('.0', '')}Jt`;
                                } else if (absVal >= 1000) {
                                  return `Rp ${Math.round(absVal / 1000)}k`;
                                }
                                return `Rp ${Math.round(absVal)}`;
                              } else {
                                const formatted = formatCurrencyValue(Math.abs(netPnl), settings).replace(/^-/, '');
                                return settings.currency === 'USD' ? formatted.split('.')[0] : formatted;
                              }
                            })()
                          : (settings.currency === 'IDR' ? 'Rp 0' : '0.00')
                        }
                      </div>
                    </div>
                  ) : (
                    <div className="flex-grow" />
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* Selected Day Audit Details section */}
      <div className="bg-[#0a0a0c] border border-zinc-900 rounded-[2rem] overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-zinc-900 flex justify-between items-center">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest font-mono">
            {selectedDay 
              ? `${t('date')}: ${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
              : t('selectDay')
            }
          </h3>
          {selectedDayTrades.length > 0 && (
            <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full ${
              selectedDayNetPnl >= 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'
            }`}>
              Net: {formatCurrencyValue(selectedDayNetPnl, settings)}
            </span>
          )}
        </div>

        {/* Selected day audit table */}
        <div className="overflow-x-auto">
          {selectedDayTrades.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 font-sans">
              <HelpCircle className="w-8 h-8 text-zinc-600 mx-auto mb-2.5" />
              <span>{t('noTradesFound')}</span>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-850">
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('pair')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('direction')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('outcome')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">{t('entryPrice')}</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">P/L</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono">R:R</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/40">
                {selectedDayTrades.map((trade) => {
                  const isProfit = trade.pnl > 0;
                  const isLoss = trade.pnl < 0;

                  return (
                    <tr
                      key={trade.id}
                      onClick={() => onOpenTradeDetail(trade)}
                      className="hover:bg-zinc-950/40 cursor-pointer transition-colors duration-200"
                    >
                      <td className="px-6 py-4 font-bold text-zinc-100 font-mono text-sm tracking-wide">
                        {trade.pair}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md ${
                          trade.direction === 'Long' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-500'
                        }`}>
                          {trade.direction === 'Long' ? '↑ Long' : '↓ Short'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider font-mono px-2.5 py-0.5 rounded-full border ${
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
                      <td className={`px-6 py-4 font-bold font-mono text-sm ${
                        isProfit ? 'text-green-400' : isLoss ? 'text-red-400' : 'text-zinc-500'
                      }`}>
                        {formatCurrencyValue(trade.pnl, settings)}
                      </td>
                      <td className="px-6 py-4 font-mono text-blue-400 font-bold text-xs">
                        {trade.rr || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
