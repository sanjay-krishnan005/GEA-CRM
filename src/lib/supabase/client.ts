/**
 * Phase 1 Placeholder Interface for Supabase Client & Repository Contracts.
 * Actual Supabase Auth, PostgreSQL RLS, and Storage integration will be implemented in Phase 2.
 */

export interface SupabaseEnvironmentConfig {
  url: string;
  anonKey: string;
}

export interface RepositoryResult<T> {
  data: T | null;
  error: string | null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
