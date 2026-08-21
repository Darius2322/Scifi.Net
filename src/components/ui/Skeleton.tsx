export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-bg-surface2 rounded ${className}`} />;
}

export function StatCardSkeleton() {
  return (
    <div className="bg-bg-surface border border-border rounded-lg p-4 flex flex-col gap-3">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-7 w-28" />
      <Skeleton className="h-2 w-16" />
    </div>
  );
}
