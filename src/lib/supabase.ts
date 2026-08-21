import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // Fail loudly in dev rather than silently hitting undefined endpoints.
  // eslint-disable-next-line no-console
  console.error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env.local and fill in your project values.'
  );
}

// IMPORTANT: this client must only ever be constructed with the public
// anon key. The service-role key grants full bypass of Row Level Security
// and must never be imported into browser code. Privileged operations
// (sending SMS/WhatsApp, router API calls, payment provider calls) belong
// in Supabase Edge Functions, called via supabase.functions.invoke(...).
export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
