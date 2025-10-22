import {
  WalletBalance,
  Order,
  OrderSide,
  OrderType,
  TradeResult,
  BotConfig,
} from '../types';
import { calculateBuyTotal, calculateSellTotal, formatCurrency } from '../utils/fees';
import { v4 as uuidv4 } from 'uuid';

export class FakeWallet {
  private balance: WalletBalance;
  private tradeHistory: Order[] = [];
  private config: BotConfig;

  constructor(config: BotConfig) {
    this.config = config;
    this.balance = {
      USD: config.initialBalanceUSD,
      BTC: config.initialBalanceBTC,
      ETH: config.initialBalanceETH,
    };
  }

  /**
   * Get current balance for all currencies
   */
  public getBalance(): WalletBalance {
    return { ...this.balance };
  }

  /**
   * Get balance for a specific currency
   */
  public getBalanceFor(currency: string): number {
    return this.balance[currency] || 0;
  }

  /**
   * Get trade history
   */
  public getTradeHistory(): Order[] {
    return [...this.tradeHistory];
  }

  /**
   * Execute a buy order
   */
  public buy(
    pair: string,
    amount: number,
    price: number,
    orderType: OrderType = OrderType.MARKET
  ): TradeResult {
    // Parse trading pair (e.g., "BTC/USD" -> base: BTC, quote: USD)
    const [baseCurrency, quoteCurrency] = pair.split('/');

    // Determine fee based on order type
    const feePercentage =
      orderType === OrderType.MARKET ? this.config.takerFee : this.config.makerFee;

    // Calculate total cost
    const { subtotal, fee, total } = calculateBuyTotal(price, amount, feePercentage);

    // Check if we have enough balance in quote currency (e.g., USD)
    const quoteBalance = this.getBalanceFor(quoteCurrency);
    if (quoteBalance < total) {
      return {
        success: false,
        error: `Insufficient ${quoteCurrency} balance. Required: ${total.toFixed(
          2
        )}, Available: ${quoteBalance.toFixed(2)}`,
      };
    }

    // Execute the trade
    this.balance[quoteCurrency] -= total;
    this.balance[baseCurrency] = (this.balance[baseCurrency] || 0) + amount;

    // Record the order
    const order: Order = {
      id: uuidv4(),
      timestamp: new Date(),
      side: OrderSide.BUY,
      type: orderType,
      pair,
      amount,
      price,
      fee,
      total,
    };

    this.tradeHistory.push(order);

    return {
      success: true,
      order,
      balanceAfter: this.getBalance(),
    };
  }

  /**
   * Execute a sell order
   */
  public sell(
    pair: string,
    amount: number,
    price: number,
    orderType: OrderType = OrderType.MARKET
  ): TradeResult {
    // Parse trading pair (e.g., "BTC/USD" -> base: BTC, quote: USD)
    const [baseCurrency, quoteCurrency] = pair.split('/');

    // Check if we have enough balance in base currency (e.g., BTC)
    const baseBalance = this.getBalanceFor(baseCurrency);
    if (baseBalance < amount) {
      return {
        success: false,
        error: `Insufficient ${baseCurrency} balance. Required: ${amount.toFixed(
          8
        )}, Available: ${baseBalance.toFixed(8)}`,
      };
    }

    // Determine fee based on order type
    const feePercentage =
      orderType === OrderType.MARKET ? this.config.takerFee : this.config.makerFee;

    // Calculate total received
    const { subtotal, fee, total } = calculateSellTotal(price, amount, feePercentage);

    // Execute the trade
    this.balance[baseCurrency] -= amount;
    this.balance[quoteCurrency] = (this.balance[quoteCurrency] || 0) + total;

    // Record the order
    const order: Order = {
      id: uuidv4(),
      timestamp: new Date(),
      side: OrderSide.SELL,
      type: orderType,
      pair,
      amount,
      price,
      fee,
      total,
    };

    this.tradeHistory.push(order);

    return {
      success: true,
      order,
      balanceAfter: this.getBalance(),
    };
  }

  /**
   * Calculate portfolio value in a specific currency
   */
  public calculatePortfolioValue(prices: { [currency: string]: number }): number {
    let totalValue = 0;

    for (const [currency, amount] of Object.entries(this.balance)) {
      if (currency === 'USD') {
        totalValue += amount;
      } else {
        const price = prices[currency];
        if (price) {
          totalValue += amount * price;
        }
      }
    }

    return totalValue;
  }

  /**
   * Get a summary of the wallet
   */
  public getSummary(prices: { [currency: string]: number } = {}): string {
    let summary = '\n=== Wallet Summary ===\n';

    // Show balances
    for (const [currency, amount] of Object.entries(this.balance)) {
      summary += `${formatCurrency(amount, currency, currency === 'USD' ? 2 : 8)}\n`;
    }

    // Show total portfolio value if prices provided
    if (Object.keys(prices).length > 0) {
      const portfolioValue = this.calculatePortfolioValue(prices);
      summary += `\nTotal Portfolio Value: ${formatCurrency(portfolioValue, 'USD', 2)}\n`;
    }

    // Show trade count
    summary += `\nTotal Trades: ${this.tradeHistory.length}\n`;

    return summary;
  }

  /**
   * Reset wallet to initial state
   */
  public reset(): void {
    this.balance = {
      USD: this.config.initialBalanceUSD,
      BTC: this.config.initialBalanceBTC,
      ETH: this.config.initialBalanceETH,
    };
    this.tradeHistory = [];
  }
}
