import { journalEntries, marketSnapshots, newsFeed, savedTrades, users } from './data.js';

const MODE_CONFIG = {
  scalp: { timeframe: '1m / 5m', entryBuffer: 0.002, stopBuffer: 0.004, rr: 2.2, riskPercent: 1 },
  swing: { timeframe: '1H / 4H / 1D', entryBuffer: 0.001, stopBuffer: 0.008, rr: 2.8, riskPercent: 1.5 },
};

const CRYPTO_COM_ROOT = 'https://api.crypto.com/exchange/v1/public';
const CRYPTO_INSTRUMENTS = {
  BTCUSDT: 'BTC_USDT',
  ETHUSDT: 'ETH_USDT',
  SOLUSDT: 'SOL_USDT',
  BNBUSDT: 'BNB_USDT',
  XRPUSDT: 'XRP_USDT',
  AVAXUSDT: 'AVAX_USDT',
  DOGEUSDT: 'DOGE_USDT',
};

const CRYPTO_LABELS = {
  BTCUSDT: 'Bitcoin',
  ETHUSDT: 'Ethereum',
  SOLUSDT: 'Solana',
  BNBUSDT: 'BNB',
  XRPUSDT: 'Ripple',
  AVAXUSDT: 'Avalanche',
  DOGEUSDT: 'Dogecoin',
};

export async function getDashboard(mode = 'swing') {
  const normalizedMode = mode === 'scalp' ? 'scalp' : 'swing';
  const geopoliticalSummary = summarizeGeopolitics(newsFeed);

  const cryptoCom = await fetchCryptoComSnapshot();
  const markets = applyCryptoComData(marketSnapshots, cryptoCom);
  const overview = buildMarketOverview(markets);

  const signals = generateSignals({
    markets,
    articles: newsFeed,
    geopoliticalSummary,
    mode: normalizedMode,
  });

  const primaryTrade = signals.find((signal) => signal.direction !== 'NO TRADE');
  const riskPlan = calculateRiskPlan({
    accountSize: 15000,
    riskPercent: MODE_CONFIG[normalizedMode].riskPercent,
    entry: typeof primaryTrade?.entry === 'number' ? primaryTrade.entry : 0,
    stopLoss: typeof primaryTrade?.sl === 'number' ? primaryTrade.sl : 0,
  });

  const chartAsset = markets.find((market) => market.asset === 'BTCUSDT') || markets[0];

  return {
    generatedAt: new Date().toISOString(),
    mode: normalizedMode,
    dataSource: cryptoCom.source,
    overview,
    geopoliticalSummary,
    news: newsFeed,
    signals,
    savedTrades,
    journal: journalEntries,
    users,
    riskPlan,
    chart: {
      asset: chartAsset.asset,
      label: chartAsset.label,
      points: chartAsset.series,
    },
    prompt:
      'Act as a professional institutional trader. Only generate trades when higher timeframe trend, technical setup, and geopolitical sentiment align. Otherwise return NO TRADE.',
  };
}

export function createUser(payload) {
  const user = { id: `user-${Date.now()}`, name: payload.name, email: payload.email };
  users.push(user);
  return user;
}

export function loginUser(payload) {
  return users.find((user) => user.email === payload.email) || users[0];
}

