import { formatPrice } from '../lib/formatters.js';

export function SignalCard({ signal, onSave }) {
  const isTrade = signal.direction !== 'NO TRADE';
  const accent = signal.direction === 'Buy' ? 'emerald' : signal.direction === 'Sell' ? 'rose' : 'amber';

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{signal.mode} • {signal.timeframe}</div>
          <h3 className="mt-1 text-xl font-semibold text-white">{signal.asset}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          accent === 'emerald'
            ? 'bg-emerald-500/20 text-emerald-300'
            : accent === 'rose'
              ? 'bg-rose-500/20 text-rose-300'
              : 'bg-amber-500/20 text-amber-300'
        }`}>
          {signal.direction}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
        <div className="rounded-xl bg-slate-900 px-3 py-2">
          <div className="text-xs text-slate-500">Entry</div>
          <div className="mt-1 font-medium">{formatPrice(signal.entry)}</div>
        </div>
        <div className="rounded-xl bg-slate-900 px-3 py-2">
          <div className="text-xs text-slate-500">Stop loss</div>
          <div className="mt-1 font-medium">{formatPrice(signal.sl)}</div>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-slate-900 px-3 py-3 text-sm text-slate-300">
        <div className="text-xs text-slate-500">Take profit targets</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {signal.tp.length ? signal.tp.map((target) => (
            <span key={target} className="rounded-full border border-slate-700 px-2 py-1 text-xs">
              {formatPrice(target)}
            </span>
          )) : <span className="text-xs text-slate-500">No targets — stand aside.</span>}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-400">Confidence</span>
        <span className="font-semibold text-white">{signal.probability}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-300">{signal.reason}</p>
      <button
        type="button"
        onClick={() => onSave(signal)}
        disabled={!isTrade}
        className="mt-4 w-full rounded-xl bg-accent-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-accent-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
      >
        {isTrade ? 'Save to watchlist' : 'No action — wait'}
      </button>
    </article>
  );
}
