import { formatTimestamp } from '../lib/formatters.js';

export function JournalPanel({ entries, onAddEntry }) {
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onAddEntry}
        className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-accent-400 hover:text-white"
      >
        Add journal note
      </button>
      {entries.map((entry) => (
        <article key={entry.id || entry._id} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">{entry.title}</h3>
              <p className="text-xs text-slate-500">{entry.mood} • {entry.performance}</p>
            </div>
            <div className="text-xs text-slate-500">{entry.createdAt ? formatTimestamp(entry.createdAt) : 'New'}</div>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-300">{entry.content}</p>
        </article>
      ))}
    </div>
  );
}
