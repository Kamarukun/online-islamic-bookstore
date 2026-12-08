import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { APP_ROLES, DEV_ROLE_COOKIE, isLocalRoleSwitcherEnabled } from "@/lib/rbac";

const roleRequestSchema = z.object({ role: z.enum(APP_ROLES) });

export async function POST(request: NextRequest) {
  if (!isLocalRoleSwitcherEnabled(request.nextUrl.hostname)) {
    return NextResponse.json({ error: "Role switcher hanya tersedia di development lokal." }, { status: 404 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Body harus berupa JSON yang valid." }, { status: 400 });
  }

  const parsed = roleRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Role simulasi tidak valid.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const response = NextResponse.json({
    role: parsed.data.role,
    label: parsed.data.role.replaceAll("_", " ")
  });
  response.cookies.set(DEV_ROLE_COOKIE, parsed.data.role, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8
  });
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!isLocalRoleSwitcherEnabled(request.nextUrl.hostname)) {
    return NextResponse.json({ error: "Role switcher hanya tersedia di development lokal." }, { status: 404 });
  }
  const response = NextResponse.json({ reset: true });
  response.cookies.set(DEV_ROLE_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
