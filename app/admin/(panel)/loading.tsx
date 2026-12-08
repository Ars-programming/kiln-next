export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-8">
      <div className="h-4 w-24 animate-pulse rounded bg-fg/10" />
      <div className="h-12 w-72 max-w-full animate-pulse rounded-lg bg-fg/10" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-surface" />
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
