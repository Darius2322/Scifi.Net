import { Routes, Route } from 'react-router-dom';
import {
  Users, Ticket, Handshake, Wrench, Router as RouterIcon,
  Wallet, MessageSquare, BarChart3, ScrollText, Settings as SettingsIcon,
} from 'lucide-react';
import { Dashboard } from '@/pages/Dashboard';
import { StubPage } from '@/pages/StubPage';
import { VouchersList } from '@/pages/vouchers/VouchersList';
import { CustomersList } from '@/pages/customers/CustomersList';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />

      <Route path="/customers" element={<CustomersList />} />
      <Route path="/customers/pppoe" element={<CustomersList />} />
      <Route
        path="/customers/payments"
        element={<StubPage title="Customer Payments" subtitle="All payments across customers" icon={Users} />}
      />
      <Route
        path="/customers/support"
        element={<StubPage title="Customer Support" subtitle="Support tickets" icon={Users} />}
      />
      <Route path="/vouchers" element={<VouchersList />} />
      <Route
        path="/vouchers/faulty"
        element={<StubPage title="Faulty Vouchers" subtitle="Report, investigate, resolve" icon={Ticket} />}
      />
      <Route
        path="/vouchers/generate"
        element={<StubPage title="Generate" subtitle="Use the Generate button from the voucher list" icon={Ticket} />}
      />
      <Route path="/agents/*" element={<StubPage title="Agents" subtitle="Agent performance and allocation" icon={Handshake} />} />
      <Route path="/installations/*" element={<StubPage title="Installations" subtitle="Installation request workflow" icon={Wrench} />} />
      <Route path="/network/*" element={<StubPage title="Network" subtitle="Routers, connections, and configurations" icon={RouterIcon} />} />
      <Route path="/finance/*" element={<StubPage title="Finance" subtitle="Payments, revenue, and commissions" icon={Wallet} />} />
      <Route path="/messaging/*" element={<StubPage title="Messaging" subtitle="Templates and automated notifications" icon={MessageSquare} />} />
      <Route path="/reports/*" element={<StubPage title="Reports" subtitle="Sales, vouchers, customers, and more" icon={BarChart3} />} />
      <Route path="/activity/*" element={<StubPage title="Activity" subtitle="Audit trail and security logs" icon={ScrollText} />} />
      <Route path="/settings/*" element={<StubPage title="Settings" subtitle="Business, network, and security settings" icon={SettingsIcon} />} />

      <Route path="*" element={<StubPage title="Not found" subtitle="That page doesn't exist" />} />
    </Routes>
  );
}
