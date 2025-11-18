import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Only throw error at runtime, not during build
if (typeof window !== 'undefined' && (!supabaseUrl || !supabaseAnonKey)) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
}

// Create a dummy client for build time if env vars are missing
const buildTimeClient = {
  from: () => ({
    select: () => Promise.resolve({ data: [], error: null }),
    insert: () => Promise.resolve({ data: null, error: null }),
    update: () => Promise.resolve({ data: null, error: null }),
    delete: () => Promise.resolve({ error: null }),
    eq: function() { return this; },
    single: () => Promise.resolve({ data: null, error: new Error('No Supabase configuration') }),
    order: function() { return this; },
  }),
} as any;

// Client for public/client-side operations
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : buildTimeClient;

// Admin client for server-side operations (bypasses RLS)
// Use this in API routes for administrative operations
export const supabaseAdmin = (supabaseUrl && (supabaseServiceKey || supabaseAnonKey))
  ? createClient(
      supabaseUrl,
      supabaseServiceKey || supabaseAnonKey,
      supabaseServiceKey ? {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      } : undefined
    )
  : buildTimeClient;
