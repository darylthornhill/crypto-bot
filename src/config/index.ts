import * as dotenv from 'dotenv';
import { BotConfig } from '../types';

// Load environment variables
dotenv.config();

export function loadConfig(): BotConfig {
  return {
    initialBalanceUSD: parseFloat(process.env.INITIAL_BALANCE_USD || '10000'),
    initialBalanceBTC: parseFloat(process.env.INITIAL_BALANCE_BTC || '0'),
    initialBalanceETH: parseFloat(process.env.INITIAL_BALANCE_ETH || '0'),
    makerFee: parseFloat(process.env.MAKER_FEE || '0.1'),
    takerFee: parseFloat(process.env.TAKER_FEE || '0.1'),
    tradingPair: process.env.TRADING_PAIR || 'BTC/USD',
    checkIntervalMs: parseInt(process.env.CHECK_INTERVAL_MS || '5000', 10),
    apiUrl: process.env.API_URL || 'https://api.coingecko.com/api/v3',
  };
}

export function validateConfig(config: BotConfig): void {
  if (config.makerFee < 0 || config.makerFee > 100) {
    throw new Error('Maker fee must be between 0 and 100');
  }
  if (config.takerFee < 0 || config.takerFee > 100) {
    throw new Error('Taker fee must be between 0 and 100');
  }
  if (config.initialBalanceUSD < 0) {
    throw new Error('Initial balance cannot be negative');
  }
  if (config.checkIntervalMs < 1000) {
    throw new Error('Check interval must be at least 1000ms');
  }
}
