const DEFAULT_ADMIN_PATH = "/admin/inquiries";

/**
 * Sanitize a `next` value so it can only ever point inside the admin area.
 *
 * This prevents open redirects and login loops.
 */
export function getSafeAdminNext(
  value: string | string[] | null | undefined,
): string {
  const raw = Array.isArray(value) ? value[0] : value;

  if (!raw) {
    return DEFAULT_ADMIN_PATH;
  }

  if (
    !raw.startsWith("/") ||
    raw.startsWith("//") ||
    raw.includes("\\") ||
    raw.startsWith("/admin/login")
  ) {
    return DEFAULT_ADMIN_PATH;
  }

  if (!raw.startsWith("/admin/")) {
    return DEFAULT_ADMIN_PATH;
  }

  return raw;
}
