import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { LogoLockup } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';

export function Login() {
  const { signInWithPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signInError } = await signInWithPassword(email, password);
    setLoading(false);
    if (signInError) {
      // Never surface raw Supabase/Postgres error text to the user (spec §42).
      setError('We couldn’t sign you in. Check your email and password and try again.');
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-bg p-4">
      <div className="w-full max-w-[420px] bg-bg-surface border border-border-strong rounded-lg p-9 relative overflow-hidden shadow-glow">
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-accent to-transparent animate-scanline" />

        <div className="flex justify-center mb-7">
          <LogoLockup size={44} />
        </div>

        {error && (
          <div className="bg-danger/10 border border-danger/30 rounded-md px-3.5 py-2.5 text-xs text-danger mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 text-sm text-ink outline-none focus:border-accent transition-colors"
              placeholder="you@scifinetworks.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-[10px] font-bold tracking-wider text-ink-muted uppercase mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-bg-surface2 border border-border rounded px-3 py-2.5 pr-11 text-sm text-ink outline-none focus:border-accent transition-colors"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-0 bottom-0 w-11 flex items-center justify-center text-ink-muted hover:text-accent"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <Button type="submit" loading={loading} className="w-full mt-1">
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
