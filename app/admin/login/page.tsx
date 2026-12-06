import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getAdminSession } from "@/lib/admin/session";
import { getSafeAdminNext } from "@/lib/admin/url";
import { getAdminAuthEnv, getAdminServiceEnv } from "@/lib/env";

import LoginForm from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign in | MatemboTech",
  description: "Secure administrator access for the MatemboTech dashboard.",
  robots: { index: false, follow: false },
};

type LoginPageProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
};

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = getSafeAdminNext(params.next);

  const session = await getAdminSession();

  if (session) {
    redirect(nextPath);
  }

  const configured =
    getAdminAuthEnv() !== null && getAdminServiceEnv() !== null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4]">
      <header className="px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 text-[#0f172a]"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-md bg-[#0057FF] text-base font-bold text-white"
          >
            M
          </span>
          <span className="text-base font-bold tracking-tight">
            MatemboTech
          </span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-xl border border-[#e7e5e4] bg-white p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_40px_-24px_rgba(15,23,42,0.18)] sm:p-9">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0057FF]">
            Admin
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
            Sign in to the dashboard
          </h1>
          <p className="mt-2 mb-7 text-sm leading-6 text-[#475569]">
            Use the administrator account created in Supabase. Public
            registration is not available.
          </p>

          {!configured ? (
            <p
              role="status"
              className="mb-6 rounded-md border border-[#fde68a] bg-[#fffbeb] px-3.5 py-2.5 text-sm text-[#92400e]"
            >
              Admin access is not configured on this deployment. Add the
              Supabase URL, an anon/publishable key, the service role key, and
              `ADMIN_EMAILS` to the server environment.
            </p>
          ) : null}

          <LoginForm nextPath={nextPath} configured={configured} />

          <p className="mt-6 border-t border-[#e7e5e4] pt-5 text-center text-xs text-[#64748b]">
            <Link href="/" className="inline-flex min-h-11 items-center hover:text-[#0057FF]">
              ← Back to matembotech.com
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
