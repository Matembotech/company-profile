import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { getAdminAuthEnv, getAdminServiceEnv } from "@/lib/env";

/**
 * Thrown when the admin dashboard is opened without the required Supabase
 * environment variables. The message names variables but never includes values.
 */
export class AdminConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminConfigError";
  }
}

const SECURE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export type AdminAuthCookieWriteEvent = {
  outcome: "written" | "failed";
  cookieCount: number;
  writtenCookieCount: number;
  error?: unknown;
};

type AdminAuthClientOptions = {
  onCookieWrite?: (event: AdminAuthCookieWriteEvent) => void;
};

/**
 * Create a Supabase client bound to the current request's auth cookies.
 *
 * - Uses the anon/publishable key, never the service role key.
 * - Forces HttpOnly, SameSite=Lax cookies with Secure enabled in production.
 * - In Server Components the cookie store is read-only; writes are ignored and
 *   the proxy is responsible for refreshing the session cookies.
 */
export async function createAdminAuthClient(
  options: AdminAuthClientOptions = {},
) {
  const env = getAdminAuthEnv();

  if (!env) {
    throw new AdminConfigError(
      "Admin authentication is not configured. NEXT_PUBLIC_SUPABASE_URL and an anon/publishable key are required.",
    );
  }

  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookieOptions: SECURE_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        let writtenCookieCount = 0;

        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set({
              name,
              value,
              ...options,
              ...SECURE_COOKIE_OPTIONS,
            });
            writtenCookieCount += 1;
          }
        } catch (error) {
          try {
            options.onCookieWrite?.({
              outcome: "failed",
              cookieCount: cookiesToSet.length,
              writtenCookieCount,
              error,
            });
          } catch {
            // Diagnostic callbacks must not change cookie handling.
          }

          // Server Components cannot mutate cookies. The proxy refreshes the
          // session and writes the updated cookies on the response instead.
          return;
        }

        try {
          options.onCookieWrite?.({
            outcome: "written",
            cookieCount: cookiesToSet.length,
            writtenCookieCount,
          });
        } catch {
          // Diagnostic callbacks must not change cookie handling.
        }
      },
    },
  });
}

/**
 * Create a service-role client for dashboard queries.
 *
 * The service role bypasses RLS, so this client must only be used after the
 * caller has verified both the Supabase session and the email allowlist.
 * The key stays on the server because this module imports "server-only".
 */
export function createAdminServiceClient() {
  const env = getAdminServiceEnv();

  if (!env) {
    throw new AdminConfigError(
      "Admin data access is not configured. NEXT_PUBLIC_SUPABASE_URL, an anon/publishable key, and SUPABASE_SERVICE_ROLE_KEY are required.",
    );
  }

  return createClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
