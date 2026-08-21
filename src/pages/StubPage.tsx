import type { LucideIcon } from 'lucide-react';
import { Construction } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';

/**
 * Placeholder for modules from the existing app not yet ported into the
 * new shell. This is NOT a fake-functionality substitute for real features
 * (spec §70) — it's a scaffolding marker so nothing 404s while each module
 * gets rebuilt against the real schema in its own pass.
 */
export function StubPage({
  title,
  subtitle,
  icon: Icon = Construction,
}: {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
}) {
  return (
    <AppShell title={title} subtitle={subtitle}>
      <Card>
        <EmptyState
          icon={Icon}
          title={`${title} — not yet migrated`}
          description="This module's existing functionality still needs to be ported into the new design system. Nothing here is faked or final."
        />
      </Card>
    </AppShell>
  );
}
