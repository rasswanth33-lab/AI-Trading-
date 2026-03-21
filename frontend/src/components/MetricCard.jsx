export function MetricCard({ label, value, tone = 'neutral', helper }) {
  const toneStyles = {
    positive: 'text-emerald-400',
    negative: 'text-rose-400',
    neutral: 'text-slate-200',
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
      <div className="text-sm text-slate-400">{label}</div>
      <div className={`mt-2 text-2xl font-semibold ${toneStyles[tone]}`}>{value}</div>
      {helper ? <div className="mt-1 text-xs text-slate-500">{helper}</div> : null}
    </div>
  );
}
