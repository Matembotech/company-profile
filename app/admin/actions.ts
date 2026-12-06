"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordLoginFailure,
} from "@/lib/admin/rate-limit";
import { getSafeAdminNext } from "@/lib/admin/url";
import {
  getAdminAuthEnv,
  getAdminServiceEnv,
  isAllowedAdminEmail,
} from "@/lib/env";
import { createAdminAuthClient } from "@/lib/supabase/server";

export type LoginState = { error: string } | null;

const INVALID_CREDENTIALS = "Invalid email or password.";
const NOT_CONFIGURED =
  "Admin access is not configured. Contact the site administrator.";

/**
 * Build a limiter key from the client address and the submitted email.
 * Falls back to a shared key when the proxy does not provide an address.
 */
async function getLoginRateLimitKey(email: string): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for");
  const address =
    forwarded?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip")?.trim() ||
    "unknown";

  return `${address}:${email.toLowerCase()}`;
}

function rateLimitMessage(retryAfterSeconds: number): string {
  const minutes = Math.ceil(retryAfterSeconds / 60);

  if (retryAfterSeconds < 60) {
    return "Too many sign-in attempts. Try again in less than a minute.";
  }

  return `Too many sign-in attempts. Try again in ${minutes} minute${
    minutes === 1 ? "" : "s"
  }.`;
}

/**
 * Sign in with Supabase Auth, then re-check the email allowlist against the
 * verified user returned by Supabase before redirecting to the dashboard.
 */
export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = getSafeAdminNext(String(formData.get("next") ?? ""));

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  if (!getAdminAuthEnv() || !getAdminServiceEnv()) {
    console.error(
      "[Admin] Login blocked because the dashboard environment is not configured.",
    );
    return { error: NOT_CONFIGURED };
  }

  const rateLimitKey = await getLoginRateLimitKey(email);
  const limit = checkLoginRateLimit(rateLimitKey);

  if (!limit.allowed) {
    return { error: rateLimitMessage(limit.retryAfterSeconds) };
  }

  if (!isAllowedAdminEmail(email)) {
    recordLoginFailure(rateLimitKey);
    return { error: INVALID_CREDENTIALS };
  }

  let supabase: Awaited<ReturnType<typeof createAdminAuthClient>>;

  try {
    supabase = await createAdminAuthClient();
  } catch (error) {
    console.error(
      "[Admin] Unable to create the auth client:",
      error instanceof Error ? error.message : "Unknown error",
    );
    return { error: NOT_CONFIGURED };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.toLowerCase(),
    password,
  });

  if (error) {
    recordLoginFailure(rateLimitKey);
    return { error: INVALID_CREDENTIALS };
  }

  const { data } = await supabase.auth.getUser();

  if (!data.user?.email || !isAllowedAdminEmail(data.user.email)) {
    await supabase.auth.signOut();
    recordLoginFailure(rateLimitKey);
    return { error: INVALID_CREDENTIALS };
  }

  clearLoginRateLimit(rateLimitKey);
  revalidatePath("/admin", "layout");
  redirect(next);
}

/**
 * Clear the Supabase session cookies and return to the login screen.
 */
export async function logoutAction() {
  if (getAdminAuthEnv()) {
    try {
      const supabase = await createAdminAuthClient();
      await supabase.auth.signOut();
    } catch (error) {
      console.error(
        "[Admin] Logout failed:",
        error instanceof Error ? error.message : "Unknown error",
      );
    }
  }

  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}