export function createTrade(payload) {
  const trade = {
    id: `trade-${Date.now()}`,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  savedTrades.unshift(trade);
  return trade;
}

export function createJournalEntry(payload) {
  const entry = {
    id: `journal-${Date.now()}`,
    ...payload,
    createdAt: new Date().toISOString(),
  };
  journalEntries.unshift(entry);
  return entry;
}

export function buildMarketOverview(markets) {
  const sorted = [...markets].sort((a, b) => b.change24h - a.change24h);
  const gainers = sorted.slice(0, 3);
  const losers = [...sorted].reverse().slice(0, 3);
  const rawRiskScore = markets.reduce((total, market) => total + market.change24h + (market.rsi - 50) / 10, 0) / markets.length;
  const riskScore = Math.round(rawRiskScore * 10);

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

export function summarizeGeopolitics(articles) {
  const sentiment = articles.reduce((total, article) => total + article.sentimentScore, 0) / articles.length;
  const tag = sentiment > 0.2 ? 'Bullish' : sentiment < -0.2 ? 'Bearish' : 'Neutral';

  return {
    tag,
    summary: `Macro tone is ${tag.toLowerCase()}. Crypto momentum remains constructive when support holds, gold stays underpinned as a hedge, and USD / indices depend on whether risk appetite survives the next liquidity test.`,
    cryptoImpact: sentiment > 0 ? 'Constructive for BTC and ETH if dip-buyers defend structure.' : 'Crypto should stay defensive until buyers reclaim momentum.',
    goldImpact: sentiment < 0 ? 'Gold can stay bid as geopolitical stress rises.' : 'Gold remains firm but may consolidate after extensions.',
    usdImpact: sentiment < 0 ? 'USD may attract defensive flows on renewed macro stress.' : 'USD can soften if falling yields continue supporting risk assets.',
    equitiesImpact: sentiment > 0 ? 'Indices can grind higher if breadth confirms the move.' : 'Indices remain vulnerable to failed breakouts and headline-driven reversals.',
  };
}

export function generateSignals({ markets, articles, geopoliticalSummary, mode }) {
  const config = MODE_CONFIG[mode] || MODE_CONFIG.swing;

  return markets.slice(0, 8).map((market) => {
    const macroBias = inferMacroBias(market, articles, geopoliticalSummary);
    const technicalScore = scoreTechnicalSetup(market);
    const trendAligned =
      (market.trend === 'bullish' && market.rsi >= 55 && market.macdHistogram > 0) ||
      (market.trend === 'bearish' && market.rsi <= 45 && market.macdHistogram < 0);
    const sentimentAligned =
      (market.trend === 'bullish' && macroBias >= 0.15) ||
      (market.trend === 'bearish' && macroBias <= -0.15);

    if (!(trendAligned && technicalScore >= 3 && sentimentAligned)) {
      return {
        asset: market.asset,
        direction: 'NO TRADE',
        entry: 'N/A',
        sl: 'N/A',
        tp: [],
        confidence: Math.max(35, technicalScore * 12),
        probability: `${Math.max(35, technicalScore * 12)}%`,
        timeframe: config.timeframe,
        mode,
        reason: `NO TRADE — confluence is incomplete. Technical score ${technicalScore}/5 and macro bias ${macroBias.toFixed(2)} do not fully confirm the setup. Avoid forcing trades into fakeouts or liquidity traps.`,
      };
    }

    const direction = market.trend === 'bullish' ? 'Buy' : 'Sell';
    const entry = round(direction === 'Buy' ? market.support * (1 + config.entryBuffer) : market.resistance * (1 - config.entryBuffer));
    const stopLoss = round(direction === 'Buy' ? market.support * (1 - config.stopBuffer) : market.resistance * (1 + config.stopBuffer));
    const riskPerUnit = Math.abs(entry - stopLoss);
    const takeProfitOne = round(direction === 'Buy' ? entry + riskPerUnit * config.rr : entry - riskPerUnit * config.rr);
    const takeProfitTwo = round(direction === 'Buy' ? entry + riskPerUnit * (config.rr + 0.8) : entry - riskPerUnit * (config.rr + 0.8));
    const confidence = Math.min(94, Math.round(technicalScore * 18 + Math.abs(macroBias) * 20 + (mode === 'scalp' ? 8 : 12)));

    return {
      asset: market.asset,
      direction,
      entry,
      sl: stopLoss,
      tp: [takeProfitOne, takeProfitTwo],
      confidence,
      probability: `${confidence}%`,
      timeframe: config.timeframe,
      mode,
      reason: `${market.label} has ${market.trend} higher timeframe structure, RSI ${market.rsi}, MACD histogram ${market.macdHistogram}, and ${geopoliticalSummary.tag.toLowerCase()} macro support. Watch for liquidity grabs around ${market.resistance}/${market.support} before committing full size.`,
    };
  });
}

export function calculateRiskPlan({ accountSize, riskPercent, entry, stopLoss }) {
  const riskAmount = accountSize * (riskPercent / 100);
  const stopDistance = Math.abs(entry - stopLoss);
  const positionSize = stopDistance > 0 ? riskAmount / stopDistance : 0;
  return {
    accountSize,
    riskPercent,
    riskAmount: Number(riskAmount.toFixed(2)),
    stopDistance: Number(stopDistance.toFixed(4)),
    positionSize: Number(positionSize.toFixed(4)),
    overtradingWarning: riskPercent > 2 ? 'Risk exceeds the preferred 1–2% rule.' : 'Risk is within the preferred range.',
  };
}

async function fetchCryptoComSnapshot() {
  try {
    const tickers = {};
    const candles = {};

    await Promise.all(
      Object.entries(CRYPTO_INSTRUMENTS).map(async ([asset, instrument]) => {
        const [tickerRes, candleRes] = await Promise.all([
          fetchJson(`${CRYPTO_COM_ROOT}/get-tickers?instrument_name=${instrument}`),
          fetchJson(`${CRYPTO_COM_ROOT}/get-candlestick?instrument_name=${instrument}&timeframe=M5`),
        ]);

        tickers[asset] = parseTicker(tickerRes);
        candles[asset] = parseCandles(candleRes);
      }),
    );

    return {
      tickers,
      candles,
      source: 'crypto.com exchange public api',
    };
  } catch (error) {
    return {
      tickers: {},
      candles: {},
      source: `mock fallback (${error.message})`,
    };
  }
}

function applyCryptoComData(baseMarkets, cryptoCom) {
  const nowMarkets = baseMarkets.map((market) => {
    if (!cryptoCom.tickers[market.asset]) {
      return market;
    }

    const ticker = cryptoCom.tickers[market.asset];
    const series = cryptoCom.candles[market.asset]?.map((candle) => candle.close) || market.series;
    const technical = calculateTechnicals(series);

    return {
      ...market,
      price: ticker.price,
      change24h: ticker.change24h,
      volume24h: ticker.volume24h,
      series,
      rsi: technical.rsi,
      macdHistogram: technical.macdHistogram,
      trend: technical.trend,
      support: Number((Math.min(...series.slice(-20)) || market.support).toFixed(4)),
      resistance: Number((Math.max(...series.slice(-20)) || market.resistance).toFixed(4)),
    };
  });

  Object.keys(cryptoCom.tickers).forEach((asset) => {
    if (nowMarkets.some((market) => market.asset === asset)) {
      return;
    }

    const ticker = cryptoCom.tickers[asset];
    const series = cryptoCom.candles[asset]?.map((candle) => candle.close) || generateSeriesFromPrice(ticker.price);
    const technical = calculateTechnicals(series);

    nowMarkets.push({
      asset,
      label: CRYPTO_LABELS[asset] || asset,
      category: 'Crypto',
      price: ticker.price,
      change24h: ticker.change24h,
      volume24h: ticker.volume24h,
      rsi: technical.rsi,
      macdHistogram: technical.macdHistogram,
      support: Number(Math.min(...series.slice(-20)).toFixed(4)),
      resistance: Number(Math.max(...series.slice(-20)).toFixed(4)),
      trend: technical.trend,
      series,
    });
  });

  return nowMarkets;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  } finally {
    clearTimeout(timeout);
  }
}

function parseTicker(payload) {
  const item = payload?.result?.data?.[0];
  if (!item) {
    throw new Error('Ticker payload empty');
  }

  return {
    price: Number(item.a || item.k || item.p),
    change24h: Number(item.c || 0) * 100,
    volume24h: Number(item.v || item.vv || 0),
  };
}

function parseCandles(payload) {
  const data = payload?.result?.data;
  if (!Array.isArray(data) || !data.length) {
    throw new Error('Candlestick payload empty');
  }

  return data.slice(-60).map((candle) => ({
    open: Number(candle.o),
    high: Number(candle.h),
    low: Number(candle.l),
    close: Number(candle.c),
    time: Number(candle.t),
  }));
}

function calculateTechnicals(series) {
  const closes = series.slice(-60);
  const rsi = calculateRsi(closes);
  const ema12 = ema(closes, 12);
  const ema26 = ema(closes, 26);
  const macdHistogram = Number((ema12 - ema26).toFixed(4));
  return {
    rsi,
    macdHistogram,
    trend: closes.at(-1) >= closes.at(-5) ? 'bullish' : 'bearish',
  };
}

function calculateRsi(closes, period = 14) {
  if (closes.length < period + 1) return 50;
  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i += 1) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }

  const rs = gains / (losses || 0.0001);
  return Math.round(100 - 100 / (1 + rs));
}

