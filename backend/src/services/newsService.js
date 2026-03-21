import { env } from '../config/env.js';
import { mockNews } from '../data/mockData.js';

export async function getGeopoliticalNews() {
  if (!env.newsApiKey) {
    return {
      articles: mockNews,
      source: 'mock (missing NEWS_API_KEY)',
    };
  }

  try {
    const params = new URLSearchParams({
      apiKey: env.newsApiKey,
      category: 'business',
      language: 'en',
      pageSize: '5',
    });

    const response = await fetch(`${env.newsApiUrl}?${params.toString()}`);
    if (!response.ok) {
      throw new Error(`News API failed with ${response.status}`);
    }

    const data = await response.json();
    const articles = data.articles.map((article, index) => ({
      id: `news-live-${index}`,
      headline: article.title,
      summary: article.description || 'No summary provided.',
      impact: inferImpact(article.title, article.description),
      region: article.source?.name || 'Global',
      sentimentScore: inferSentiment(article.title, article.description),
      publishedAt: article.publishedAt,
    }));

    return {
      articles,
      source: 'live',
    };
  } catch (error) {
    return {
      articles: mockNews,
      source: `mock (${error.message})`,
    };
  }
}

function inferSentiment(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  if (/(rebound|growth|cooling|optimism|ease|support)/.test(text)) return 0.6;
  if (/(war|shock|selloff|stress|inflation|sanction)/.test(text)) return -0.55;
  return 0.05;
}

function inferImpact(title = '', description = '') {
  const sentiment = inferSentiment(title, description);
  if (sentiment > 0.2) return 'Bullish';
  if (sentiment < -0.2) return 'Bearish';
  return 'Neutral';
}

export function summarizeGeopolitics(articles) {
  const aggregate = articles.reduce(
    (accumulator, article) => {
      accumulator.score += article.sentimentScore;
      return accumulator;
    },
    { score: 0 },
  );

  const score = aggregate.score / Math.max(articles.length, 1);
  const tone = score > 0.2 ? 'Bullish' : score < -0.2 ? 'Bearish' : 'Neutral';

  return {
    tag: tone,
    summary: `Macro tone is ${tone.toLowerCase()}. Crypto benefits from easing rate pressure, gold remains supported as a hedge, and USD/index moves depend on whether follow-through risk sentiment holds into the next session.`,
    cryptoImpact: score > 0 ? 'Constructive for BTC/ETH momentum if support levels hold.' : 'Defensive unless buyers reclaim intraday structure.',
    goldImpact: score < 0 ? 'Safe-haven demand can keep gold bid on geopolitical stress.' : 'Gold may consolidate while still holding a medium-term bid.',
    usdImpact: score < 0 ? 'USD may catch haven flows on elevated uncertainty.' : 'USD softens if risk appetite broadens and yields cool.',
    equitiesImpact: score > 0 ? 'Indices can extend if breadth confirms the move.' : 'Indices vulnerable to failed breakouts and liquidity grabs.',
  };
}
