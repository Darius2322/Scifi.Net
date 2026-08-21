import type { NavSection } from '@/types';

// Single source of truth for both the desktop sidebar and the mobile
// bottom nav / "More" sheet. Icons are lucide-react names resolved in
// Sidebar.tsx and MobileNav.tsx.
//
// AUDIT FINDING: the real schema has no profiles/roles table, so `roles`
// below is currently inert everywhere it's set — see AuthContext.tsx.
// Left in place (rather than deleted) so re-enabling RBAC later is a
// matter of restoring real role data, not rebuilding this file.
export const ROLES_ENABLED = false;

export const NAV: NavSection[] = [
  { label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
  {
    label: 'Customers',
    path: '/customers',
    icon: 'Users',
    children: [
      { label: 'All Customers', path: '/customers' },
      { label: 'PPPoE Customers', path: '/customers/pppoe' },
      { label: 'Payments', path: '/customers/payments' },
      { label: 'Support', path: '/customers/support' },
    ],
  },
  {
    label: 'Vouchers',
    path: '/vouchers',
    icon: 'Ticket',
    children: [
      { label: 'All Vouchers', path: '/vouchers' },
      { label: 'Faulty', path: '/vouchers/faulty' },
    ],
  },
  {
    label: 'Agents',
    path: '/agents',
    icon: 'Handshake',
    children: [
      { label: 'All Agents', path: '/agents' },
      { label: 'Performance', path: '/agents/performance' },
      { label: 'Voucher Allocation', path: '/agents/allocation' },
    ],
    roles: ['owner', 'admin', 'manager'],
  },
  {
    label: 'Installations',
    path: '/installations',
    icon: 'Wrench',
    children: [
      { label: 'Requests', path: '/installations' },
      { label: 'Scheduled', path: '/installations/scheduled' },
      { label: 'In Progress', path: '/installations/in-progress' },
      { label: 'Completed', path: '/installations/completed' },
    ],
  },
  {
    label: 'Network',
    path: '/network',
    icon: 'Router',
    children: [
      { label: 'Routers', path: '/network/routers' },
      { label: 'Connected Users', path: '/network/connected' },
      { label: 'Configurations', path: '/network/configs' },
      { label: 'Alerts', path: '/network/alerts' },
    ],
  },
  {
    label: 'Finance',
    path: '/finance',
    icon: 'Wallet',
    children: [
      { label: 'Payments', path: '/finance/payments' },
      { label: 'Revenue', path: '/finance/revenue' },
      { label: 'Expenses', path: '/finance/expenses' },
      { label: 'Refunds', path: '/finance/refunds' },
      { label: 'Commissions', path: '/finance/commissions' },
    ],
    roles: ['owner', 'admin', 'finance'],
  },
  {
    label: 'Messaging',
    path: '/messaging',
    icon: 'MessageSquare',
    children: [
      { label: 'Messages', path: '/messaging' },
      { label: 'Templates', path: '/messaging/templates' },
      { label: 'Automation', path: '/messaging/automation' },
    ],
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: 'BarChart3',
  },
  {
    label: 'Activity',
    path: '/activity',
    icon: 'ScrollText',
    children: [
      { label: 'Activity Logs', path: '/activity' },
      { label: 'Security Logs', path: '/activity/security', roles: ['owner', 'admin'] },
    ],
  },
  { label: 'Settings', path: '/settings', icon: 'Settings' },
];

/** Primary five for the mobile bottom nav (§59) — rest live under "More". */
export const MOBILE_PRIMARY_PATHS = ['/', '/customers', '/vouchers', '/installations'];
