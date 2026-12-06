import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  getSafeAuthErrorDetails,
  isAdminAuthDiagnosticsEnabled,
  logAdminAuthDiagnostic,
} from "@/lib/admin/auth-diagnostics";
import { getSafeAdminNext } from "@/lib/admin/url";
import { getAdminAuthEnv, isAllowedAdminEmail } from "@/lib/env";

const LOGIN_PATH = "/admin/login";

const SECURE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function hasEnvironmentValue(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(({ name }) => /^sb-.+-auth-token(?:\.\d+)?$/.test(name));
}

function copyCookies(from: NextResponse, to: NextResponse) {
  for (const cookie of from.cookies.getAll()) {
    to.cookies.set(cookie);
  }
}

function noStore(response: NextResponse) {
  response.headers.set(
    "Cache-Control",
    "private, no-cache, no-store, must-revalidate",
  );
  return response;
}

function loginRedirect(
  request: NextRequest,
  response: NextResponse,
  nextPath: string,
) {
  const url = request.nextUrl.clone();
  url.pathname = LOGIN_PATH;
  url.search = "";
  url.searchParams.set("next", getSafeAdminNext(nextPath));

  const redirectResponse = NextResponse.redirect(url);
  copyCookies(response, redirectResponse);
  return noStore(redirectResponse);
}

function dashboardRedirect(request: NextRequest, response: NextResponse) {
  const nextPath = getSafeAdminNext(
    request.nextUrl.searchParams.get("next"),
  );
  const target = new URL(nextPath, request.url);

  const url = request.nextUrl.clone();
  url.pathname = target.pathname;
  url.search = target.search;

  const redirectResponse = NextResponse.redirect(url);
  copyCookies(response, redirectResponse);
  return noStore(redirectResponse);
}

/**
 * Protect every admin page and admin API route.
 *
 * The proxy refreshes Supabase auth cookies and blocks requests whose session
 * is missing or whose email is not in ADMIN_EMAILS. Page-level checks in
 * `requireAdmin()` repeat the verification before any service-role query, so
 * the proxy is an additional layer rather than the only control.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isApi = pathname.startsWith("/api/admin/");
  const isLogin =
    pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`);

  let response = NextResponse.next({ request });

  const env = getAdminAuthEnv();
  const diagnosticsEnabled = isAdminAuthDiagnosticsEnabled();
  const routeGroup = isLogin
    ? "login"
    : isApi
      ? "admin_api"
      : "admin_page";
  const authCookiePresent = diagnosticsEnabled
    ? hasSupabaseAuthCookie(request)
    : undefined;

  if (!env) {
    logAdminAuthDiagnostic("proxy_configuration", {
      outcome: "failed",
      routeGroup,
      authConfigValid: false,
      supabaseUrlPresent: hasEnvironmentValue("NEXT_PUBLIC_SUPABASE_URL"),
      publicKeyPresent: Boolean(
        hasEnvironmentValue("NEXT_PUBLIC_SUPABASE_ANON_KEY") ||
          hasEnvironmentValue("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
      ),
    });
    noStore(response);

    if (isLogin) {
      return response;
    }

    if (isApi) {
      return noStore(
        NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 },
        ),
      );
    }

    return loginRedirect(request, response, `${pathname}${search}`);
  }

  const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookieOptions: SECURE_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({ request });

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set({
            name,
            value,
            ...options,
            ...SECURE_COOKIE_OPTIONS,
          });
        }

        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  let sessionResult: Awaited<ReturnType<typeof supabase.auth.getUser>>;

  try {
    sessionResult = await supabase.auth.getUser();
  } catch (error) {
    if (!isLogin || authCookiePresent) {
      logAdminAuthDiagnostic("proxy_session", {
        outcome: "threw",
        routeGroup,
        hasAuthCookie: authCookiePresent,
        ...getSafeAuthErrorDetails(error),
      });
    }
    throw error;
  }

  const { data, error: sessionError } = sessionResult;
  const userEmail = data.user?.email;
  const allowed = Boolean(
    userEmail && isAllowedAdminEmail(userEmail),
  );

  if (!isLogin || authCookiePresent || sessionError) {
    logAdminAuthDiagnostic("proxy_session", {
      outcome: sessionError
        ? "returned_error"
        : allowed
          ? "allowed"
          : "denied",
      routeGroup,
      hasAuthCookie: authCookiePresent,
      userEmailPresent: Boolean(userEmail),
      allowlisted: Boolean(userEmail && allowed),
      authErrorReturned: Boolean(sessionError),
      ...getSafeAuthErrorDetails(sessionError),
    });
  }

  noStore(response);

  if (isLogin) {
    return allowed ? dashboardRedirect(request, response) : response;
  }

  if (!allowed) {
    if (isApi) {
      return noStore(
        NextResponse.json(
          { success: false, error: "Unauthorized" },
          { status: 401 },
        ),
      );
    }

    return loginRedirect(request, response, `${pathname}${search}`);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
