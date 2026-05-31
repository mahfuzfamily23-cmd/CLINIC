import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !String(supabaseUrl).includes('your-project') &&
    !String(supabaseAnonKey).includes('your-anon-key'),
);

export const supabase = createClient(supabaseUrl || 'https://example.supabase.co', supabaseAnonKey || 'demo-key', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export const clinicConfig = {
  name: import.meta.env.VITE_CLINIC_NAME || 'عيادة التوازن للتغذية',
  phone: import.meta.env.VITE_CLINIC_PHONE || '966500000000',
  managementWhatsapp: import.meta.env.VITE_MANAGEMENT_WHATSAPP || '966500000000',
};
