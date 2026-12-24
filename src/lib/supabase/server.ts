import dns from "node:dns";
import net from "node:net";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { UserRole } from "@/types/crm";

try {
  dns.setDefaultResultOrder("ipv4first");
  net.setDefaultAutoSelectFamilyAttemptTimeout?.(300);
} catch {
  // Ignore on runtimes without socket tuning
}

export function isServerSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anonKey &&
      !url.includes("your-project-ref") &&
      !anonKey.includes("your-supabase-anon-key")
  );
}

export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  if (!isServerSupabaseConfigured()) return null;

  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Cookie writes from pure Server Components are safely refreshed in src/proxy.ts
          }
        },
      },
    }
  );
}

export function createSupabaseAdminClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (
    !url ||
    !serviceKey ||
    url.includes("your-project-ref") ||
    serviceKey.includes("your-supabase-service-role-key")
  ) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export interface AuthenticatedContext {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  partnerId: string | null;
  universityId: string | null;
  organizationName: string | null;
  avatarInitials: string;
}

export async function getServerAuthContext(): Promise<AuthenticatedContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  let userId: string | null = null;
  try {
    const { data: claimsData } = await supabase.auth.getClaims();
    if (typeof claimsData?.claims?.sub === "string") {
      userId = claimsData.claims.sub;
    } else {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (!authError && user) {
        userId = user.id;
      }
    }
  } catch {
    return null;
  }

  if (!userId) return null;

  const reader = createSupabaseAdminClient() ?? supabase;
  const { data: profile } = await reader
    .from("profiles")
    .select(
      "id, email, full_name, role, partner_id, university_id, organization_name, avatar_initials, is_active"
    )
    .eq("id", userId)
    .single();

  if (!profile || profile.is_active === false) return null;

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role as UserRole,
    partnerId: profile.partner_id ?? null,
    universityId: profile.university_id ?? null,
    organizationName: profile.organization_name ?? null,
    avatarInitials: profile.avatar_initials ?? "GE",
  };
}
