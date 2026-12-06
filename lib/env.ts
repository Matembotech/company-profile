/**
 * Server-side environment access for the contact API and the admin dashboard.
 *
 * Do not import this module from a client component. The values returned here
 * include the Supabase service role key.
 */

export type ContactServiceEnv = {
  supabaseUrl: string;
  supabaseServiceKey: string;
};

const CONTACT_ENV_KEYS = {
  supabaseUrl: "NEXT_PUBLIC_SUPABASE_URL",
  supabaseServiceKey: "SUPABASE_SERVICE_ROLE_KEY",
} as const;

/**
 * Read a single environment variable.
 *
 * Bracket access is intentional: it avoids Next.js inlining
 * NEXT_PUBLIC_* values at build time, so the value is read at request time.
 */
function readEnv(name: string): string | null {
  const value = process.env[name];

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * A safe description of one configuration problem.
 *
 * `message` contains only the variable name and the reason. It never contains
 * the value of the variable.
 */
export type ContactEnvProblem = {
  variable: string;
  message: string;
};

export type ContactEnvResult =
  | { ok: true; env: ContactServiceEnv }
  | { ok: false; problems: ContactEnvProblem[] };

function missingProblem(variable: string): ContactEnvProblem {
  return {
    variable,
    message: `${variable} is missing.`,
  };
}

/**
 * Validate the contact-service configuration and return either the resolved
 * values or a list of safe problems.
 *
 * This function does not log. The caller decides when and how to report the
 * problems, which keeps diagnostics to one message per request.
 */
export function getContactEnvResult(): ContactEnvResult {
  if (typeof window !== "undefined") {
    throw new Error("Contact environment can only be read on the server");
  }

  const supabaseUrl = readEnv(CONTACT_ENV_KEYS.supabaseUrl);
  const supabaseServiceKey = readEnv(CONTACT_ENV_KEYS.supabaseServiceKey);

  const problems: ContactEnvProblem[] = [];

  if (!supabaseUrl) {
    problems.push(missingProblem(CONTACT_ENV_KEYS.supabaseUrl));
  } else if (!isHttpUrl(supabaseUrl)) {
    problems.push({
      variable: CONTACT_ENV_KEYS.supabaseUrl,
      message: `${CONTACT_ENV_KEYS.supabaseUrl} is not a valid HTTP or HTTPS URL.`,
    });
  }

  if (!supabaseServiceKey) {
    problems.push(missingProblem(CONTACT_ENV_KEYS.supabaseServiceKey));
  }

  if (problems.length > 0 || !supabaseUrl || !supabaseServiceKey) {
    return { ok: false, problems };
  }

  return {
    ok: true,
    env: {
      supabaseUrl,
      supabaseServiceKey,
    },
  };
}

/**
 * Backward-compatible accessor used by callers that only need the values.
 *
 * Returns null when any required variable is missing or invalid. Use
 * getContactEnvResult() when you need to report which variables are wrong.
 */
export function getContactServiceEnv(): ContactServiceEnv | null {
  const result = getContactEnvResult();
  return result.ok ? result.env : null;
}

// ── Admin dashboard ────────────────────────────────────────────────────────

/**
 * Configuration needed to create an authenticated Supabase SSR client.
 *
 * The anon/publishable key is safe to send to Supabase Auth from the server:
 * it only identifies the project. It is never used to read the
 * `contact_submissions` table directly, because RLS has no public policies.
 */
export type AdminAuthEnv = {
  supabaseUrl: string;
  supabaseAnonKey: string;
};

/**
 * Configuration needed for server-only dashboard queries. Includes the
 * service role key, which bypasses RLS and must never reach the browser.
 */
export type AdminServiceEnv = AdminAuthEnv & {
  supabaseServiceKey: string;
};

const ADMIN_ENV_KEYS = {
  supabaseUrl: "NEXT_PUBLIC_SUPABASE_URL",
  supabaseAnonKey: "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  supabasePublishableKey: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  supabaseServiceKey: "SUPABASE_SERVICE_ROLE_KEY",
  adminEmails: "ADMIN_EMAILS",
} as const;

/**
 * Parse the comma-separated administrator allowlist.
 *
 * Emails are normalized to lowercase because email addresses are
 * case-insensitive for the purpose of this comparison.
 */
export function getAdminEmails(): string[] {
  if (typeof window !== "undefined") {
    throw new Error("Admin environment can only be read on the server");
  }

  const raw = readEnv(ADMIN_ENV_KEYS.adminEmails);

  if (!raw) {
    return [];
  }

  return Array.from(
    new Set(
      raw
        .split(/[,;\s]+/)
        .map((email) => email.trim().toLowerCase())
        .filter((email) => email.length > 0),
    ),
  );
}

/**
 * Return true only when the email is present in ADMIN_EMAILS.
 *
 * Fails closed: a missing or empty allowlist authorizes nobody.
 */
export function isAllowedAdminEmail(
  email: string | null | undefined,
): boolean {
  if (typeof window !== "undefined") {
    throw new Error("Admin environment can only be read on the server");
  }

  const normalized = email?.trim().toLowerCase();

  if (!normalized) {
    return false;
  }

  return getAdminEmails().includes(normalized);
}

/**
 * Return the URL and anon/publishable key, or null when either is missing or
 * the URL is not HTTP(S).
 *
 * Supports both the current `NEXT_PUBLIC_SUPABASE_ANON_KEY` name and the
 * newer `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` name.
 */
export function getAdminAuthEnv(): AdminAuthEnv | null {
  if (typeof window !== "undefined") {
    throw new Error("Admin environment can only be read on the server");
  }

  const supabaseUrl = readEnv(ADMIN_ENV_KEYS.supabaseUrl);
  const supabaseAnonKey =
    readEnv(ADMIN_ENV_KEYS.supabaseAnonKey) ??
    readEnv(ADMIN_ENV_KEYS.supabasePublishableKey);

  if (!supabaseUrl || !supabaseAnonKey || !isHttpUrl(supabaseUrl)) {
    return null;
  }

  return { supabaseUrl, supabaseAnonKey };
}

/**
 * Return the config required for service-role dashboard queries, or null when
 * any part is missing. Callers must already have verified the admin session.
 */
export function getAdminServiceEnv(): AdminServiceEnv | null {
  if (typeof window !== "undefined") {
    throw new Error("Admin environment can only be read on the server");
  }

  const auth = getAdminAuthEnv();
  const supabaseServiceKey = readEnv(ADMIN_ENV_KEYS.supabaseServiceKey);

  if (!auth || !supabaseServiceKey) {
    return null;
  }

  return { ...auth, supabaseServiceKey };
}

export type WebPushEnv = {
  publicKey: string;
  privateKey: string;
  subject: string;
};

const WEB_PUSH_ENV_KEYS = {
  publicKey: "VAPID_PUBLIC_KEY",
  privateKey: "VAPID_PRIVATE_KEY",
  subject: "VAPID_SUBJECT",
} as const;

export function getWebPushEnv(): WebPushEnv | null {
  if (typeof window !== "undefined") {
    throw new Error("Web Push environment can only be read on the server");
  }

  const publicKey = readEnv(WEB_PUSH_ENV_KEYS.publicKey);
  const privateKey = readEnv(WEB_PUSH_ENV_KEYS.privateKey);
  const subject = readEnv(WEB_PUSH_ENV_KEYS.subject);

  if (
    !publicKey ||
    !privateKey ||
    !subject ||
    !/^[A-Za-z0-9_-]{87}$/.test(publicKey) ||
    !/^[A-Za-z0-9_-]{43}$/.test(privateKey)
  ) {
    return null;
  }

  const validSubject = subject.startsWith("mailto:")
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subject.slice("mailto:".length))
    : (() => {
        try {
          return new URL(subject).protocol === "https:";
        } catch {
          return false;
        }
      })();

  return validSubject ? { publicKey, privateKey, subject } : null;
}
