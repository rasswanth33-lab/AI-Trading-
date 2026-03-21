const MODE_CONFIG = {
  scalp: { timeframe: '1m / 5m', entryBuffer: 0.002, stopBuffer: 0.004, rr: 2.2 },
  swing: { timeframe: '1H / 4H / 1D', entryBuffer: 0.001, stopBuffer: 0.008, rr: 2.8 },
};

/**
 * Institutional-style signal engine.
 * It only returns a trade when higher timeframe trend, technical structure,
 * and geopolitics/sentiment align. Otherwise it emits NO TRADE.
 */
export function generateSignals({ markets, articles, geopoliticalSummary, mode = 'swing' }) {
  const config = MODE_CONFIG[mode] || MODE_CONFIG.swing;

  return markets.slice(0, 5).map((market) => {
    const macroBias = inferMacroBias(market, articles, geopoliticalSummary);
    const trendAligned =
      (market.trend === 'bullish' && market.rsi >= 55 && market.macdHistogram > 0) ||
      (market.trend === 'bearish' && market.rsi <= 45 && market.macdHistogram < 0);

    const technicalScore = scoreTechnicalSetup(market);
    const sentimentAligned =
      (market.trend === 'bullish' && macroBias >= 0.15) ||
      (market.trend === 'bearish' && macroBias <= -0.15);

    if (!(trendAligned && technicalScore >= 3 && sentimentAligned)) {
      return buildNoTradeSignal(market, mode, technicalScore, macroBias);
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
      probability: `${confidence}%`,
      confidence,
      timeframe: config.timeframe,
      mode,
      reason: `${market.label} shows ${market.trend} higher timeframe structure, RSI ${market.rsi}, MACD histogram ${market.macdHistogram}, and ${geopoliticalSummary.tag.toLowerCase()} macro support. Watch for fakeouts around ${market.resistance}/${market.support} before full confirmation.`,
    };
  });
}

function inferMacroBias(market, articles, geopoliticalSummary) {
  const articleBias = articles.reduce((total, article) => total + article.sentimentScore, 0) / Math.max(articles.length, 1);
  const marketTilt = ['BTCUSDT', 'ETHUSDT', 'NIFTY'].includes(market.asset)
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
  if (Math.abs(market.macdHistogram) > 15) score += 1;
  if (Math.abs(market.change24h) > 0.75) score += 1;
  return score;
}

function buildNoTradeSignal(market, mode, technicalScore, macroBias) {
  return {
    asset: market.asset,
    direction: 'NO TRADE',
    entry: 'N/A',
    sl: 'N/A',
    tp: [],
    probability: `${Math.max(35, technicalScore * 12)}%`,
    confidence: Math.max(35, technicalScore * 12),
    timeframe: MODE_CONFIG[mode]?.timeframe || MODE_CONFIG.swing.timeframe,
    mode,
    reason: `NO TRADE — confluence is incomplete. Technical score ${technicalScore}/5 and macro bias ${macroBias.toFixed(2)} do not fully confirm the setup. Avoid forcing trades into possible fakeouts or liquidity traps.`,
  };
}

function round(value) {
  return value > 100 ? Number(value.toFixed(2)) : Number(value.toFixed(4));
}

export function buildAiPrompt() {
  return 'Act as a professional trader. Based on price data, RSI, MACD, and current geopolitical news, generate high-probability trade setups with entry, stop loss, take profit, and reasoning.';
}
