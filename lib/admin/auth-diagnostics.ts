import "server-only";

export type AdminAuthDiagnosticStage =
  | "login"
  | "input"
  | "configuration"
  | "request_context"
  | "rate_limit"
  | "allowlist"
  | "auth_client"
  | "sign_in"
  | "session_verification"
  | "sign_out"
  | "rate_limit_clear"
  | "revalidation"
  | "redirect"
  | "cookie_write"
  | "proxy_configuration"
  | "proxy_session";

export type AdminAuthDiagnosticDetails = {
  attemptId?: string;
  outcome?:
    | "started"
    | "passed"
    | "rejected"
    | "failed"
    | "denied"
    | "allowed"
    | "rate_limited"
    | "returned_error"
    | "threw"
    | "written"
    | "redirecting";
  authConfigValid?: boolean;
  serviceConfigValid?: boolean;
  supabaseUrlPresent?: boolean;
  publicKeyPresent?: boolean;
  serviceRolePresent?: boolean;
  adminAllowlistConfigured?: boolean;
  emailProvided?: boolean;
  passwordProvided?: boolean;
  retryAfterSeconds?: number;
  sessionCreated?: boolean;
  userEmailPresent?: boolean;
  allowlisted?: boolean;
  authErrorReturned?: boolean;
  cookieCount?: number;
  writtenCookieCount?: number;
  hasAuthCookie?: boolean;
  routeGroup?: "login" | "admin_page" | "admin_api";
  errorCode?: string;
  statusCode?: number;
  errorName?: string;
};

const STAGES = new Set<AdminAuthDiagnosticStage>([
  "login",
  "input",
  "configuration",
  "request_context",
  "rate_limit",
  "allowlist",
  "auth_client",
  "sign_in",
  "session_verification",
  "sign_out",
  "rate_limit_clear",
  "revalidation",
  "redirect",
  "cookie_write",
  "proxy_configuration",
  "proxy_session",
]);

const OUTCOMES = new Set<NonNullable<AdminAuthDiagnosticDetails["outcome"]>>([
  "started",
  "passed",
  "rejected",
  "failed",
  "denied",
  "allowed",
  "rate_limited",
  "returned_error",
  "threw",
  "written",
  "redirecting",
]);

const SAFE_IDENTIFIER = /^[A-Za-z0-9._-]{1,80}$/;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOOLEAN_FIELDS = [
  "authConfigValid",
  "serviceConfigValid",
  "supabaseUrlPresent",
  "publicKeyPresent",
  "serviceRolePresent",
  "adminAllowlistConfigured",
  "emailProvided",
  "passwordProvided",
  "sessionCreated",
  "userEmailPresent",
  "allowlisted",
  "authErrorReturned",
  "hasAuthCookie",
] as const;

export type SafeAuthErrorDetails = Pick<
  AdminAuthDiagnosticDetails,
  "errorCode" | "statusCode" | "errorName"
>;

export function isAdminAuthDiagnosticsEnabled(): boolean {
  return process.env["ADMIN_AUTH_DIAGNOSTICS"] === "1";
}

export function getSafeAuthErrorDetails(
  error: unknown,
): SafeAuthErrorDetails {
  if (typeof error !== "object" || error === null) {
    return {};
  }

  const record = error as Record<string, unknown>;
  const details: SafeAuthErrorDetails = {};
  const code = record.code ?? record.errorCode;
  const status = record.status ?? record.statusCode;
  const name = record.name ?? record.errorName;

  if (typeof code === "string" && SAFE_IDENTIFIER.test(code)) {
    details.errorCode = code;
  }

  if (
    typeof status === "number" &&
    Number.isInteger(status) &&
    status >= 100 &&
    status <= 599
  ) {
    details.statusCode = status;
  }

  if (typeof name === "string" && SAFE_IDENTIFIER.test(name)) {
    details.errorName = name;
  }

  return details;
}

export function logAdminAuthDiagnostic(
  stage: AdminAuthDiagnosticStage,
  details: AdminAuthDiagnosticDetails = {},
): void {
  if (!isAdminAuthDiagnosticsEnabled()) {
    return;
  }

  const record: Record<string, string | number | boolean> = {
    stage: STAGES.has(stage) ? stage : "login",
  };

  if (details.attemptId && UUID_PATTERN.test(details.attemptId)) {
    record.attemptId = details.attemptId;
  }

  if (details.outcome && OUTCOMES.has(details.outcome)) {
    record.outcome = details.outcome;
  }

  for (const field of BOOLEAN_FIELDS) {
    if (typeof details[field] === "boolean") {
      record[field] = details[field] as boolean;
    }
  }

  if (
    typeof details.retryAfterSeconds === "number" &&
    Number.isInteger(details.retryAfterSeconds) &&
    details.retryAfterSeconds >= 0
  ) {
    record.retryAfterSeconds = details.retryAfterSeconds;
  }

  if (
    typeof details.cookieCount === "number" &&
    Number.isInteger(details.cookieCount) &&
    details.cookieCount >= 0
  ) {
    record.cookieCount = details.cookieCount;
  }

  if (
    typeof details.writtenCookieCount === "number" &&
    Number.isInteger(details.writtenCookieCount) &&
    details.writtenCookieCount >= 0
  ) {
    record.writtenCookieCount = details.writtenCookieCount;
  }

  if (
    details.routeGroup === "login" ||
    details.routeGroup === "admin_page" ||
    details.routeGroup === "admin_api"
  ) {
    record.routeGroup = details.routeGroup;
  }

  const safeErrorDetails = getSafeAuthErrorDetails(details);
  Object.assign(record, safeErrorDetails);

  const output = `[Admin Auth Diagnostic] ${JSON.stringify(record)}`;
  const shouldWarn = [
    "rejected",
    "failed",
    "denied",
    "rate_limited",
    "returned_error",
    "threw",
  ].includes(record.outcome as string);

  try {
    if (shouldWarn) {
      console.warn(output);
    } else {
      console.info(output);
    }
  } catch {
    // Diagnostics must not change authentication behavior.
  }
}
