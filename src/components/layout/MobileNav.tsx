import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { NAV, MOBILE_PRIMARY_PATHS, ROLES_ENABLED } from '@/lib/navigation';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/types';

function visibleFor(roles: Role[] | undefined, role: Role | null | undefined) {
  if (!ROLES_ENABLED) return true;
  if (!roles || roles.length === 0) return true;
  if (!role) return false;
  return roles.includes(role);
}

export function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const { profile } = useAuth();
  const navigate = useNavigate();

  const visible = NAV.filter((s) => visibleFor(s.roles, profile?.role));
  const primary = visible.filter((s) => MOBILE_PRIMARY_PATHS.includes(s.path));
  const rest = visible.filter((s) => !MOBILE_PRIMARY_PATHS.includes(s.path));

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMoreOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-bg-surface border-t border-border rounded-t-lg max-h-[70vh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            <div className="w-10 h-1 rounded-full bg-border-strong mx-auto mt-2.5 mb-1" />
            <div className="grid grid-cols-3 gap-1 p-4">
              {rest.map((item) => {
                const Icon = (Icons[item.icon as keyof typeof Icons] as Icons.LucideIcon) ?? Icons.Circle;
                return (
                  <button
                    key={item.path}
                    onClick={() => {
                      setMoreOpen(false);
                      navigate(item.path);
                    }}
                    className="flex flex-col items-center gap-1.5 py-3 rounded-md text-ink-muted hover:text-accent hover:bg-bg-surface2 transition-colors"
                  >
                    <Icon size={19} strokeWidth={1.9} />
                    <span className="text-[10px] font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-bg-surface border-t border-border pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-14">
          {primary.map((item) => {
            const Icon = (Icons[item.icon as keyof typeof Icons] as Icons.LucideIcon) ?? Icons.Circle;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[9.5px] font-medium ${
                    isActive ? 'text-accent' : 'text-ink-muted'
                  }`
                }
              >
                <Icon size={19} strokeWidth={2} />
                {item.label}
              </NavLink>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[9.5px] font-medium text-ink-muted"
          >
            <Icons.Menu size={19} strokeWidth={2} />
            More
          </button>
        </div>
      </nav>
    </>
  );
}
