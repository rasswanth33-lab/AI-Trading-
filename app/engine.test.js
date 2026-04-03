import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateRiskPlan, generateSignals, getDashboard } from './engine.js';
import { marketSnapshots, newsFeed } from './data.js';

test('dashboard returns a strict signal set and chart payload', async () => {
  const dashboard = await getDashboard('swing');
  assert.equal(dashboard.mode, 'swing');
  assert.equal(Array.isArray(dashboard.signals), true);
  assert.equal(Array.isArray(dashboard.chart.points), true);
  assert.ok(dashboard.signals.length >= 5);
  assert.ok(typeof dashboard.dataSource === 'string');
});

test('signal engine returns valid directions only', async () => {
  const summary = (await getDashboard('scalp')).geopoliticalSummary;
  const signals = generateSignals({ markets: marketSnapshots, articles: newsFeed, geopoliticalSummary: summary, mode: 'scalp' });
  for (const signal of signals) {
    assert.ok(['Buy', 'Sell', 'NO TRADE'].includes(signal.direction));
  }
});

test('risk plan respects 1-2 percent sizing math', () => {
  const riskPlan = calculateRiskPlan({ accountSize: 10000, riskPercent: 1, entry: 100, stopLoss: 95 });
  assert.equal(riskPlan.riskAmount, 100);
  assert.equal(riskPlan.positionSize, 20);
});
