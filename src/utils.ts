import { Trade, AppSettings } from './types';

// Bilingual translations map
export const TRANSLATIONS = {
  en: {
    tradingJournal: 'Trading Journal',
    dashboard: 'Dashboard',
    dashSub: 'Overview of your trading performance',
    tradeLog: 'Trade Log',
    tradeLogSub: 'All your trade executions in one single place',
    calendar: 'Calendar',
    calendarSub: 'Visual daily trading results overview',
    statistics: 'Statistics',
    statsSub: 'Deep analytical reports of your trading edge',
    settings: 'Settings',
    settingsSub: 'Configure your profile, currency, and local database',
    
    // Stats labels
    totalPL: 'Total Net P&L',
    winRate: 'Win Rate',
    profitFactor: 'Profit Factor',
    expectancy: 'Expectancy',
    avgWin: 'Avg Win',
    avgLoss: 'Avg Loss',
    avgRR: 'Avg R:R',
    maxDrawdown: 'Max Drawdown',
    winStreak: 'Win Streak',
    lossStreak: 'Loss Streak',
    totalTrades: 'Total Trades',
    winsText: 'Wins',
    lossesText: 'Losses',
    beText: 'Breakevens',
    
    // Table/Forms
    addTrade: 'Add Trade',
    editTrade: 'Edit Trade',
    saveTrade: 'Save Trade',
    delete: 'Delete',
    cancel: 'Cancel',
    close: 'Close',
    date: 'Date',
    pair: 'Pair / Asset',
    direction: 'Direction',
    dir: 'Dir',
    outcome: 'Outcome',
    entryPrice: 'Entry Price',
    pnl: 'Realized P&L',
    lotSize: 'Lot Size / Contract Qty',
    riskReward: 'Risk to Reward (R:R)',
    customRR: 'Custom R:R Ratio',
    session: 'Trader Session',
    timeframe: 'Primary Timeframe',
    entryModel: 'Setup / Entry Model',
    notes: 'Journal Notes & Observations',
    tags: 'Labels / Tags',
    tagsPlaceholder: 'e.g. liquidity-sweep, fvg-retest (Enter)',
    screenshot: 'Chart Screenshot',
    uploadHint: 'Click to upload, drag & drop, or paste (Ctrl+V)',
    optional: 'optional',
    actions: 'Actions',
    searchPlaceholder: 'Search by pair, setup entry model, notes, or tags...',
    
    // Outcomes
    hitTP: 'Hit TP',
    hitSL: 'Hit SL',
    breakEven: 'Break Even',
    manualClose: 'Manual Close',
    
    // Directions
    long: 'Long',
    short: 'Short',
    
    // Analytics
    plByMonth: 'P/L by Month',
    plByDay: 'P/L by Day of the Week',
    outcomeBreakdown: 'Outcome Breakdown',
    plDistribution: 'P/L Size Distribution',
    streakAnalysis: 'Streak & Drawdown Analysis',
    pairWinrate: 'Win Rate by Pair',
    bestWorstPairs: 'Best / Worst Pairs',
    tagPerformance: 'Label/Tag Efficacy Performance',
    bestWinStreak: 'Best Win Streak',
    worstLossStreak: 'Worst Loss Streak',
    currentStreak: 'Current Streak',
    noStreak: 'No current streak',
    noTradesYet: 'No trades logged. Click "+ Add Trade" to log your first trade!',
    noTradesFound: 'No trades match current filters.',
    noDataYet: 'Inadequate trade statistics recorded yet.',
    noTagsYet: 'No tags used yet.',
    
    // Alerts/Toasts
    tradeAdded: 'Trade logged successfully!',
    tradeUpdated: 'Trade updated successfully!',
    tradeDeleted: 'Trade deleted successfully!',
    confirmDeleteTitle: 'Delete Trade Execution?',
    confirmDeleteMsg: 'This action is irreversible and will permanently wipe this trade from your local browser ledger.',
    dontShowAgain: "Don't show this confirmation again",
    draftFound: 'Unsaved Draft Found',
    draftMsg: 'You have a pending unsaved trade log draft. Would you like to restore it or start fresh?',
    startNew: 'Start Fresh',
    continueDraft: 'Restore Draft',
    
    // Calendar labels
    selectDay: 'Select a calendar day to audit trades',
    profit: 'Profit Day',
    loss: 'Loss Day',
    even: 'Breakeven / Off Day',
    
    // Settings labels
    profileSettings: 'Trader Profile Configuration',
    accountLevel: 'Trade Style',
    dailyProfitGoal: 'Daily Profit Target (USD)',
    dailyProfitGoalSub: 'Set your daily net target in USD. This helps you monitor your daily milestone progress.',
    ledgerManagement: 'Ledger Management',
    ledgerSub: 'Inject cash or reset your internal zero-knowledge browser holdings.',
    displayCurrency: 'Display Currency',
    displayCurrencySub: 'Toggle display in USD ($) or Indonesian Rupiah (Rp)',
    usdRateLabel: 'Manual Exchange Rate (1 USD = )',
    usdRateSub: 'Enter custom USD to IDR rate to recalculate net portfolios instantly.',
    restoreDefaults: 'Restore Default Trade Logs',
    restoreWarning: 'Caution: This will reset your journal base to factory-loaded initial trades.',
    sandboxShield: '100% Secure Local Encrypted Storage',
    sandboxSub: 'All logged trades, uploaded charts, and monetary parameters are saved securely and strictly inside your local browser storage. No server-side tracking or external data exposure of your trading strategies.',
    verifySave: 'Verify & Save Settings',
    interfaceLang: 'Interface Language',
    interfaceLangSub: 'Switch current system language display format instantly.',
    allDirections: 'All Directions',
    allOutcomes: 'All Outcomes',
    allTags: 'All Labels / Tags',
    recentTrades: 'Recent Trade Executions',
    viewAll: 'View All Logs',
    winRateByPair: 'Win Rate by Trading Instrument',
    day: 'Day',
    week: 'Week',
    month: 'Month',
    year: 'Year',
    all: 'All Logs',
    tradesText: 'Trades'
  },
  id: {
    tradingJournal: 'Jurnal Trading',
    dashboard: 'Dasbor',
    dashSub: 'Ringkasan performa trading harian Anda',
    tradeLog: 'Log Trading',
    tradeLogSub: 'Semua eksekusi transaksi Anda dalam satu tempat',
    calendar: 'Kalender',
    calendarSub: 'Ikhtisar visual dari hasil trading harian',
    statistics: 'Statistik',
    statsSub: 'Analitik mendalam mengenai keunggulan trading Anda',
    settings: 'Pengaturan',
    settingsSub: 'Atur profil, opsi mata uang, dan database lokal Anda',
    
    // Stats labels
    totalPL: 'Total P&L Bersih',
    winRate: 'Win Rate',
    profitFactor: 'Profit Factor',
    expectancy: 'Ekspektansi',
    avgWin: 'Rata-rata Menang',
    avgLoss: 'Rata-rata Kalah',
    avgRR: 'Rata-rata R:R',
    maxDrawdown: 'Max Drawdown',
    winStreak: 'Streak Menang',
    lossStreak: 'Streak Kalah',
    totalTrades: 'Total Trade',
    winsText: 'Menang',
    lossesText: 'Kalah',
    beText: 'Impas',
    
    // Table/Forms
    addTrade: 'Tambah Trade',
    editTrade: 'Edit Trade',
    saveTrade: 'Simpan Trade',
    delete: 'Hapus',
    cancel: 'Batal',
    close: 'Tutup',
    date: 'Tanggal',
    pair: 'Pair / Aset',
    direction: 'Arah',
    dir: 'Arah',
    outcome: 'Hasil',
    entryPrice: 'Harga Entry',
    pnl: 'P&L Terealisasi',
    lotSize: 'Ukuran Lot / Jumlah Kontrak',
    riskReward: 'Risk to Reward (R:R)',
    customRR: 'Rasio R:R Kustom',
    session: 'Sesi Trading',
    timeframe: 'Timeframe Utama',
    entryModel: 'Setup / Model Entry',
    notes: 'Catatan Jurnal & Observasi',
    tags: 'Label / Tag',
    tagsPlaceholder: 'misal: liquidity-sweep, fvg-retest (Tekan Enter)',
    screenshot: 'Tangkapan Layar Chart',
    uploadHint: 'Klik untuk upload, drag & drop, atau tempel (Ctrl+V)',
    optional: 'opsional',
    actions: 'Aksi',
    searchPlaceholder: 'Cari berdasarkan pair, setup model entry, catatan, atau tag...',
    
    // Outcomes
    hitTP: 'Kena TP',
    hitSL: 'Kena SL',
    breakEven: 'Break Even',
    manualClose: 'Tutup Manual',
    
    // Directions
    long: 'Long',
    short: 'Short',
    
    // Analytics
    plByMonth: 'P/L per Bulan',
    plByDay: 'P/L per Hari',
    outcomeBreakdown: 'Rincian Hasil',
    plDistribution: 'Distribusi Ukuran P/L',
    streakAnalysis: 'Analisis Streak & Drawdown',
    pairWinrate: 'Win Rate per Pair',
    bestWorstPairs: 'Pair Terbaik / Terburuk',
    tagPerformance: 'Efektivitas Hasil Label/Tag',
    bestWinStreak: 'Streak Menang Terbaik',
    worstLossStreak: 'Streak Kalah Terburuk',
    currentStreak: 'Streak Saat Ini',
    noStreak: 'Tidak ada streak aktif',
    noTradesYet: 'Belum ada trade yang dicatat. Klik "+ Tambah Trade" untuk mencatat trade pertama Anda!',
    noTradesFound: 'Tidak ada trade yang cocok dengan filter.',
    noDataYet: 'Statistik transaksi belum mencukupi.',
    noTagsYet: 'Belum ada tag yang digunakan.',
    
    // Alerts/Toasts
    tradeAdded: 'Trade berhasil dicatat!',
    tradeUpdated: 'Trade berhasil diperbarui!',
    tradeDeleted: 'Trade berhasil dihapus!',
    confirmDeleteTitle: 'Hapus Catatan Transaksi?',
    confirmDeleteMsg: 'Tindakan ini tidak bisa dibatalkan dan akan menghapus trade ini secara permanen dari penyimpanan lokal browser Anda.',
    dontShowAgain: 'Jangan tunjukkan konfirmasi ini lagi',
    draftFound: 'Draf Belum Tersimpan Ditemukan',
    draftMsg: 'Ada draf draf catatan trade yang belum disimpan. Ingin memulihkan draf tersebut atau mulai draf baru?',
    startNew: 'Mulai Baru',
    continueDraft: 'Pulihkan Draf',
    
    // Calendar labels
    selectDay: 'Pilih hari kalender untuk mengaudit trade',
    profit: 'Hari Profit',
    loss: 'Hari Rugi',
    even: 'Hari Impas / Libur',
    
    // Settings labels
    profileSettings: 'Konfigurasi Profil Trader',
    accountLevel: 'Gaya Trading',
    dailyProfitGoal: 'Target Profit Harian (USD)',
    dailyProfitGoalSub: 'Atur target bersih harian Anda dalam dolar USD. Ini membantu memantau kemajuan sasaran harian.',
    ledgerManagement: 'Manajemen Jurnal',
    ledgerSub: 'Suntik saldo virtual atau reset catatan transaksi internal browser.',
    displayCurrency: 'Mata Uang Tampilan',
    displayCurrencySub: 'Ganti tampilan antara USD ($) atau Rupiah (Rp)',
    usdRateLabel: 'Kurs Manual (1 USD = )',
    usdRateSub: 'Masukkan kurs USD ke IDR untuk mengonversi nilai portfolio secara instan.',
    restoreDefaults: 'Kembalikan Data Bawaan',
    restoreWarning: 'Perhatian: Tindakan ini akan mengembalikan data awal trade bawaan pabrik.',
    sandboxShield: 'Keamanan Penyimpanan Lokal Terenkripsi 100%',
    sandboxSub: 'Semua trade, gambar chart, dan nilai nominal yang Anda masukkan disimpan secara aman dan rahasia di dalam memori browser lokal Anda. Tanpa tracker eksternal atau risiko kebocoran strategi trading Anda.',
    verifySave: 'Verifikasi & Simpan Pengaturan',
    interfaceLang: 'Bahasa Tampilan',
    interfaceLangSub: 'Ganti tampilan bahasa sistem secara instan.',
    allDirections: 'Semua Arah',
    allOutcomes: 'Semua Hasil',
    allTags: 'Semua Label / Tag',
    recentTrades: 'Eksekusi Trade Terbaru',
    viewAll: 'Lihat Semua Log',
    winRateByPair: 'Win Rate per Instrumen Trading',
    day: 'Hari Ini',
    week: 'Minggu Ini',
    month: 'Bulan Ini',
    year: 'Tahun Ini',
    all: 'Semua Log',
    tradesText: 'Transaksi'
  }
};

