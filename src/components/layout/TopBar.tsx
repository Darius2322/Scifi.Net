import { useEffect, useState } from 'react';
import { Menu, Search, Bell } from 'lucide-react';

export function TopBar({ title, subtitle, onMenuClick }: { title: string; subtitle?: string; onMenuClick: () => void }) {
  const [shortcutHint, setShortcutHint] = useState('Ctrl K');

  useEffect(() => {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform ?? '');
    setShortcutHint(isMac ? '⌘K' : 'Ctrl K');
  }, []);

  return (
    <header className="bg-bg-surface border-b border-border px-4 lg:px-5 py-2.5 flex items-center gap-3 flex-shrink-0 z-10">
      <button onClick={onMenuClick} className="lg:hidden text-ink-muted hover:text-ink p-1" aria-label="Open menu">
        <Menu size={20} />
      </button>

      <div className="min-w-0">
        <h1 className="text-sm font-bold text-ink truncate">{title}</h1>
        {subtitle && <p className="text-[11px] text-ink-muted mt-0.5 truncate">{subtitle}</p>}
      </div>

      <div className="hidden md:flex relative flex-1 max-w-md ml-4">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          placeholder="Search customers, vouchers, agents…"
          className="w-full bg-bg-surface2 border border-border rounded pl-8 pr-14 py-2 text-xs text-ink placeholder:text-ink-muted outline-none focus:border-accent transition-colors"
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] text-ink-muted border border-border rounded px-1.5 py-0.5">
          {shortcutHint}
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          className="relative bg-bg-surface2 border border-border rounded-md p-2 text-ink-muted hover:text-ink hover:border-border-strong transition-colors"
          aria-label="Notifications"
        >
          <Bell size={15} />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-danger border-2 border-bg-surface" />
        </button>
      </div>
    </header>
  );
}
