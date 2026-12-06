import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSafeAdminNext } from "@/lib/admin/url";
import { getAdminAuthEnv, isAllowedAdminEmail } from "@/lib/env";

const LOGIN_PATH = "/admin/login";

const SECURE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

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

  if (!env) {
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

  const { data } = await supabase.auth.getUser();
  const allowed = Boolean(
    data.user?.email && isAllowedAdminEmail(data.user.email),
  );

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
