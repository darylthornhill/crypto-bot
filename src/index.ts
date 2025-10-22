import { loadConfig, validateConfig } from './config';
import { SimpleTradingBot } from './examples/SimpleTradingBot';

async function main() {
  console.log('=== Crypto Trading Bot ===\n');

  try {
    // Load and validate configuration
    const config = loadConfig();
    validateConfig(config);

    // Create a simple trading bot
    // Buy when BTC drops to $40,000, sell when it rises to $45,000
    // Trade 0.01 BTC at a time
    const bot = new SimpleTradingBot(config, 40000, 45000, 0.01);

    // Start the bot
    bot.start();

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n\nReceived SIGINT, shutting down gracefully...');
      bot.stop();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      console.log('\n\nReceived SIGTERM, shutting down gracefully...');
      bot.stop();
      process.exit(0);
    });
  } catch (error) {
    console.error('Error starting bot:', error);
    process.exit(1);
  }
}

// Run the bot
main();
