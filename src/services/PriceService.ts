import axios from 'axios';
import { PriceData } from '../types';

export class PriceService {
  private apiUrl: string;
  private cache: Map<string, { price: number; timestamp: Date }> = new Map();
  private cacheDuration: number = 5000; // 5 seconds

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl;
  }

  /**
   * Get current price for a cryptocurrency
   * Uses CoinGecko API by default
   */
  async getPrice(symbol: string): Promise<PriceData> {
    const normalizedSymbol = symbol.toUpperCase();

    // Check cache first
    const cached = this.cache.get(normalizedSymbol);
    if (cached && Date.now() - cached.timestamp.getTime() < this.cacheDuration) {
      return {
        symbol: normalizedSymbol,
        price: cached.price,
        timestamp: cached.timestamp,
      };
    }

    try {
      // Map common symbols to CoinGecko IDs
      const coinIdMap: { [key: string]: string } = {
        BTC: 'bitcoin',
        ETH: 'ethereum',
        USDT: 'tether',
        BNB: 'binancecoin',
        XRP: 'ripple',
        ADA: 'cardano',
        DOGE: 'dogecoin',
        SOL: 'solana',
      };

      const coinId = coinIdMap[normalizedSymbol];
      if (!coinId) {
        throw new Error(`Unsupported cryptocurrency: ${symbol}`);
      }

      const response = await axios.get(
        `${this.apiUrl}/simple/price?ids=${coinId}&vs_currencies=usd`
      );

      const price = response.data[coinId]?.usd;
      if (!price) {
        throw new Error(`Price not found for ${symbol}`);
      }

      const priceData: PriceData = {
        symbol: normalizedSymbol,
        price,
        timestamp: new Date(),
      };

      // Update cache
      this.cache.set(normalizedSymbol, { price, timestamp: priceData.timestamp });

      return priceData;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Failed to fetch price for ${symbol}: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Get prices for multiple cryptocurrencies
   */
  async getPrices(symbols: string[]): Promise<{ [symbol: string]: number }> {
    const prices: { [symbol: string]: number } = {};

    for (const symbol of symbols) {
      try {
        const priceData = await this.getPrice(symbol);
        prices[priceData.symbol] = priceData.price;
      } catch (error) {
        console.error(`Error fetching price for ${symbol}:`, error);
      }
    }

    return prices;
  }

  /**
   * Set a mock price (useful for testing)
   */
  setMockPrice(symbol: string, price: number): void {
    const normalizedSymbol = symbol.toUpperCase();
    this.cache.set(normalizedSymbol, { price, timestamp: new Date() });
  }

  /**
   * Clear the price cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}
