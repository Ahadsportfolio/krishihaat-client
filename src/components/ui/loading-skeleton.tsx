export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading content" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="overflow-hidden rounded-3xl border border-border bg-white" key={index}>
          <div className="skeleton h-52 w-full rounded-none bg-emerald-50" />
          <div className="space-y-4 p-5">
            <div className="skeleton h-4 w-1/3 bg-slate-100" />
            <div className="skeleton h-7 w-4/5 bg-slate-100" />
            <div className="skeleton h-4 w-2/3 bg-slate-100" />
            <div className="skeleton h-10 w-full bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
