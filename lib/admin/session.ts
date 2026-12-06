import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { getAdminAuthEnv, isAllowedAdminEmail } from "@/lib/env";
import { createAdminAuthClient } from "@/lib/supabase/server";

import { getSafeAdminNext } from "./url";

export type AdminSession = {
  userId: string;
  email: string;
};

/**
 * Verify the current Supabase session and the admin email allowlist.
 *
 * `getUser()` verifies the access token with Supabase Auth; it does not trust
 * the unverified user object stored in cookies. React `cache()` deduplicates
 * the check between a layout and its pages within a single request.
 *
 * Returns null for every failure mode (missing config, no session, expired
 * session, or an email outside ADMIN_EMAILS).
 */
export const getAdminSession = cache(
  async (): Promise<AdminSession | null> => {
    if (!getAdminAuthEnv()) {
      return null;
    }

    try {
      const supabase = await createAdminAuthClient();
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user?.email) {
        return null;
      }

      if (!isAllowedAdminEmail(data.user.email)) {
        return null;
      }

      return {
        userId: data.user.id,
        email: data.user.email.toLowerCase(),
      };
    } catch (error) {
      console.error(
        "[Admin] Session verification failed:",
        error instanceof Error ? error.message : "Unknown error",
      );
      return null;
    }
  },
);

/**
 * Require a verified, allowlisted administrator.
 *
 * Redirects unauthenticated visitors to the login page while preserving the
 * requested admin path when known.
 */
export async function requireAdmin(
  nextPath?: string,
): Promise<AdminSession> {
  const session = await getAdminSession();

  if (!session) {
    const next = getSafeAdminNext(nextPath ?? "/admin/inquiries");
    redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  }

  return session;
}
