import { createClient } from '@supabase/supabase-js';
import { Site, InventoryItem } from '../types';

const rawSupabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const rawSupabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

function sanitizeSupabaseUrl(url: string | undefined): string {
  if (!url) return '';
  let cleanUrl = url.trim();
  // Remove trailing slashes
  cleanUrl = cleanUrl.replace(/\/+$/, '');
  // Remove /rest/v1 if it is appended (case-insensitive)
  cleanUrl = cleanUrl.replace(/\/rest\/v1$/i, '');
  // Remove trailing slashes again just in case
  cleanUrl = cleanUrl.replace(/\/+$/, '');
  return cleanUrl;
}

export const supabaseUrl = sanitizeSupabaseUrl(rawSupabaseUrl);
export const supabaseAnonKey = rawSupabaseAnonKey ? rawSupabaseAnonKey.trim() : '';

// Check if credentials exist and are valid URL/non-empty placeholders
const hasCredentials =
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id');

export const isSupabaseConfigured = !!hasCredentials;

export const supabase = hasCredentials
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Helper to check if online/connected
export async function testConnection(): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { data, error } = await supabase.from('sites').select('id').limit(1);
    if (error) {
      console.warn('Supabase connection error:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('Supabase test connection failed', e);
    return false;
  }
}

/**
 * Fetch all sites from Supabase
 */
export async function fetchSitesFromSupabase(): Promise<Site[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('sites')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch sites: ${error.message}`);
  }
  return data as Site[];
}

export function guessCategoryFromName(name: string): '4G' | '2G' | '3G' | 'INFRA' | 'OFC' | 'OLT' | 'MAAN' {
  const lower = name.toLowerCase();
  if (lower.includes('4g') || lower.includes('lte') || lower.includes('e-nodeb') || lower.includes('enodeb') || lower.includes('volte')) return '4G';
  if (lower.includes('2g') || lower.includes('gsm') || lower.includes('bts')) return '2G';
  if (lower.includes('3g') || lower.includes('nodeb') || lower.includes('node-b') || lower.includes('umts')) return '3G';
  if (lower.includes('fiber') || lower.includes('ofc') || lower.includes('optical') || lower.includes('odf') || lower.includes('cable') || lower.includes('patch') || lower.includes('splitter')) return 'OFC';
  if (lower.includes('olt') || lower.includes('gpon') || lower.includes('onu') || lower.includes('ont')) return 'OLT';
  if (lower.includes('maan') || lower.includes('sdh') || lower.includes('transmission') || lower.includes('router') || lower.includes('switch') || lower.includes('mngmt') || lower.includes('management') || lower.includes('l2') || lower.includes('l3')) return 'MAAN';
  return 'INFRA';
}

/**
 * Fetch all inventory from Supabase
 */
export async function fetchInventoryFromSupabase(): Promise<InventoryItem[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('inventory')
    .select('*');

  if (error) {
    throw new Error(`Failed to fetch inventory: ${error.message}`);
  }
  
  // Gracefully ensure category is set even if not present in remote schema
  const parsedData = (data || []).map((item: any) => ({
    ...item,
    category: item.category || guessCategoryFromName(item.itemName),
  }));

  return parsedData as InventoryItem[];
}

/**
 * Sync (upsert) sites to Supabase
 */
export async function saveSitesToSupabase(sites: Site[]): Promise<boolean> {
  if (!supabase) return false;
  if (sites.length === 0) return true;

  // Perform bulk upsert
  const { error } = await supabase.from('sites').upsert(
    sites.map((s) => ({
      id: s.id,
      name: s.name,
      code: s.code,
      region: s.region,
      address: s.address,
      createdAt: s.createdAt,
    })),
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Failed to upsert sites to Supabase:', error);
    throw error;
  }
  return true;
}

/**
 * Sync (upsert) inventory to Supabase
 */
export async function saveInventoryToSupabase(inventory: InventoryItem[]): Promise<boolean> {
  if (!supabase) return false;
  
  // If we have inventory, we upsert them.
  // Note: if elements were deleted locally, a simple upsert won't delete them from Supabase.
  // To handle delete, we can either sync changes element by element or wipe & bulk insert.
  // For safety and correctness, we upsert the existing items.
  if (inventory.length === 0) {
    // If local inventory is empty, we might not want to wipe Supabase unless confirmed,
    // but we can delete all items associated with existing sites.
    return true;
  }

  const { error } = await supabase.from('inventory').upsert(
    inventory.map((item) => ({
      id: item.id,
      siteId: item.siteId,
      itemName: item.itemName,
      quantity: item.quantity,
      serialNumber: item.serialNumber,
      status: item.status,
      category: item.category,
      lastUpdated: item.lastUpdated,
    })),
    { onConflict: 'id' }
  );

  if (error) {
    console.error('Failed to upsert inventory to Supabase:', error);
    throw error;
  }
  return true;
}

/**
 * Delete a site from Supabase
 */
export async function deleteSiteFromSupabase(siteId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('sites').delete().eq('id', siteId);
  if (error) {
    console.error('Failed to delete site from Supabase:', error);
    throw error;
  }
  return true;
}

/**
 * Delete an inventory item from Supabase
 */
export async function deleteInventoryFromSupabase(itemId: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('inventory').delete().eq('id', itemId);
  if (error) {
    console.error('Failed to delete inventory from Supabase:', error);
    throw error;
  }
  return true;
}

// SQL Setup Scripts to display in the UI instructions
export const SUPABASE_SQL_SETUP = `-- Copy and paste this script in your Supabase SQL Editor:

-- 1. Create the SITES table
CREATE TABLE IF NOT EXISTS public.sites (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    region TEXT NOT NULL,
    address TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. Create the INVENTORY table with Cascade Delete and Category
CREATE TABLE IF NOT EXISTS public.inventory (
    id TEXT PRIMARY KEY,
    "siteId" TEXT NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
    "itemName" TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    "serialNumber" TEXT NOT NULL,
    status TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'INFRA',
    "lastUpdated" TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

-- 4. Create Public Access Policies (Allows anyone with the Anon key to view/modify data)
CREATE POLICY "Enable all actions for anon users on sites" 
ON public.sites 
FOR ALL 
TO anon 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Enable all actions for anon users on inventory" 
ON public.inventory 
FOR ALL 
TO anon 
USING (true) 
WITH CHECK (true);
`;
