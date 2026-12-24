import dns from "node:dns";
import net from "node:net";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { ROLE_METADATA } from "@/config/roles";
import type { UserRole } from "@/types/crm";

try {
  dns.setDefaultResultOrder("ipv4first");
  net.setDefaultAutoSelectFamilyAttemptTimeout?.(300);
} catch {
  // Ignore on runtimes without socket tuning
}

function isProxySupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      anonKey &&
      !url.includes("your-project-ref") &&
      !anonKey.includes("your-supabase-anon-key")
  );
}

const PROTECTED_PREFIX_ROLE: Array<{ prefix: string; role: UserRole }> = [
  { prefix: "/admin", role: "master_admin" },
  { prefix: "/operation", role: "operation" },
  { prefix: "/vendor", role: "vendor" },
  { prefix: "/university", role: "university" },
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip public & webhook routes or local Preview Mode before Supabase credentials are added
  if (!isProxySupabaseConfigured()) {
    return NextResponse.next();
  }

  const matchedProtected = PROTECTED_PREFIX_ROLE.find((item) =>
    pathname.startsWith(item.prefix)
  );
  const isLoginRoute = pathname === "/login";

  const hasAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));

  // Fast exit when there is no Supabase session cookie at all (avoids 10s network roundtrips on /login)
  if (!hasAuthCookie) {
    if (matchedProtected) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Only perform SSR session check for protected pages or /login auto-redirect
  if (!matchedProtected && !isLoginRoute) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  let userId: string | null = null;
  try {
    const { data: claimsData } = await supabase.auth.getClaims();
    if (typeof claimsData?.claims?.sub === "string") {
      userId = claimsData.claims.sub;
    } else {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    }
  } catch {
    userId = null;
  }

  if (matchedProtected) {
    if (!userId) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", userId)
      .single();

    const userRole = profile?.role as UserRole | undefined;
    if (!profile || profile.is_active === false || !userRole) {
      return NextResponse.redirect(new URL("/login?error=inactive", request.url));
    }

    if (userRole !== matchedProtected.role) {
      return NextResponse.redirect(
        new URL(ROLE_METADATA[userRole].dashboardPath, request.url)
      );
    }
  }

  if (isLoginRoute && userId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", userId)
      .single();

    const userRole = profile?.role as UserRole | undefined;
    if (profile?.is_active !== false && userRole) {
      return NextResponse.redirect(
        new URL(ROLE_METADATA[userRole].dashboardPath, request.url)
      );
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/.*|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
