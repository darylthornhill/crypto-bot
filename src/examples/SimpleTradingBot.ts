import { CryptoBot } from '../bot/CryptoBot';
import { BotConfig } from '../types';

/**
 * Simple example bot that demonstrates basic trading
 * This bot buys when price drops below a threshold and sells when it rises
 */
export class SimpleTradingBot extends CryptoBot {
  private buyThreshold: number;
  private sellThreshold: number;
  private tradeAmount: number;
  private lastPrice: number = 0;
  private hasPosition: boolean = false;

  constructor(config: BotConfig, buyThreshold: number, sellThreshold: number, tradeAmount: number) {
    super(config);
    this.buyThreshold = buyThreshold;
    this.sellThreshold = sellThreshold;
    this.tradeAmount = tradeAmount;
  }

  protected onStart(): void {
    console.log(`\nStrategy: Simple Threshold Trading`);
    console.log(`Buy Threshold: $${this.buyThreshold}`);
    console.log(`Sell Threshold: $${this.sellThreshold}`);
    console.log(`Trade Amount: ${this.tradeAmount} BTC`);
  }

  protected async execute(): Promise<void> {
    const [baseCurrency] = this.config.tradingPair.split('/');
    const currentPrice = await this.getCurrentPrice(baseCurrency);

    console.log(`\n[${new Date().toLocaleTimeString()}] ${baseCurrency} Price: $${currentPrice.toFixed(2)}`);

    // Check if we have a position
    const btcBalance = this.wallet.getBalanceFor(baseCurrency);
    this.hasPosition = btcBalance >= this.tradeAmount;

    if (!this.hasPosition && currentPrice <= this.buyThreshold) {
      console.log(`Price dropped below buy threshold ($${this.buyThreshold})`);
      this.buy(this.config.tradingPair, this.tradeAmount, currentPrice);
      this.hasPosition = true;
    } else if (this.hasPosition && currentPrice >= this.sellThreshold) {
      console.log(`Price rose above sell threshold ($${this.sellThreshold})`);
      this.sell(this.config.tradingPair, this.tradeAmount, currentPrice);
      this.hasPosition = false;
    }

    this.lastPrice = currentPrice;
  }
}
