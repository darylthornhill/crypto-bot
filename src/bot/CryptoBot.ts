import { BotConfig, OrderType } from '../types';
import { FakeWallet } from '../wallet/FakeWallet';
import { PriceService } from '../services/PriceService';

export abstract class CryptoBot {
  protected wallet: FakeWallet;
  protected priceService: PriceService;
  protected config: BotConfig;
  protected isRunning: boolean = false;
  protected intervalId?: NodeJS.Timeout;

  constructor(config: BotConfig) {
    this.config = config;
    this.wallet = new FakeWallet(config);
    this.priceService = new PriceService(config.apiUrl);
  }

  /**
   * Start the bot
   */
  public start(): void {
    if (this.isRunning) {
      console.log('Bot is already running');
      return;
    }

    console.log('Starting crypto bot...');
    console.log(`Trading pair: ${this.config.tradingPair}`);
    console.log(`Check interval: ${this.config.checkIntervalMs}ms`);
    console.log(this.wallet.getSummary());

    this.isRunning = true;
    this.onStart();

    // Run immediately
    this.tick();

    // Then run on interval
    this.intervalId = setInterval(() => {
      this.tick();
    }, this.config.checkIntervalMs);
  }

  /**
   * Stop the bot
   */
  public stop(): void {
    if (!this.isRunning) {
      console.log('Bot is not running');
      return;
    }

    console.log('Stopping crypto bot...');
    this.isRunning = false;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }

    this.onStop();
    this.printFinalSummary();
  }

  /**
   * Main tick function - called at regular intervals
   */
  private async tick(): Promise<void> {
    try {
      await this.execute();
    } catch (error) {
      console.error('Error during bot execution:', error);
    }
  }

  /**
   * Execute trading logic - to be implemented by subclasses
   */
  protected abstract execute(): Promise<void>;

  /**
   * Called when bot starts
   */
  protected onStart(): void {
    // Override in subclass if needed
  }

  /**
   * Called when bot stops
   */
  protected onStop(): void {
    // Override in subclass if needed
  }

  /**
   * Helper method to get current price
   */
  protected async getCurrentPrice(symbol: string): Promise<number> {
    const priceData = await this.priceService.getPrice(symbol);
    return priceData.price;
  }

  /**
   * Helper method to buy
   */
  protected buy(pair: string, amount: number, price: number): void {
    const result = this.wallet.buy(pair, amount, price, OrderType.MARKET);

    if (result.success && result.order) {
      console.log(
        `\n[BUY] ${result.order.amount.toFixed(8)} ${pair.split('/')[0]} @ $${price.toFixed(
          2
        )}`
      );
      console.log(`Fee: $${result.order.fee.toFixed(2)}`);
      console.log(`Total: $${result.order.total.toFixed(2)}`);
    } else {
      console.error(`[BUY FAILED] ${result.error}`);
    }
  }

  /**
   * Helper method to sell
   */
  protected sell(pair: string, amount: number, price: number): void {
    const result = this.wallet.sell(pair, amount, price, OrderType.MARKET);

    if (result.success && result.order) {
      console.log(
        `\n[SELL] ${result.order.amount.toFixed(8)} ${pair.split('/')[0]} @ $${price.toFixed(
          2
        )}`
      );
      console.log(`Fee: $${result.order.fee.toFixed(2)}`);
      console.log(`Total: $${result.order.total.toFixed(2)}`);
    } else {
      console.error(`[SELL FAILED] ${result.error}`);
    }
  }

  /**
   * Print final summary
   */
  private async printFinalSummary(): Promise<void> {
    const [baseCurrency] = this.config.tradingPair.split('/');

    try {
      const prices = await this.priceService.getPrices([baseCurrency]);
      console.log(this.wallet.getSummary(prices));
    } catch (error) {
      console.log(this.wallet.getSummary());
    }

    const trades = this.wallet.getTradeHistory();
    console.log(`\n=== Trade History ===`);
    console.log(`Total trades: ${trades.length}`);
  }

  /**
   * Get wallet instance
   */
  public getWallet(): FakeWallet {
    return this.wallet;
  }

  /**
   * Get price service instance
   */
  public getPriceService(): PriceService {
    return this.priceService;
  }
}
