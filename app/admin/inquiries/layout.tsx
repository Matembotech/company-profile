import Link from "next/link";

import { logoutAction } from "@/app/admin/actions";
import AdminInstallExperience from "@/components/admin/AdminInstallExperience";
import PushNotificationSettings from "@/components/admin/PushNotificationSettings";
import { requireAdmin } from "@/lib/admin/session";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#F8F7F4] pb-[env(safe-area-inset-bottom)]">
      <header className="border-b border-[#e7e5e4] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-2.5 text-[#0f172a]"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-md bg-[#0057FF] text-base font-bold text-white"
            >
              M
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight">
                MatemboTech
              </span>
              <span className="text-xs font-medium text-[#64748b]">
                Admin dashboard
              </span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <AdminInstallExperience />
            <span
              className="max-w-[220px] truncate text-sm text-[#475569]"
              title={session.email}
            >
              {session.email}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="min-h-11 rounded-md border border-[#d6d3d1] bg-white px-3 py-1.5 text-sm font-medium text-[#0f172a] transition-colors hover:border-[#0057FF] hover:text-[#0057FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF]"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 lg:px-8">
        <div className="mb-6">
          <PushNotificationSettings />
        </div>
        {children}
      </main>
    </div>
  );
}
