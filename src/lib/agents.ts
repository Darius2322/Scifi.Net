import { supabase } from '@/lib/supabase';
import type { Agent } from '@/types/agent';

function mapRow(row: any): Agent {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    location: row.location,
    region: row.region,
    apartment: row.apartment,
    lat: row.lat,
    lng: row.lng,
    role: row.role,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    dateJoined: row.date_joined,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export interface AgentFilters {
  search?: string;
  status?: string | 'all';
  page?: number;
  pageSize?: number;
}

export interface AgentPage {
  agents: Agent[];
  total: number;
}

export async function fetchAgents(filters: AgentFilters = {}): Promise<AgentPage> {
  const { search = '', status = 'all', page = 1, pageSize = 25 } = filters;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('agents')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (status !== 'all') query = query.eq('status', status);
  if (search) query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%,location.ilike.%${search}%`);

  const { data, error, count } = await query;
  if (error) throw error;
  return { agents: (data ?? []).map(mapRow), total: count ?? 0 };
}

/** Active agents for assignment pickers (voucher assignment, PPPoE router selection). */
export async function fetchActiveAgents(): Promise<Agent[]> {
  const { data, error } = await supabase.from('agents').select('*').eq('status', 'active').order('full_name');
  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function fetchAgentById(id: string): Promise<Agent> {
  const { data, error } = await supabase.from('agents').select('*').eq('id', id).single();
  if (error) throw error;
  return mapRow(data);
}

export interface CreateAgentInput {
  fullName: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  location?: string;
  region?: string;
  apartment?: string;
  contactName?: string;
  contactPhone?: string;
  notes?: string;
}

export async function createAgent(input: CreateAgentInput): Promise<{ id: string }> {
  const { data, error } = await supabase
    .from('agents')
    .insert({
      full_name: input.fullName,
      phone: input.phone,
      whatsapp_number: input.whatsappNumber ?? null,
      email: input.email ?? null,
      location: input.location ?? null,
      region: input.region ?? null,
      apartment: input.apartment ?? null,
      contact_name: input.contactName ?? null,
      contact_phone: input.contactPhone ?? null,
      notes: input.notes ?? null,
      status: 'active',
    })
    .select('id')
    .single();
  if (error) throw error;
  return { id: data.id };
}

export async function updateAgentStatus(agentId: string, status: string): Promise<void> {
  const { error } = await supabase.from('agents').update({ status }).eq('id', agentId);
  if (error) throw error;
}
