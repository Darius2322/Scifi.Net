import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // AUDIT FINDING: the real schema has no `profiles` or roles table — RLS on
  // every table is currently just `auth.role() = 'authenticated'`, so any
  // signed-in user has full access to everything. There is nothing in the
  // database to distinguish an owner from an agent from a technician yet.
  // Rather than invent a fake role, `profile` here is derived purely from
  // the Supabase auth user record. Role-based nav/UI restrictions in this
  // app are currently DISABLED (see src/lib/navigation.ts) because there
  // is no real signal to gate on — enforcing fake permissions in the UI
  // while the database allows everything would be misleading, not secure.
  // If/when you add a profiles+roles table with matching RLS, wire the
  // real fetch back in here.
  const profile: Profile | null = session?.user
    ? {
        id: session.user.id,
        email: session.user.email ?? '',
        fullName: (session.user.user_metadata?.full_name as string | undefined) ?? session.user.email ?? 'User',
        phone: (session.user.user_metadata?.phone as string | undefined) ?? null,
        avatarUrl: (session.user.user_metadata?.avatar_url as string | undefined) ?? null,
        role: null,
      }
    : null;

  const value = useMemo<AuthState>(
    () => ({
      session,
      profile,
      loading,
      async signInWithPassword(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error?.message ?? null };
      },
      async signOut() {
        await supabase.auth.signOut();
      },
    }),
    [session, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
