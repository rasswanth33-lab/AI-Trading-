import { formatTimestamp } from '../lib/formatters.js';

export function GeopoliticalPanel({ summary, news }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            summary.tag === 'Bullish'
              ? 'bg-emerald-500/20 text-emerald-300'
              : summary.tag === 'Bearish'
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-slate-700 text-slate-200'
          }`}>
            {summary.tag}
          </span>
          <p className="text-sm text-slate-400">AI geopolitical summary</p>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-200">{summary.summary}</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            ['Crypto', summary.cryptoImpact],
            ['Gold', summary.goldImpact],
            ['USD', summary.usdImpact],
            ['Indices', summary.equitiesImpact],
          ].map(([label, content]) => (
            <div key={label} className="rounded-xl bg-slate-900 px-3 py-3">
              <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
              <div className="mt-2 text-sm text-slate-300">{content}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {news.map((item) => (
          <article key={item.id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.region}</span>
              <span className="text-xs text-slate-500">{formatTimestamp(item.publishedAt)}</span>
            </div>
            <h3 className="mt-2 text-sm font-semibold text-white">{item.headline}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{item.summary}</p>
            <div className="mt-3 text-xs text-accent-400">{item.impact}</div>
          </article>
        ))}
      </div>
    </div>
  );
}
