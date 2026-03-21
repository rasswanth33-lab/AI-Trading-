import { useTheme } from '../context/ThemeContext.jsx';

export function Header({ mode, onModeChange, onRefresh, generatedAt, sources }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-accent-400">AI Trading Intelligence Platform</p>
          <h1 className="text-2xl font-semibold text-white">Institutional-grade trade intelligence</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time context, strict confluence signals, and geopolitical analysis without automated execution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-slate-800 bg-slate-900 p-1">
            {['scalp', 'swing'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onModeChange(item)}
                className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                  mode === item ? 'bg-accent-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item} mode
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-accent-400 hover:text-white"
          >
            Refresh signals
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-accent-400 hover:text-white"
          >
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs text-slate-400">
            <div>Updated: {generatedAt ? new Date(generatedAt).toLocaleTimeString() : '—'}</div>
            <div>Data: {sources ? `${sources.marketSource} / ${sources.newsSource}` : '—'}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
