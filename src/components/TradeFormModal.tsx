import React, { useState, useEffect, useRef } from 'react';
import { Trade, AppSettings } from '../types';
import { TRANSLATIONS } from '../utils';
import { X, Calendar, DollarSign, Image as ImageIcon, Sparkles, Tag, Check, RefreshCw } from 'lucide-react';

interface TradeFormModalProps {
  tradeToEdit?: Trade | null;
  settings: AppSettings;
  onClose: () => void;
  onSaveTrade: (trade: Trade) => void;
}

const COMMON_INSTRUMENTS = ['XAUUSD', 'BTCUSDT', 'EURUSD', 'NAS100', 'GBPUSD', 'USOIL', 'ETHUSD'];
const TIMEFRAME_OPTIONS = ['M1', 'M5', 'M15', 'H1', 'H4', 'D1'];
const SESSION_OPTIONS = ['London', 'New York', 'Tokyo', 'Sydney'];
const OUTCOME_OPTIONS = ['TP', 'SL', 'BE', 'Manual'] as const;
const DIRECTION_OPTIONS = ['Long', 'Short'] as const;

interface FormDropdownProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
}

function FormDropdown({ label, value, onChange, options }: FormDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="space-y-1.5 relative">
      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono select-none">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-zinc-950 hover:bg-zinc-900 text-left text-zinc-150 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-semibold flex justify-between items-center outline-none cursor-pointer select-none"
      >
        <span>{value}</span>
        <span className={`text-[8px] text-zinc-500 transition-transform duration-350 ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <ul className="absolute top-full left-0 right-0 mt-1 bg-zinc-950 border border-zinc-800 rounded-xl py-1 z-55 shadow-2xl max-h-56 overflow-y-auto select-none">
            {options.map((opt) => (
              <li key={opt}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-blue-600/15 hover:text-blue-400 transition-colors ${
                    opt === value ? 'text-blue-400 bg-blue-500/5 font-bold' : 'text-zinc-400'
                  }`}
                >
                  {opt}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default function TradeFormModal({
  tradeToEdit,
  settings,
  onClose,
  onSaveTrade,
}: TradeFormModalProps) {
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[settings.lang][key] || TRANSLATIONS['en'][key] || key;
  const isEditing = !!tradeToEdit;

  // Active form state variables
  const [date, setDate] = useState(() => {
    if (tradeToEdit) return tradeToEdit.date;
    return new Date().toISOString().split('T')[0];
  });
  const [pair, setPair] = useState(tradeToEdit?.pair || 'XAUUSD');
  const [direction, setDirection] = useState<'Long' | 'Short'>(tradeToEdit?.direction || 'Long');
  const [outcome, setOutcome] = useState<'TP' | 'SL' | 'BE' | 'Manual'>(tradeToEdit?.outcome || 'TP');
  const [entryPrice, setEntryPrice] = useState(tradeToEdit?.entryPrice?.toString() || '');
  const [pnl, setPnl] = useState(tradeToEdit?.pnl?.toString() || '');
  const [lotSize, setLotSize] = useState(tradeToEdit?.lotSize?.toString() || '');
  const [rr, setRr] = useState(tradeToEdit?.rr || '1:2');
  const [session, setSession] = useState(tradeToEdit?.session || 'New York');
  const [timeframe, setTimeframe] = useState(tradeToEdit?.timeframe || 'M15');
  const [entryModel, setEntryModel] = useState(tradeToEdit?.entryModel || '');
  const [note, setNote] = useState(tradeToEdit?.note || '');
  
  // Tags listing
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(tradeToEdit?.tags || []);
  
  // Screenshots (Base64 string storage representation)
  const [screenshot, setScreenshot] = useState<string>(tradeToEdit?.screenshot || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Unsaved Draft notifications
  const [draftRestored, setDraftRestored] = useState(false);
  const [hasDraftInStorage, setHasDraftInStorage] = useState(false);

  // 1. Check for unsaved draft in localStorage on mount
  useEffect(() => {
    if (isEditing) return; // Never overwrite edit forms with random drafts
    const savedDraft = localStorage.getItem('xitrade_journal_draft');
    if (savedDraft) {
      setHasDraftInStorage(true);
    }
  }, [isEditing]);

  // 2. Auto-save draft changes to localStorage for safety
  useEffect(() => {
    if (isEditing) return; // Don't cache edit states as standard blank user drafts
    const draftData = {
      date, pair, direction, outcome, entryPrice, pnl, lotSize, rr, session, timeframe, entryModel, note, tags, screenshot
    };
    const timer = setTimeout(() => {
      localStorage.setItem('xitrade_journal_draft', JSON.stringify(draftData));
    }, 1000);
    return () => clearTimeout(timer);
  }, [date, pair, direction, outcome, entryPrice, pnl, lotSize, rr, session, timeframe, entryModel, note, tags, screenshot, isEditing]);

  // Restore Draft handler
  const handleRestoreDraft = () => {
    try {
      const saved = localStorage.getItem('xitrade_journal_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        setDate(parsed.date || '');
        setPair(parsed.pair || 'XAUUSD');
        setDirection(parsed.direction || 'Long');
        setOutcome(parsed.outcome || 'TP');
        setEntryPrice(parsed.entryPrice || '');
        setPnl(parsed.pnl || '');
        setLotSize(parsed.lotSize || '');
        setRr(parsed.rr || '1:2');
        setSession(parsed.session || 'New York');
        setTimeframe(parsed.timeframe || 'M15');
        setEntryModel(parsed.entryModel || '');
        setNote(parsed.note || '');
        setTags(parsed.tags || []);
        setScreenshot(parsed.screenshot || '');
        setDraftRestored(true);
      }
    } catch (e) {
      console.error('Error restoring state parameters: ', e);
    }
    setHasDraftInStorage(false);
  };

  // Toss current Draft
  const handleDiscardDraft = () => {
    localStorage.removeItem('xitrade_journal_draft');
    setHasDraftInStorage(false);
  };

  // Tag helper keyboards
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const norm = tagInput.trim().toLowerCase();
      if (norm && !tags.includes(norm)) {
        setTags([...tags, norm]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setTags(tags.filter((_, idx) => idx !== indexToRemove));
  };

  // Screenshot Upload Handler
  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Hotlink simulated demo screenshots if no asset supplied
  const handleGenerateMockScreenshot = () => {
    // Generates a mock trading chart layout base
    const num = Math.floor(Math.random() * 4) + 1;
    const mockURLs = [
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1642390061910-0f7121faf1b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1621243804936-775306a8f2e3?auto=format&fit=crop&w=800&q=80'
    ];
    setScreenshot(mockURLs[num - 1]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Standard safety valuations
    const parsedEntryPrice = parseFloat(entryPrice);
    const parsedPnl = parseFloat(pnl);
    const parsedLotSize = parseFloat(lotSize) || 1;

    if (isNaN(parsedEntryPrice) || parsedEntryPrice <= 0) {
      alert('Please input a valid trade entry price.');
      return;
    }

    if (isNaN(parsedPnl)) {
      alert('Please fill the realized profit or loss index.');
      return;
    }

    const tradeRecord: Trade = {
      id: tradeToEdit?.id || Math.random().toString(36).substring(2, 11),
      date,
      pair: pair.toUpperCase().trim(),
      direction,
      outcome,
      entryPrice: parsedEntryPrice,
      pnl: parsedPnl,
      lotSize: parsedLotSize,
      rr,
      session,
      timeframe,
      entryModel: entryModel.trim(),
      note: note.trim(),
      tags,
      screenshot: screenshot || undefined,
    };

    onSaveTrade(tradeRecord);
    
    // Wipe draft on success
    if (!isEditing) {
      localStorage.removeItem('xitrade_journal_draft');
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-zinc-950/85 backdrop-blur-md" onClick={onClose} />

      {/* Main container */}
      <div className="relative w-full max-w-3xl bg-zinc-900 rounded-3xl md:rounded-[2.5rem] border border-zinc-800 shadow-2xl overflow-hidden p-4 sm:p-6 md:p-8 animate-fadeIn max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        
        {/* Header toolbar */}
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4 mb-6">
          <div>
            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest font-mono">
              {isEditing ? 'Ledger Modification' : 'Order Entry Dispatch'}
            </p>
            <h3 className="text-xl font-bold text-white font-display">
              {isEditing ? t('editTrade') : t('addTrade')}
            </h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-850 text-zinc-400 hover:text-white transition-all cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Draft Notice Overlay */}
        {hasDraftInStorage && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6 animate-pulse">
            <div className="space-y-1">
              <h5 className="text-xs font-bold text-yellow-550 uppercase tracking-wider font-mono">⚠️ {t('draftFound')}</h5>
              <p className="text-[11px] text-zinc-400 leading-normal">{t('draftMsg')}</p>
            </div>
            <div className="flex gap-2 self-stretch sm:self-center">
              <button
                onClick={handleDiscardDraft}
                className="flex-1 sm:flex-none px-4 py-1.5 rounded-lg bg-zinc-850 hover:bg-zinc-805 text-[10px] font-bold uppercase text-zinc-400 hover:text-white transition-colors"
              >
                {t('startNew')}
              </button>
              <button
                onClick={handleRestoreDraft}
                className="flex-1 sm:flex-none px-4 py-1.5 rounded-lg bg-yellow-500 text-zinc-950 text-[10px] font-bold uppercase transition-transform hover:scale-95"
              >
                {t('continueDraft')}
              </button>
            </div>
          </div>
        )}

        {draftRestored && (
          <div className="bg-blue-600/15 border border-blue-500/25 rounded-xl p-3 text-xs font-bold text-blue-400 mb-6 flex items-center gap-2">
            <Check className="w-4 h-4 text-blue-500" />
            <span>Draft trade parameters loaded successfully!</span>
          </div>
        )}

        {/* Main form schema */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Left side: Essential financial values */}
            <div className="space-y-4">
              
              {/* Row 1: Date & Pair */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('date')}
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      required
                      className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pb-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('pair')}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    className="w-full uppercase bg-zinc-950 text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-bold font-mono focus:ring-1 focus:ring-blue-500 outline-none placeholder-zinc-700"
                    placeholder="e.g. BTCUSDT"
                    value={pair}
                    onChange={(e) => setPair(e.target.value)}
                  />
                </div>
              </div>

              {/* Quick pair chips selection to streamline log inputs */}
              <div className="flex flex-wrap gap-1.5">
                {COMMON_INSTRUMENTS.map((inst) => (
                  <button
                    key={inst}
                    type="button"
                    onClick={() => setPair(inst)}
                    className={`px-2.5 py-1 rounded text-[10px] font-bold font-mono transition-colors ${
                      pair.toUpperCase() === inst 
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20' 
                        : 'bg-zinc-950 text-zinc-500 hover:text-zinc-300 border border-zinc-850'
                    }`}
                  >
                    {inst}
                  </button>
                ))}
              </div>

              {/* Row 2: Direction Switch & Outcome Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('direction')}
                  </label>
                  <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800 gap-1">
                    {DIRECTION_OPTIONS.map((dir) => (
                      <button
                        key={dir}
                        type="button"
                        onClick={() => setDirection(dir)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all select-none ${
                          direction === dir 
                            ? (dir === 'Long' ? 'bg-green-600 text-white shadow' : 'bg-red-600 text-white shadow')
                            : 'text-zinc-500 hover:text-zinc-350'
                        }`}
                      >
                        {dir}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('outcome')}
                  </label>
                  <div className="grid grid-cols-4 bg-zinc-950 p-1 rounded-xl border border-zinc-900 gap-1 text-center">
                    {OUTCOME_OPTIONS.map((out) => (
                      <button
                        key={out}
                        type="button"
                        onClick={() => setOutcome(out)}
                        className={`py-1.5 rounded-md text-[10px] font-bold uppercase transition-all ${
                          outcome === out 
                            ? (out === 'TP' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                               out === 'SL' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                               out === 'BE' ? 'bg-yellow-500/10 text-yellow-500' :
                               'bg-blue-500/10 text-blue-400')
                            : 'text-zinc-500 hover:text-zinc-350'
                        }`}
                      >
                        {out}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 3: Entry price & Net P/L */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('entryPrice')}
                  </label>
                  <div className="relative">
                    <span className="text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold">$</span>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="0.00"
                      className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl pl-7 pr-3 py-2.5 text-xs font-mono font-semibold focus:ring-1 focus:ring-blue-500 outline-none"
                      value={entryPrice}
                      onChange={(e) => setEntryPrice(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('pnl')}
                  </label>
                  <div className="relative">
                    <span className="text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold">$</span>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="e.g. -150 or 420"
                      className={`w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-7 pr-3 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-blue-500 outline-none ${
                        parseFloat(pnl) > 0 ? 'text-green-400' : parseFloat(pnl) < 0 ? 'text-red-400' : 'text-zinc-200'
                      }`}
                      value={pnl}
                      onChange={(e) => setPnl(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Row 4: Lot Size & Risk-reward parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('lotSize')}
                  </label>
                  <input
                    type="number"
                    step="any"
                    placeholder="1.0"
                    className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-mono font-semibold focus:ring-1 focus:ring-blue-500 outline-none"
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    {t('riskReward')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1:2 or 1:3.5"
                    className="w-full bg-zinc-950 text-white border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-blue-500 outline-none"
                    value={rr}
                    onChange={(e) => setRr(e.target.value)}
                  />
                </div>
              </div>

              {/* RiskReward Chips suggestions */}
              <div className="flex gap-1.5">
                {['1:1', '1:1.5', '1:2', '1:3', '1:5'].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setRr(chip)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                      rr === chip 
                        ? 'bg-blue-600/25 text-blue-400 font-bold' 
                        : 'bg-zinc-950 text-zinc-500 hover:text-zinc-350'
                    }`}
                  >
                    r:{chip.replace('1:', '')}
                  </button>
                ))}
              </div>

            </div>

            {/* Right side: Trading context & screenshots */}
            <div className="space-y-4">
              
              {/* Row 4: Customized Session & Timeframe Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormDropdown
                  label={t('session')}
                  value={session}
                  onChange={setSession}
                  options={SESSION_OPTIONS}
                />
                <FormDropdown
                  label="Timeframe"
                  value={timeframe}
                  onChange={setTimeframe}
                  options={TIMEFRAME_OPTIONS}
                />
              </div>

              {/* Entry setup model description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                  {t('entryModel')}
                </label>
                <input
                  type="text"
                  placeholder="e.g. liquidity-sweep, fvg-retracement"
                  className="w-full bg-zinc-950 text-zinc-150 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-blue-500 font-sans"
                  value={entryModel}
                  onChange={(e) => setEntryModel(e.target.value)}
                />
              </div>

              {/* Custom tags selector with typing keys */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                  {t('tags')} <span className="text-[9px] text-zinc-550">({t('optional')})</span>
                </label>
                <input
                  type="text"
                  placeholder={t('tagsPlaceholder')}
                  className="w-full bg-zinc-950 text-zinc-150 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-semibold outline-none focus:ring-1 focus:ring-blue-500"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                />
                
                {/* Active tag list row */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag, idx) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 bg-zinc-950 text-zinc-300 text-[10px] font-bold px-2 py-0.5 rounded border border-zinc-850"
                    >
                      <span>🏷️ {tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(idx)}
                        className="text-red-400 hover:text-red-500 font-bold ml-0.5 font-sans"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Graphical screenshot component */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                  {t('screenshot')}
                </label>
                
                <div className="border border-dashed border-zinc-800 bg-zinc-950 p-4 rounded-xl text-center space-y-3 flex flex-col items-center justify-center min-h-[110px] relative hover:border-zinc-700 transition-colors">
                  {screenshot ? (
                    <div className="w-full relative h-20 rounded overflow-hidden">
                      <img src={screenshot} alt="Screenshot Draft" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setScreenshot('')}
                        className="absolute top-1 right-1 p-1 rounded-md bg-zinc-950/80 hover:bg-zinc-950 text-red-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1 pointer-click" onClick={() => fileInputRef.current?.click()}>
                      <ImageIcon className="w-6 h-6 text-zinc-600 mx-auto" />
                      <p className="text-[10px] text-zinc-400 font-semibold">{t('uploadHint')}</p>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleScreenshotChange}
                  />

                  {/* Mock Screenshot button generator */}
                  {!screenshot && (
                    <button
                      type="button"
                      onClick={handleGenerateMockScreenshot}
                      className="px-2.5 py-1 rounded bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/10 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all mx-auto pointer-cursor active:scale-95"
                    >
                      <Sparkles className="w-3 h-3 text-blue-500" />
                      Generate Mock Chart
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Journal Note block takes full size width */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
              {t('notes')}
            </label>
            <textarea
              rows={3}
              placeholder="Record exact entry catalysts, mindset check, psychological biases or lessons acquired from this execution."
              className="w-full bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-xl px-4 py-3 text-xs leading-relaxed focus:ring-1 focus:ring-blue-500 outline-none"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {/* Execute confirmation buttons */}
          <div className="flex gap-4 border-t border-zinc-800/80 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-full bg-zinc-800 hover:bg-zinc-705 text-zinc-350 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer text-center select-none active:scale-95 border border-zinc-750"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs uppercase tracking-widest transition-all cursor-pointer text-center select-none shadow-lg shadow-blue-500/15 active:scale-95"
            >
              {isEditing ? t('saveTrade') : t('addTrade')}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
