// Matches the real `agents` table. Notably it carries lat/lng/apartment —
// agents in this system double as physical hotspot/router locations, not
// just sales reps, which is why pppoe_customers.router_agent_id points here.

export interface Agent {
  id: string;
  fullName: string;
  phone: string;
  whatsappNumber: string | null;
  email: string | null;
  location: string | null;
  region: string | null;
  apartment: string | null;
  lat: number | null;
  lng: number | null;
  role: string | null;
  contactName: string | null;
  contactPhone: string | null;
  dateJoined: string | null;
  status: string; // default 'active' — no fixed enum observed in schema
  notes: string | null;
  createdAt: string;
}
