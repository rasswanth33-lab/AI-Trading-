export function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-28 rounded-3xl bg-slate-900" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="h-96 rounded-3xl bg-slate-900 lg:col-span-2" />
        <div className="h-96 rounded-3xl bg-slate-900" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-40 rounded-3xl bg-slate-900" />
        <div className="h-40 rounded-3xl bg-slate-900" />
        <div className="h-40 rounded-3xl bg-slate-900" />
      </div>
    </div>
  );
}
