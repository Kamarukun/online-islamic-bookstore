import { NextRequest, NextResponse } from "next/server";
import { isSafeLocalRedirect } from "@/lib/actions/server-guards";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const requestedPath = request.nextUrl.searchParams.get("next");
  const destination = requestedPath && isSafeLocalRedirect(requestedPath)
    ? requestedPath
    : "/account";

  if (!code || !isSupabaseServerConfigured()) {
    return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL("/login?error=auth-callback", request.url));
  }

  return NextResponse.redirect(new URL(destination, request.url));
}
