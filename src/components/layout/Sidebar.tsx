import { NavLink } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { LogOut } from 'lucide-react';
import { NAV, ROLES_ENABLED } from '@/lib/navigation';
import { LogoMark } from '@/components/brand/Logo';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/types';

function visibleFor(roles: Role[] | undefined, role: Role | null | undefined) {
  if (!ROLES_ENABLED) return true;
  if (!roles || roles.length === 0) return true;
  if (!role) return false;
  return roles.includes(role);
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, signOut } = useAuth();

  return (
    <>
      {/* Mobile scrim */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-20 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-sidebar h-screen flex-shrink-0 bg-bg-surface
          border-r border-border flex flex-col transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="p-3.5 border-b border-border flex items-center gap-2.5">
          <LogoMark />
          <div className="leading-tight">
            <div className="text-[13px] font-extrabold text-accent tracking-wider">SCIFI NETWORKS</div>
            <div className="text-[9px] text-ink-muted tracking-[0.15em]">v2.0</div>
          </div>
          <button
            onClick={onClose}
            className="ml-auto text-ink-muted hover:text-danger p-1 lg:hidden"
            aria-label="Close menu"
          >
            <Icons.X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {NAV.filter((s) => visibleFor(s.roles, profile?.role)).map((section) => {
            const Icon = (Icons[section.icon as keyof typeof Icons] as Icons.LucideIcon) ?? Icons.Circle;
            return (
              <div key={section.path} className="mb-0.5">
                <NavLink
                  to={section.path}
                  end={section.path === '/'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[12px] font-medium border border-transparent transition-colors
                    ${isActive ? 'bg-accent/10 text-accent border-accent/15' : 'text-ink-muted hover:bg-bg-surface2 hover:text-ink'}`
                  }
                >
                  <Icon size={15} strokeWidth={2} />
                  {section.label}
                </NavLink>
                {section.children && (
                  <div className="ml-6 mt-0.5 border-l border-border pl-2.5 flex flex-col gap-0.5">
                    {section.children
                      .filter((c) => visibleFor(c.roles, profile?.role))
                      .map((child) => (
                        <NavLink
                          key={child.path}
                          to={child.path}
                          end
                          onClick={onClose}
                          className={({ isActive }) =>
                            `text-[11.5px] px-2 py-1.5 rounded transition-colors ${
                              isActive ? 'text-accent' : 'text-ink-muted hover:text-ink'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-border p-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-accent/20 to-accent-blue/20 border border-border flex items-center justify-center text-[12px] font-bold text-accent flex-shrink-0">
              {(profile?.fullName ?? '?').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink truncate">{profile?.fullName ?? 'Loading…'}</div>
              <div className="text-[9px] text-ink-muted uppercase tracking-wide truncate">{profile?.email ?? ''}</div>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-danger/10 border border-danger/25 text-[#ff6b85] text-xs font-bold hover:bg-danger/15 transition-colors"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
