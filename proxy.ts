import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  canAccessPath,
  DEV_ROLE_COOKIE,
  isAppRole,
  isLocalRoleSwitcherEnabled,
  type AppRole
} from "@/lib/rbac";

const protectedPrefixes = [
  "/dashboard",
  "/akun",
  "/admin",
  "/wholesale",
  "/partner",
  "/finance",
  "/warehouse"
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  let role: AppRole;
  let verifiedPartner = false;

  if (isLocalRoleSwitcherEnabled(request.nextUrl.hostname)) {
    const roleCookie = request.cookies.get(DEV_ROLE_COOKIE)?.value;
    role = isAppRole(roleCookie) ? roleCookie : "super_admin";
    verifiedPartner = role === "partner_educator";
  } else {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      return redirectWithCookies(
        response,
        new URL("/akses-ditolak?reason=supabase-not-configured", request.url)
      );
    }

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Parameters<SetAllCookies>[0]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        }
      }
    });

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      const login = new URL("/masuk", request.url);
      login.searchParams.set("next", pathname + request.nextUrl.search);
      return redirectWithCookies(response, login);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError || !profile || !isAppRole(profile.role) || profile.role === "guest") {
      return redirectWithCookies(
        response,
        new URL("/akses-ditolak?reason=profile-unavailable", request.url)
      );
    }
    role = profile.role;

    if (role === "partner_educator" && pathname.startsWith("/partner")) {
      const { data: partnership, error } = await supabase
        .from("partnerships")
        .select("id")
        .eq("user_id", user.id)
        .eq("status", "verified")
        .maybeSingle();
      verifiedPartner = !error && Boolean(partnership);
    }
  }

  if (!canAccessPath(role, pathname)) {
    return redirectWithCookies(response, new URL("/akses-ditolak?reason=role", request.url));
  }
  if (pathname.startsWith("/partner") && role === "partner_educator" && !verifiedPartner) {
    return redirectWithCookies(
      response,
      new URL("/akses-ditolak?reason=partnership-not-verified", request.url)
    );
  }
  return response;
}

function redirectWithCookies(response: NextResponse, destination: URL) {
  const redirectResponse = NextResponse.redirect(destination);
  response.cookies.getAll().forEach(({ name, value, ...options }) => {
    redirectResponse.cookies.set(name, value, options);
  });
  return redirectResponse;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/akun",
    "/akun/:path*",
    "/admin",
    "/admin/:path*",
    "/wholesale",
    "/wholesale/:path*",
    "/partner",
    "/partner/:path*",
    "/finance",
    "/finance/:path*",
    "/warehouse",
    "/warehouse/:path*"
  ]
};
