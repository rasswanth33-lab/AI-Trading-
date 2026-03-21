import { useState } from 'react';
import { api } from './api/client.js';
import { Header } from './components/Header.jsx';
import { Layout } from './components/Layout.jsx';
import { LoadingSkeleton } from './components/LoadingSkeleton.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { useTradingDashboard } from './hooks/useTradingDashboard.js';

function App() {
  const [mode, setMode] = useState('swing');
  const [activeUser, setActiveUser] = useState(null);
  const { data, loading, error, reload } = useTradingDashboard(mode);

  async function handleSaveTrade(signal) {
    try {
      await api.saveTrade({
        asset: signal.asset,
        direction: signal.direction,
        entry: signal.entry,
        stopLoss: signal.sl,
        takeProfits: signal.tp,
        confidence: signal.confidence,
        mode: signal.mode,
        reason: signal.reason,
        status: 'Watching',
      });
      reload();
    } catch (err) {
      alert(err.message || 'Failed to save trade.');
    }
  }

  async function handleAddJournal() {
    try {
      await api.addJournalEntry({
        title: 'Post-session review',
        mood: 'Focused',
        performance: '0R',
        content: 'Reviewed the board, avoided forcing low-quality trades, and documented liquidity trap levels for the next session.',
      });
      reload();
    } catch (err) {
      alert(err.message || 'Failed to add journal entry.');
    }
  }

  return (
    <Layout>
      <Header
        mode={mode}
        onModeChange={setMode}
        onRefresh={reload}
        generatedAt={data?.generatedAt}
        sources={data?.sources}
      />

      {loading ? <div className="mx-auto max-w-7xl px-4 py-6"><LoadingSkeleton /></div> : null}
      {!loading && error ? (
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-200">
            <h2 className="text-xl font-semibold">Dashboard failed to load</h2>
            <p className="mt-2 text-sm">{error}</p>
            <button type="button" onClick={reload} className="mt-4 rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white">
              Retry
            </button>
          </div>
        </div>
      ) : null}
      {!loading && !error && data ? (
        <DashboardPage
          data={data}
          activeUser={activeUser}
          onUserChange={setActiveUser}
          onSaveTrade={handleSaveTrade}
          onAddJournal={handleAddJournal}
        />
      ) : null}
    </Layout>
  );
}

export default App;
