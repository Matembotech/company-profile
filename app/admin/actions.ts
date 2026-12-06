"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  getSafeAuthErrorDetails,
  isAdminAuthDiagnosticsEnabled,
  logAdminAuthDiagnostic,
} from "@/lib/admin/auth-diagnostics";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordLoginFailure,
} from "@/lib/admin/rate-limit";
import { getSafeAdminNext } from "@/lib/admin/url";
import {
  getAdminEmails,
  getAdminAuthEnv,
  getAdminServiceEnv,
  isAllowedAdminEmail,
} from "@/lib/env";
import { createAdminAuthClient } from "@/lib/supabase/server";

export type LoginState = { error: string } | null;

const INVALID_CREDENTIALS = "Invalid email or password.";
const NOT_CONFIGURED =
  "Admin access is not configured. Contact the site administrator.";

function hasEnvironmentValue(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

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
  const diagnosticsEnabled = isAdminAuthDiagnosticsEnabled();
  const attemptId = diagnosticsEnabled ? randomUUID() : undefined;
  const diagnostic = (
    stage: Parameters<typeof logAdminAuthDiagnostic>[0],
    details: Omit<
      Parameters<typeof logAdminAuthDiagnostic>[1],
      "attemptId"
    > = {},
  ) => {
    logAdminAuthDiagnostic(stage, {
      ...details,
      ...(attemptId ? { attemptId } : {}),
    });
  };

  diagnostic("login", { outcome: "started" });

  if (!email || !password) {
    diagnostic("input", {
      outcome: "rejected",
      emailProvided: Boolean(email),
      passwordProvided: Boolean(password),
    });
    return { error: "Enter your email and password." };
  }

  const adminAuthEnv = getAdminAuthEnv();
  const adminServiceEnv = adminAuthEnv ? getAdminServiceEnv() : null;
  const adminAllowlistConfigured = diagnosticsEnabled
    ? getAdminEmails().length > 0
    : undefined;

  diagnostic("configuration", {
    outcome: adminAuthEnv && adminServiceEnv ? "passed" : "failed",
    authConfigValid: Boolean(adminAuthEnv),
    serviceConfigValid: Boolean(adminServiceEnv),
    supabaseUrlPresent: hasEnvironmentValue("NEXT_PUBLIC_SUPABASE_URL"),
    publicKeyPresent: Boolean(
      hasEnvironmentValue("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
        hasEnvironmentValue("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    ),
    serviceRolePresent: hasEnvironmentValue("SUPABASE_SERVICE_ROLE_KEY"),
    adminAllowlistConfigured,
  });

  if (!adminAuthEnv || !adminServiceEnv) {
    console.error(
      "[Admin] Login blocked because the dashboard environment is not configured.",
    );
    return { error: NOT_CONFIGURED };
  }

  let rateLimitKey: string;

  try {
    rateLimitKey = await getLoginRateLimitKey(email);
  } catch (error) {
    diagnostic("request_context", {
      outcome: "threw",
      ...getSafeAuthErrorDetails(error),
    });
    throw error;
  }

  const limit = checkLoginRateLimit(rateLimitKey);
  diagnostic("rate_limit", {
    outcome: limit.allowed ? "passed" : "rate_limited",
    retryAfterSeconds: limit.allowed ? undefined : limit.retryAfterSeconds,
  });

  if (!limit.allowed) {
    return { error: rateLimitMessage(limit.retryAfterSeconds) };
  }

  const emailIsAllowlisted = isAllowedAdminEmail(email);
  diagnostic("allowlist", {
    outcome: emailIsAllowlisted ? "allowed" : "denied",
    allowlisted: emailIsAllowlisted,
  });

  if (!emailIsAllowlisted) {
    recordLoginFailure(rateLimitKey);
    return { error: INVALID_CREDENTIALS };
  }

  let supabase: Awaited<ReturnType<typeof createAdminAuthClient>>;

  try {
    supabase = await createAdminAuthClient(
      diagnosticsEnabled
        ? {
            onCookieWrite(event) {
              diagnostic("cookie_write", {
                outcome: event.outcome,
                cookieCount: event.cookieCount,
                writtenCookieCount: event.writtenCookieCount,
                ...getSafeAuthErrorDetails(event.error),
              });
            },
          }
        : undefined,
    );
    diagnostic("auth_client", { outcome: "passed" });
  } catch (error) {
    diagnostic("auth_client", {
      outcome: "failed",
      ...getSafeAuthErrorDetails(error),
    });
    console.error("[Admin] Unable to create the auth client.");
    return { error: NOT_CONFIGURED };
  }

  let signInResult: Awaited<
    ReturnType<typeof supabase.auth.signInWithPassword>
  >;

  try {
    signInResult = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password,
    });
  } catch (error) {
    diagnostic("sign_in", {
      outcome: "threw",
      ...getSafeAuthErrorDetails(error),
    });
    throw error;
  }

  if (signInResult.error) {
    diagnostic("sign_in", {
      outcome: "returned_error",
      ...getSafeAuthErrorDetails(signInResult.error),
    });
    recordLoginFailure(rateLimitKey);
    return { error: INVALID_CREDENTIALS };
  }

  diagnostic("sign_in", {
    outcome: "passed",
    sessionCreated: Boolean(signInResult.data.session),
  });

  let sessionResult: Awaited<ReturnType<typeof supabase.auth.getUser>>;

  try {
    sessionResult = await supabase.auth.getUser();
  } catch (error) {
    diagnostic("session_verification", {
      outcome: "threw",
      ...getSafeAuthErrorDetails(error),
    });
    throw error;
  }

  const verifiedEmail = sessionResult.data.user?.email;
  const verifiedEmailIsAllowlisted = Boolean(
    verifiedEmail && isAllowedAdminEmail(verifiedEmail),
  );
  const sessionAccepted = Boolean(verifiedEmail && verifiedEmailIsAllowlisted);

  diagnostic("session_verification", {
    outcome: sessionAccepted
      ? "passed"
      : sessionResult.error
        ? "failed"
        : "denied",
    userEmailPresent: Boolean(verifiedEmail),
    allowlisted: verifiedEmailIsAllowlisted,
    authErrorReturned: Boolean(sessionResult.error),
    ...getSafeAuthErrorDetails(sessionResult.error),
  });

  if (!sessionAccepted) {
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      diagnostic("sign_out", {
        outcome: signOutError ? "returned_error" : "passed",
        ...getSafeAuthErrorDetails(signOutError),
      });
    } catch (error) {
      diagnostic("sign_out", {
        outcome: "threw",
        ...getSafeAuthErrorDetails(error),
      });
      throw error;
    }

    recordLoginFailure(rateLimitKey);
    return { error: INVALID_CREDENTIALS };
  }

  try {
    clearLoginRateLimit(rateLimitKey);
    diagnostic("rate_limit_clear", { outcome: "passed" });
  } catch (error) {
    diagnostic("rate_limit_clear", {
      outcome: "threw",
      ...getSafeAuthErrorDetails(error),
    });
    throw error;
  }

  try {
    revalidatePath("/admin", "layout");
    diagnostic("revalidation", { outcome: "passed" });
  } catch (error) {
    diagnostic("revalidation", {
      outcome: "threw",
      ...getSafeAuthErrorDetails(error),
    });
    throw error;
  }

  diagnostic("redirect", { outcome: "redirecting" });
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
