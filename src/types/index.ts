export interface WalletBalance {
  [currency: string]: number;
}

export interface BotConfig {
  initialBalanceUSD: number;
  initialBalanceBTC: number;
  initialBalanceETH: number;
  makerFee: number; // in percentage
  takerFee: number; // in percentage
  tradingPair: string;
  checkIntervalMs: number;
  apiUrl: string;
}

export enum OrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT'
}

export enum OrderSide {
  BUY = 'BUY',
  SELL = 'SELL'
}

export interface Order {
  id: string;
  timestamp: Date;
  side: OrderSide;
  type: OrderType;
  pair: string;
  amount: number;
  price: number;
  fee: number;
  total: number;
}

export interface TradeResult {
  success: boolean;
  order?: Order;
  error?: string;
  balanceAfter?: WalletBalance;
}

export interface PriceData {
  symbol: string;
  price: number;
  timestamp: Date;
}
