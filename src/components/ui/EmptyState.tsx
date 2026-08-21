import type { LucideIcon } from 'lucide-react';
import { Button } from './Button';

interface Props {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Every list/table in the app should render this instead of a blank area
 * when there's no data — never a fabricated row. See spec §41, §70.
 */
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 gap-3">
      <div className="w-12 h-12 rounded-lg bg-bg-surface2 border border-border flex items-center justify-center text-ink-muted">
        <Icon size={22} strokeWidth={1.75} />
      </div>
      <div className="text-sm font-semibold text-ink">{title}</div>
      <div className="text-xs text-ink-muted max-w-xs">{description}</div>
      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
