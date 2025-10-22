# Crypto Trading Bot

A cryptocurrency trading bot with a simulated wallet for testing trading strategies without risking real money. Built with TypeScript and Node.js.

## Features

- **Simulated Wallet**: Paper trade with fake money to test strategies
- **Trading Fees**: Realistic fee calculations (maker/taker fees)
- **Flexible Configuration**: Easy-to-configure settings via environment variables
- **Multiple Currencies**: Support for BTC, ETH, and other major cryptocurrencies
- **Trade History**: Track all your simulated trades
- **Portfolio Tracking**: Calculate total portfolio value across multiple assets
- **Extensible**: Easy to create custom trading strategies

## Project Structure

```
crypto-bot/
├── src/
│   ├── bot/
│   │   └── CryptoBot.ts          # Base bot class
│   ├── config/
│   │   └── index.ts              # Configuration loader
│   ├── examples/
│   │   └── SimpleTradingBot.ts   # Example trading bot
│   ├── services/
│   │   └── PriceService.ts       # Price fetching service
│   ├── types/
│   │   └── index.ts              # TypeScript type definitions
│   ├── utils/
│   │   └── fees.ts               # Fee calculation utilities
│   ├── wallet/
│   │   └── FakeWallet.ts         # Simulated wallet implementation
│   └── index.ts                  # Main entry point
├── .env                          # Environment configuration
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd crypto-bot
```

2. Install dependencies:
```bash
npm install
```

3. Configure your settings:
```bash
cp .env.example .env
# Edit .env with your preferred settings
```

## Configuration

Edit the `.env` file to customize your bot settings:

```env
# Initial wallet balances
INITIAL_BALANCE_USD=10000
INITIAL_BALANCE_BTC=0
INITIAL_BALANCE_ETH=0

# Trading fees (percentage)
MAKER_FEE=0.1      # Fee for limit orders
TAKER_FEE=0.1      # Fee for market orders

# Bot settings
TRADING_PAIR=BTC/USD
CHECK_INTERVAL_MS=5000  # How often to check prices (milliseconds)

# API for price data
API_URL=https://api.coingecko.com/api/v3
```

## Usage

### Running the Example Bot

```bash
# Development mode (with auto-reload)
npm run dev

# Build and run
npm run build
npm start
```

### Creating Your Own Trading Strategy

Extend the `CryptoBot` class to create your own strategy:

```typescript
import { CryptoBot } from './bot/CryptoBot';
import { BotConfig } from './types';

export class MyCustomBot extends CryptoBot {
  constructor(config: BotConfig) {
    super(config);
  }

  protected async execute(): Promise<void> {
    // Get current price
    const price = await this.getCurrentPrice('BTC');

    // Implement your trading logic here
    if (/* your buy condition */) {
      this.buy('BTC/USD', 0.01, price);
    }

    if (/* your sell condition */) {
      this.sell('BTC/USD', 0.01, price);
    }
  }
}
```

## API Reference

### FakeWallet

The simulated wallet that tracks balances and executes trades.

**Methods:**

- `getBalance()`: Get balances for all currencies
- `getBalanceFor(currency: string)`: Get balance for a specific currency
- `buy(pair, amount, price, orderType)`: Execute a buy order
- `sell(pair, amount, price, orderType)`: Execute a sell order
- `getTradeHistory()`: Get all executed trades
- `calculatePortfolioValue(prices)`: Calculate total portfolio value
- `getSummary(prices)`: Get a formatted wallet summary
- `reset()`: Reset wallet to initial state

**Example:**

```typescript
// Buy 0.01 BTC at current price
const result = wallet.buy('BTC/USD', 0.01, 42000);

if (result.success) {
  console.log('Trade executed!', result.order);
  console.log('New balance:', result.balanceAfter);
} else {
  console.error('Trade failed:', result.error);
}
```

### PriceService

Fetches cryptocurrency prices from CoinGecko API.

