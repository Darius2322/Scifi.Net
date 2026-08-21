import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

export function DataToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  filters,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  filters?: { label: string; active: boolean; onClick: () => void }[];
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="relative">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full bg-bg-surface2 border border-border rounded pl-8 pr-3 py-2.5 text-xs text-ink placeholder:text-ink-muted outline-none focus:border-accent transition-colors"
        />
      </div>
      {filters && filters.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          {filters.map((f) => (
            <button
              key={f.label}
              onClick={f.onClick}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors whitespace-nowrap
                ${f.active ? 'bg-accent/10 text-accent border-accent/25' : 'bg-bg-surface2 text-ink-muted border-border hover:text-ink'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between pt-3">
      <span className="text-[11px] text-ink-muted">
        {total === 0 ? 'No results' : `${from}–${to} of ${total}`}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="p-1.5 rounded border border-border text-ink-muted hover:text-ink disabled:opacity-35 disabled:hover:text-ink-muted transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft size={14} />
        </button>
        <span className="text-[11px] text-ink-muted px-1 font-mono">
          {page} / {totalPages}
        </span>
        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="p-1.5 rounded border border-border text-ink-muted hover:text-ink disabled:opacity-35 disabled:hover:text-ink-muted transition-colors"
          aria-label="Next page"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
