import { getCurrentUserAndProfile, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/rbac";

export async function getAuthorizedActionContext(roles?: readonly AppRole[]) {
  if (!isSupabaseServerConfigured()) {
    return { configured: false as const, user: null, profile: null };
  }

  const context = await getCurrentUserAndProfile();
  if (!context.user || !context.profile) {
    return { configured: true as const, user: null, profile: null };
  }
  if (roles && !roles.includes(context.profile.role)) {
    return { configured: true as const, user: context.user, profile: null };
  }
  return { configured: true as const, ...context };
}

export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function isSafeLocalRedirect(path: string | null): path is string {
  return Boolean(path && path.startsWith("/") && !path.startsWith("//") && !path.includes("\\"));
}
