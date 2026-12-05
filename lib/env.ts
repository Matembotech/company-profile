/**
 * Server-side environment access for the contact API.
 *
 * Do not import this module from a client component. The values returned here
 * include the Supabase service role key and the Resend API key.
 */

export type ContactServiceEnv = {
  supabaseUrl: string;
  supabaseServiceKey: string;
  resendApiKey: string;
  resendFrom: string;
  resendTo: string;
};

const CONTACT_ENV_KEYS = {
  supabaseUrl: "NEXT_PUBLIC_SUPABASE_URL",
  supabaseServiceKey: "SUPABASE_SERVICE_ROLE_KEY",
  resendApiKey: "RESEND_API_KEY",
  resendFrom: "RESEND_FROM_EMAIL",
  resendTo: "RESEND_TO_EMAIL",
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
 * Return the validated contact-service configuration, or null when any
 * required variable is missing or invalid.
 *
 * This function never returns partial configuration and never logs values.
 */
export function getContactServiceEnv(): ContactServiceEnv | null {
  if (typeof window !== "undefined") {
    throw new Error("Contact environment can only be read on the server");
  }

  const supabaseUrl = readEnv(CONTACT_ENV_KEYS.supabaseUrl);
  const supabaseServiceKey = readEnv(CONTACT_ENV_KEYS.supabaseServiceKey);
  const resendApiKey = readEnv(CONTACT_ENV_KEYS.resendApiKey);
  const resendFrom = readEnv(CONTACT_ENV_KEYS.resendFrom);
  const resendTo = readEnv(CONTACT_ENV_KEYS.resendTo);

  if (
    !supabaseUrl ||
    !supabaseServiceKey ||
    !resendApiKey ||
    !resendFrom ||
    !resendTo
  ) {
    return null;
  }

  if (!isHttpUrl(supabaseUrl)) {
    return null;
  }

  return {
    supabaseUrl,
    supabaseServiceKey,
    resendApiKey,
    resendFrom,
    resendTo,
  };
}
