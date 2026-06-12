export interface Trade {
  id: string;
  date: string;        // YYYY-MM-DD
  pair: string;        // e.g. BTCUSDT, EURUSD, XAUUSD
  direction: 'Long' | 'Short';
  outcome: 'TP' | 'SL' | 'BE' | 'Manual';
  entryPrice: number;
  pnl: number;         // Always stored in USD
  lotSize?: number;
  rr?: string;         // e.g. '1:3' or '1:1.5'
  session?: 'Tokyo' | 'London' | 'New York' | '';
  timeframe?: string;  // e.g. 'M15', 'H1, H4'
  entryModel?: string;  // e.g. 'BOS + MSS'
  note?: string;       // Notes/reasons
  tags?: string[];
  screenshot?: string; // Base64 data-URL or image URL
}

export type ViewTab = 'dashboard' | 'journal' | 'calendar' | 'analytics' | 'settings' | 'kurs';

export interface UserProfile {
  name: string;
  avatar: string;
  tier: string;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  lang: 'en' | 'id';
  currency: 'USD' | 'IDR';
  usdIdrRate: number;
  skipDeleteConfirm: boolean;
  dailyProfitGoal?: number;
  googleClientId?: string;
}