// Formatting money consistently based on setting parameters
export function formatCurrencyValue(usdValue: number, settings: AppSettings): string {
  const converted = settings.currency === 'IDR' ? usdValue * settings.usdIdrRate : usdValue;
  const isNegative = converted < 0;
  const absoluteValue = Math.abs(converted);

  if (settings.currency === 'IDR') {
    return `${isNegative ? '-' : ''}Rp ${Math.round(absoluteValue).toLocaleString('id-ID')}`;
  } else {
    return `${isNegative ? '-' : ''}$${absoluteValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}

// Stats calculator logic
export interface ProcessedStats {
  total: number;
  wins: number;
  losses: number;
  be: number;
  winRate: number;
  totalPnl: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number;
  avgRR: number;
  maxDrawdown: number;
  maxWinStreak: number;
  maxLossStreak: number;
  currentStreak: number;
  expectancy: number;
}

export function calculateTradeStatistics(trades: Trade[]): ProcessedStats {
  const total = trades.length;
  if (total === 0) {
    return {
      total: 0,
      wins: 0,
      losses: 0,
      be: 0,
      winRate: 0,
      totalPnl: 0,
      avgWin: 0,
      avgLoss: 0,
      profitFactor: 0,
      avgRR: 0,
      maxDrawdown: 0,
      maxWinStreak: 0,
      maxLossStreak: 0,
      currentStreak: 0,
      expectancy: 0,
    };
  }

  const winsList = trades.filter((t) => t.pnl > 0);
  const lossesList = trades.filter((t) => t.pnl < 0);
  const beList = trades.filter((t) => t.pnl === 0);

  const wins = winsList.length;
  const losses = lossesList.length;
  const be = beList.length;

  const winRate = parseFloat(((wins / total) * 100).toFixed(1));
  const totalPnl = trades.reduce((sum, t) => sum + t.pnl, 0);

  const totalWinAmount = winsList.reduce((sum, t) => sum + t.pnl, 0);
  const totalLossAmount = Math.abs(lossesList.reduce((sum, t) => sum + t.pnl, 0));

  const avgWin = wins > 0 ? totalWinAmount / wins : 0;
  const avgLoss = losses > 0 ? totalLossAmount / losses : 0;

  const profitFactor = totalLossAmount > 0 ? parseFloat((totalWinAmount / totalLossAmount).toFixed(2)) : totalWinAmount > 0 ? 99.9 : 0;

  // Calculate Average Risk to Reward (R:R)
  const rrValues = trades
    .map((t) => {
      if (!t.rr) return null;
      const clean = t.rr.replace('1:', '').trim();
      const num = parseFloat(clean);
      return isNaN(num) ? null : num;
    })
    .filter((v): v is number => v !== null);

  const avgRR = rrValues.length > 0 ? parseFloat((rrValues.reduce((a, b) => a + b, 0) / rrValues.length).toFixed(2)) : 1.5;

  // Calculate drawdowns on equity path
  const chronologicallySortedTrades = [...trades].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let tempEquity = 0;
  let peakEquity = 0;
  let maxDrawdown = 0;

  chronologicallySortedTrades.forEach((t) => {
    tempEquity += t.pnl;
    if (tempEquity > peakEquity) {
      peakEquity = tempEquity;
    }
    const currentDrawdown = peakEquity - tempEquity;
    if (currentDrawdown > maxDrawdown) {
      maxDrawdown = currentDrawdown;
    }
  });

  // Calculate streaks
  let maxWinStreak = 0;
  let maxLossStreak = 0;
  let currentWinStreak = 0;
  let currentLossStreak = 0;

  chronologicallySortedTrades.forEach((t) => {
    if (t.pnl > 0) {
      currentWinStreak++;
      currentLossStreak = 0;
      if (currentWinStreak > maxWinStreak) {
        maxWinStreak = currentWinStreak;
      }
    } else if (t.pnl < 0) {
      currentLossStreak++;
      currentWinStreak = 0;
      if (currentLossStreak > maxLossStreak) {
        maxLossStreak = currentLossStreak;
      }
    } else {
      currentWinStreak = 0;
      currentLossStreak = 0;
    }
  });

  const latestTrade = chronologicallySortedTrades[chronologicallySortedTrades.length - 1];
  let currentStreak = 0;
  if (latestTrade) {
    if (latestTrade.pnl > 0) {
      currentStreak = currentWinStreak;
    } else if (latestTrade.pnl < 0) {
      currentStreak = -currentLossStreak;
    }
  }

  // Expectancy = (Win Probability * Average Win Amount) - (Loss Probability * Average Loss Amount)
  const expectancy = (wins / total) * avgWin - (losses / total) * avgLoss;

  return {
    total,
    wins,
    losses,
    be,
    winRate,
    totalPnl,
    avgWin,
    avgLoss,
    profitFactor,
    avgRR,
    maxDrawdown,
    maxWinStreak,
    maxLossStreak,
    currentStreak,
    expectancy,
  };
}
