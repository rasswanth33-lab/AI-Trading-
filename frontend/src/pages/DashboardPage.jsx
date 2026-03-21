import { useMemo } from 'react';
import { api } from '../api/client.js';
import { AuthPanel } from '../components/AuthPanel.jsx';
import { GeopoliticalPanel } from '../components/GeopoliticalPanel.jsx';
import { JournalPanel } from '../components/JournalPanel.jsx';
import { MarketTable } from '../components/MarketTable.jsx';
import { MetricCard } from '../components/MetricCard.jsx';
import { Panel } from '../components/Panel.jsx';
import { RiskManagementPanel } from '../components/RiskManagementPanel.jsx';
import { SignalCard } from '../components/SignalCard.jsx';
import { TradingViewWidget } from '../components/TradingViewWidget.jsx';

export function DashboardPage({ data, activeUser, onUserChange, onSaveTrade, onAddJournal }) {
  const assets = useMemo(
    () => data.overview.categories.flatMap((category) => category.assets),
    [data.overview.categories],
  );

  async function handleLogin(payload) {
    const response = await api.login(payload);
    onUserChange(response.user);
  }

  async function handleSignup(payload) {
    const response = await api.signup(payload);
    onUserChange(response);
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Risk regime" value={data.overview.riskIndicator.label} tone={data.overview.riskIndicator.score >= 0 ? 'positive' : 'negative'} helper={`Score ${data.overview.riskIndicator.score}`} />
        <MetricCard label="Mode" value={data.mode === 'scalp' ? 'Scalp Mode' : 'Swing Mode'} helper="Signal engine profile" />
        <MetricCard label="Signals displayed" value={String(data.signals.length)} helper="Quality-filtered setups" />
        <MetricCard label="AI prompt discipline" value="Strict confluence" helper="No-trade output when conditions weaken" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Live price charts" subtitle="TradingView advanced chart for market structure, support, and resistance mapping.">
          <TradingViewWidget />
        </Panel>
        <Panel title="Top movers" subtitle="Session leaders and laggards across tracked assets.">
          <div className="space-y-4">
            <div>
              <div className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-500">Gainers</div>
              <div className="space-y-2">
                {data.overview.gainers.map((item) => (
                  <div key={item.asset} className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-3">
                    <span className="font-medium text-white">{item.asset}</span>
                    <span className="text-emerald-400">+{item.change24h.toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-500">Losers</div>
              <div className="space-y-2">
                {data.overview.losers.map((item) => (
                  <div key={item.asset} className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3 py-3">
                    <span className="font-medium text-white">{item.asset}</span>
                    <span className="text-rose-400">{item.change24h.toFixed(2)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      </section>

      <Panel title="Market overview" subtitle="Crypto, forex, indices, and macro-sensitive assets in one board.">
        <MarketTable assets={assets} />
      </Panel>

      <Panel title="AI trading signals" subtitle="Only high-confluence trades qualify. Mixed conditions become NO TRADE.">
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {data.signals.map((signal) => (
            <SignalCard key={`${signal.asset}-${signal.mode}`} signal={signal} onSave={onSaveTrade} />
          ))}
        </div>
      </Panel>

      <Panel title="Geopolitical analysis" subtitle="Latest macro headlines translated into asset-specific trading context.">
        <GeopoliticalPanel summary={data.geopoliticalSummary} news={data.news} />
      </Panel>

      <Panel title="Risk management system" subtitle="Position sizing, 1–2% rule, and overtrading guardrails.">
        <RiskManagementPanel riskPlan={data.riskPlan} />
      </Panel>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel title="Saved trades & journal" subtitle="Capture execution discipline and monitor active ideas.">
          <div className="space-y-3">
            {data.savedTrades.map((trade) => (
              <div key={trade.id || trade._id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white">{trade.asset} • {trade.direction}</div>
                    <div className="text-xs text-slate-500">{trade.status} • {trade.mode}</div>
                  </div>
                  <div className="text-sm text-accent-400">{trade.confidence || trade.probability}</div>
                </div>
                <p className="mt-3 text-sm text-slate-300">{trade.notes || trade.reason}</p>
              </div>
            ))}
            <JournalPanel entries={data.journal} onAddEntry={onAddJournal} />
          </div>
        </Panel>

        <Panel title="User workspace" subtitle="Login, signup, and demo user switching for the journal workflow.">
          <AuthPanel user={activeUser} onLogin={handleLogin} onSignup={handleSignup} />
        </Panel>
      </section>
    </main>
  );
}
