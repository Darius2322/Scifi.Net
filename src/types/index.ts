// Domain types are intentionally provisional. Once more of the real
// Supabase schema is available, generate these with
// `supabase gen types typescript` and replace this file rather than
// hand-maintaining it — hand-written types drift from the database and
// hide RLS/shape mismatches.

// No roles/profiles table exists in the real schema yet (see AuthContext.tsx
// audit note) — Role is kept for when one is added, but `Profile.role` is
// nullable and nothing in the app currently gates on it.
export type Role = 'owner' | 'admin' | 'manager' | 'agent' | 'technician' | 'support' | 'finance';

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role | null;
  avatarUrl: string | null;
}

export interface NavChild {
  label: string;
  path: string;
  /** Roles allowed to see this item. Omit to allow all authenticated roles. */
  roles?: Role[];
}

export interface NavSection {
  label: string;
  path: string;
  icon: string; // lucide-react icon name, resolved in Sidebar
  children?: NavChild[];
  roles?: Role[];
}
