
export enum TomatoStatus {
  UNRIPE = 'unripe',
  RIPE = 'ripe',
  OVERRIPE = 'overripe'
}

export interface TomatoStats {
  unripe: number;
  ripe: number;
  overripe: number;
  timestamp: string;
}

export interface FinancialStats {
  gain: number;
  loss: number;
  net: number;
}

export interface Prices {
  unripe: number;
  ripe: number;
  overripe: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface SegregationSession {
  id: string;
  startTime: string;
  endTime: string;
  stats: TomatoStats;
  financials: FinancialStats;
}

export interface AppState {
  stats: TomatoStats;
  financials: FinancialStats;
  prices: Prices;
  isConnected: boolean;
  isSegregating: boolean;
  history: TomatoStats[];
  sessions: SegregationSession[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
