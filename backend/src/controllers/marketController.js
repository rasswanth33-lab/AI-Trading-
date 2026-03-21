import { generateSignals, buildAiPrompt } from '../services/aiSignalService.js';
import { buildMarketOverview, getMarketSnapshot } from '../services/marketService.js';
import { getGeopoliticalNews, summarizeGeopolitics } from '../services/newsService.js';
import { createJournalEntry, createTrade, createUser, listJournalEntries, listTrades, listUsers } from '../services/storeService.js';
import { calculateRiskPlan } from '../services/riskService.js';

export async function getDashboard(req, res) {
  const mode = req.query.mode === 'scalp' ? 'scalp' : 'swing';
  const [{ markets, source: marketSource }, { articles, source: newsSource }, trades, journal] = await Promise.all([
    getMarketSnapshot(),
    getGeopoliticalNews(),
    listTrades(),
    listJournalEntries(),
  ]);

  const overview = buildMarketOverview(markets);
  const geopoliticalSummary = summarizeGeopolitics(articles);
  const signals = generateSignals({ markets, articles, geopoliticalSummary, mode });
  const firstTrade = signals.find((signal) => signal.direction !== 'NO TRADE');
  const riskPlan = calculateRiskPlan({
    accountSize: 15000,
    riskPercent: mode === 'scalp' ? 1 : 1.5,
    entry: typeof firstTrade?.entry === 'number' ? firstTrade.entry : 0,
    stopLoss: typeof firstTrade?.sl === 'number' ? firstTrade.sl : 0,
  });

  res.json({
    generatedAt: new Date().toISOString(),
    mode,
    sources: { marketSource, newsSource },
    aiPrompt: buildAiPrompt(),
    overview,
    signals,
    geopoliticalSummary,
    news: articles,
    savedTrades: trades,
    journal,
    riskPlan,
  });
}

export async function refreshSignals(req, res) {
  return getDashboard(req, res);
}

export async function signup(req, res) {
  const { name, email } = req.body;
  const user = await createUser({ name, email });
  res.status(201).json(user);
}

export async function login(req, res) {
  const { email } = req.body;
  const users = await listUsers();
  const user = users.find((item) => item.email === email) || users[0];
  res.json({
    user,
    token: 'demo-token',
  });
}

export async function saveTrade(req, res) {
  const trade = await createTrade(req.body);
  res.status(201).json(trade);
}

export async function addJournalEntry(req, res) {
  const entry = await createJournalEntry(req.body);
  res.status(201).json(entry);
}

export async function getHealth(req, res) {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
}
