import { Trade, AppSettings } from '../types';
import { TRANSLATIONS, formatCurrencyValue } from '../utils';
import { X, Calendar, Edit, Trash2, Tag, ShieldCheck, CheckCircle2, XCircle, AlertCircle, HelpCircle, FileText } from 'lucide-react';

interface TradeDetailModalProps {
  trade: Trade;
  settings: AppSettings;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function TradeDetailModal({
  trade,
  settings,
  onClose,
  onEdit,
  onDelete,
}: TradeDetailModalProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <div className="absolute inset-0 bg-zinc-950/85 backdrop-blur-md" onClick={onClose} />

      {/* Detail card */}
      <div className="relative w-full max-w-2xl bg-zinc-900 rounded-3xl md:rounded-[2.5rem] border border-zinc-800 shadow-2xl p-4 sm:p-6 md:p-8 animate-fadeIn max-h-[92vh] sm:max-h-[85vh] overflow-y-auto space-y-6">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white transition-colors cursor-pointer p-2 rounded-lg hover:bg-zinc-850"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-4 border-b border-zinc-850 pb-5">
          {/* Circle icon for Long/Short */}
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border font-mono font-bold text-lg ${
            trade.direction === 'Long'
              ? 'bg-green-500/10 border-green-500/20 text-green-400'
              : 'bg-red-500/10 border-red-500/20 text-red-500'
          }`}>
            {trade.direction === 'Long' ? '↑ LN' : '↓ SH'}
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-extrabold text-white font-mono tracking-wide flex items-center gap-2">
              {trade.pair}
              <span className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded border ${
                trade.outcome === 'TP' ? 'bg-green-500/5 text-green-400 border-green-500/20' :
                trade.outcome === 'SL' ? 'bg-red-500/5 text-red-400 border-red-500/20' :
                trade.outcome === 'BE' ? 'bg-yellow-500/5 text-yellow-500 border-yellow-500/20' :
                'bg-blue-500/5 text-blue-400 border-blue-500/20'
              }`}>
                {trade.outcome}
              </span>
            </h3>
            <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-zinc-500 uppercase font-mono">
              <Calendar className="w-3.5 h-3.5 text-zinc-650" />
              <span>{trade.date}</span>
              <span>•</span>
              <span>{trade.session || 'Tokyo'}</span>
              <span>•</span>
              <span>{trade.timeframe || 'M15'}</span>
            </div>
          </div>
        </div>

        {/* Core Financial parameters metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Realized cash change */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">Realized P&L</span>
            <span className={`text-lg font-mono font-bold block mt-1 ${trade.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatCurrencyValue(trade.pnl, settings)}
            </span>
          </div>

          {/* Sizing lot size */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">Lot / Contracts Sizing</span>
            <span className="text-lg font-mono font-bold text-zinc-200 block mt-1">
              {trade.lotSize || 1.0} Lots
            </span>
          </div>

          {/* Capital entry exchange price */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">Entry Price</span>
            <span className="text-lg font-mono font-bold text-zinc-200 block mt-1">
              {trade.entryPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Risk to Rewards target ratio */}
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-850">
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest font-mono block">R:R Ratio</span>
            <span className="text-lg font-mono font-bold text-blue-400 block mt-1">
              {trade.rr || '—'}
            </span>
          </div>
        </div>

        {/* Context parameters details info */}
        {trade.entryModel && (
          <div className="bg-zinc-950/60 p-4 rounded-xl border border-zinc-853 flex items-start gap-3">
            <FileText className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-zinc-400 uppercase tracking-wide font-mono">Entry Setup / Catalyst Model</h5>
              <p className="text-xs text-zinc-300 font-semibold mt-1">{trade.entryModel}</p>
            </div>
          </div>
        )}

        {/* Journal Notes observancies */}
        <div className="space-y-1.5">
          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
            {t('notes')}
          </h4>
          <div className="bg-zinc-950 rounded-2xl p-4 md:p-5 border border-zinc-850 text-xs text-zinc-350 leading-relaxed font-sans font-medium whitespace-pre-wrap">
            {trade.note || 'No notes specified for this trade execution block. Keep track of emotional discipline and strategy rules by logging journals.'}
          </div>
        </div>

        {/* User tag list */}
        {(trade.tags || []).length > 0 && (
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
              Labels & Metadata Tags
            </h4>
            <div className="flex flex-wrap gap-2">
              {trade.tags?.map((tg) => (
                <span
                  key={tg}
                  className="bg-zinc-950 text-zinc-300 text-[10px] font-extrabold px-3 py-1 rounded border border-zinc-850 font-mono flex items-center gap-1.5"
                >
                  <Tag className="w-3 h-3 text-blue-500" />
                  {tg}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Large screen layout image chart */}
        {trade.screenshot && (
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
              Associated chart screenshot
            </h4>
            <div className="rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 text-zinc-600 shadow-inner max-h-[220px] relative group/photo">
              <img
                src={trade.screenshot}
                alt="Trade Execution Screenshot Chart"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover/photo:scale-105 transition-transform duration-500"
              />
              <a
                href={trade.screenshot}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 bg-black/60 opacity-0 group-hover/photo:opacity-100 flex items-center justify-center text-xs font-bold font-sans text-white transition-opacity tracking-wider uppercase"
              >
                Open Original Image ↗
              </a>
            </div>
          </div>
        )}

        {/* Footer toolbar actions (Edit & Delete buttons) */}
        <div className="flex gap-4 border-t border-zinc-850 pt-5 self-stretch">
          <button
            onClick={() => {
              onEdit();
              onClose();
            }}
            className="flex-1 py-3 px-5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 pointer-cursor active:scale-95 border border-zinc-750"
          >
            <Edit className="w-4 h-4" />
            <span>{t('editTrade')}</span>
          </button>
          
          <button
            onClick={() => {
              onDelete();
              onClose();
            }}
            className="flex-1 py-3 px-5 rounded-full bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 hover:border-red-505 text-red-400 hover:text-red-550 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 pointer-cursor active:scale-95 text-center"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>{t('delete')}</span>
          </button>
        </div>

        {/* Secured shield disclaimer */}
        <div className="flex items-center gap-2 text-[10px] text-zinc-650 justify-center font-mono select-none pt-2 font-medium">
          <ShieldCheck className="w-4 h-4 text-zinc-700 shrink-0" />
          <span>Xitrade Ledger Seal · Encrypted inside local browser</span>
        </div>
      </div>
    </div>
  );
}
