export function TrailSkeleton() {
  return (
    <div className="mt-6 animate-pulse space-y-6" aria-label="Loading the trail">
      <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-[92px] rounded-xl bg-raised/60" />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-12 rounded-lg bg-raised/50" />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-raised/50" />
      </div>
    </div>
  );
}
