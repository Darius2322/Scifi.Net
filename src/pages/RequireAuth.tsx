import type { ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Login } from '@/pages/Login';
import { LogoMark } from '@/components/brand/Logo';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-bg gap-4">
        <div className="animate-pulse-dot">
          <LogoMark size={40} />
        </div>
        <div className="text-[10px] text-ink-muted tracking-[0.2em] uppercase">Connecting…</div>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return <>{children}</>;
}