function ema(values, period) {
  if (!values.length) return 0;
  const multiplier = 2 / (period + 1);
  let emaValue = values[0];
  for (let i = 1; i < values.length; i += 1) {
    emaValue = (values[i] - emaValue) * multiplier + emaValue;
  }
  return emaValue;
}

function generateSeriesFromPrice(price) {
  const points = [];
  let current = price * 0.96;

  for (let i = 0; i < 40; i += 1) {
    current += (Math.random() - 0.45) * price * 0.002;
    points.push(Number(current.toFixed(4)));
  }

  return points;
}

function inferMacroBias(market, articles, geopoliticalSummary) {
  const articleBias = articles.reduce((total, article) => total + article.sentimentScore, 0) / articles.length;
  const marketTilt = ['BTCUSDT', 'ETHUSDT', 'NIFTY', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'AVAXUSDT', 'DOGEUSDT'].includes(market.asset)
    ? articleBias
    : market.asset === 'XAUUSD'
      ? -articleBias / 2
      : articleBias / 3;

  if (geopoliticalSummary.tag === 'Bullish' && market.trend === 'bullish') return marketTilt + 0.2;
  if (geopoliticalSummary.tag === 'Bearish' && market.trend === 'bearish') return marketTilt - 0.2;
  return marketTilt;
}

function scoreTechnicalSetup(market) {
  let score = 0;
  if (market.trend === 'bullish' && market.price > market.support) score += 1;
  if (market.trend === 'bearish' && market.price < market.resistance) score += 1;
  if (market.rsi >= 55 || market.rsi <= 45) score += 1;
  if (Math.abs(market.macdHistogram) > 0.5) score += 1;
  if (Math.abs(market.change24h) > 0.75) score += 1;
  return score;
}

function round(value) {
  return value > 100 ? Number(value.toFixed(2)) : Number(value.toFixed(4));
}
