import { env } from '../config/env.js';
import { mockMarkets } from '../data/mockData.js';

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }
  return response.json();
}

export async function getMarketSnapshot() {
  try {
    const symbols = ['BTCUSDT', 'ETHUSDT'];
    const tickers = await Promise.all(
      symbols.map((symbol) => fetchJson(`${env.binanceApiUrl}/ticker/24hr?symbol=${symbol}`)),
    );

    const liveMarkets = mockMarkets.map((market) => {
      const ticker = tickers.find((item) => item.symbol === market.asset);
      if (!ticker) return market;

      return {
        ...market,
        price: Number(ticker.lastPrice),
        change24h: Number(ticker.priceChangePercent),
        volume24h: Number(ticker.quoteVolume),
      };
    });

    return {
      markets: liveMarkets,
      source: 'live',
    };
  } catch (error) {
    return {
      markets: mockMarkets,
      source: `mock (${error.message})`,
    };
  }
}

export function buildMarketOverview(markets) {
  const sorted = [...markets].sort((a, b) => b.change24h - a.change24h);
  const gainers = sorted.slice(0, 3);
  const losers = [...sorted].reverse().slice(0, 3);
  const riskScore = Math.round(
    markets.reduce((total, market) => total + market.change24h + (market.rsi - 50) / 10, 0) / markets.length * 10,
  );

  return {
    gainers,
    losers,
    riskIndicator: {
      label: riskScore >= 12 ? 'Risk On' : riskScore <= -5 ? 'Risk Off' : 'Balanced',
      score: Math.max(Math.min(riskScore, 100), -100),
    },
    categories: ['Crypto', 'Forex', 'Index', 'Commodity'].map((category) => ({
      category,
      assets: markets.filter((market) => market.category === category),
    })),
  };
}