**Methods:**

- `getPrice(symbol: string)`: Get current price for a cryptocurrency
- `getPrices(symbols: string[])`: Get prices for multiple cryptocurrencies
- `setMockPrice(symbol, price)`: Set a mock price for testing
- `clearCache()`: Clear the price cache

**Example:**

```typescript
const priceService = new PriceService('https://api.coingecko.com/api/v3');
const btcPrice = await priceService.getPrice('BTC');
console.log(`BTC: $${btcPrice.price}`);
```

### Fee Calculations

The bot automatically calculates trading fees based on your configuration:

- **Maker Fee**: Applied to limit orders (default: 0.1%)
- **Taker Fee**: Applied to market orders (default: 0.1%)

**Buy Order:**
```
Total Cost = (Price × Amount) + Fee
Fee = (Price × Amount) × (Fee Percentage / 100)
```

**Sell Order:**
```
Total Received = (Price × Amount) - Fee
Fee = (Price × Amount) × (Fee Percentage / 100)
```

## Example Strategies

### 1. Simple Threshold Bot (Included)

Buys when price drops below a threshold, sells when it rises:

```typescript
const bot = new SimpleTradingBot(config, 40000, 45000, 0.01);
// Buy at $40,000, sell at $45,000, trade 0.01 BTC
```

### 2. Dollar Cost Averaging (DCA)

```typescript
export class DCABot extends CryptoBot {
  protected async execute(): Promise<void> {
    const price = await this.getCurrentPrice('BTC');
    // Buy fixed amount every interval
    this.buy('BTC/USD', 0.001, price);
  }
}
```

### 3. Moving Average Strategy

```typescript
export class MovingAverageBot extends CryptoBot {
  private priceHistory: number[] = [];

  protected async execute(): Promise<void> {
    const price = await this.getCurrentPrice('BTC');
    this.priceHistory.push(price);

    if (this.priceHistory.length >= 20) {
      const ma = this.calculateMA(this.priceHistory, 20);

      if (price < ma) {
        this.buy('BTC/USD', 0.01, price);
      } else if (price > ma) {
        this.sell('BTC/USD', 0.01, price);
      }
    }
  }

  private calculateMA(prices: number[], period: number): number {
    const slice = prices.slice(-period);
    return slice.reduce((a, b) => a + b, 0) / period;
  }
}
```

## Testing Strategies

The simulated wallet is perfect for:

1. **Backtesting**: Test strategies against historical data
2. **Paper Trading**: Test with live prices without risk
3. **Fee Impact**: Understand how fees affect profitability
4. **Risk Management**: Test position sizing and stop losses

## Supported Cryptocurrencies

Currently supported via CoinGecko API:

- BTC (Bitcoin)
- ETH (Ethereum)
- USDT (Tether)
- BNB (Binance Coin)
- XRP (Ripple)
- ADA (Cardano)
- DOGE (Dogecoin)
- SOL (Solana)

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build TypeScript
npm run build

# Run tests (when implemented)
npm test

# Watch mode for development
npm run watch
```

## Important Notes

- **Not for Production**: This is a simulation bot for testing strategies
- **No Real Money**: All trades are simulated in the fake wallet
- **API Rate Limits**: CoinGecko free tier has rate limits
- **Price Cache**: Prices are cached for 5 seconds to reduce API calls

## Future Enhancements

- [ ] Backtesting engine with historical data
- [ ] More technical indicators (RSI, MACD, Bollinger Bands)
- [ ] Strategy performance metrics (Sharpe ratio, max drawdown)
- [ ] Web dashboard for monitoring
- [ ] Support for more exchanges and price sources
- [ ] Advanced order types (stop-loss, take-profit)
- [ ] Multi-pair trading support

## License

MIT

## Disclaimer

This software is for educational purposes only. Cryptocurrency trading carries substantial risk. Always do your own research and never invest more than you can afford to lose.
