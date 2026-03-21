import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSignals } from './aiSignalService.js';
import { mockMarkets, mockNews } from '../data/mockData.js';
import { summarizeGeopolitics } from './newsService.js';

test('generateSignals returns strict structured signals', () => {
  const summary = summarizeGeopolitics(mockNews);
  const signals = generateSignals({ markets: mockMarkets, articles: mockNews, geopoliticalSummary: summary, mode: 'swing' });

  assert.equal(signals.length, 5);
  signals.forEach((signal) => {
    assert.ok(signal.asset);
    assert.ok(['Buy', 'Sell', 'NO TRADE'].includes(signal.direction));
    assert.ok(Array.isArray(signal.tp));
    assert.ok(signal.reason.length > 10);
  });
});
