import Link from "next/link";

import {
  PROJECT_TYPE_OPTIONS,
  INQUIRY_STATUS_OPTIONS,
  buildInquiriesHref,
  formatInquiryDate,
  getMessagePreview,
  getProjectTypeLabel,
  getStatusClasses,
  getStatusLabel,
  INQUIRY_PAGE_SIZE,
  isInquiryStatus,
  isProjectType,
  sanitizeSearchTerm,
} from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";
import { createAdminServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type InquiryRow = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  project_type: string;
  budget: string;
  message: string;
  status: string;
  created_at: string;
  updated_at: string;
};

type InquiriesPageProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
};

function firstValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function getPageNumber(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? "1", 10);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
}

export default async function InquiriesPage({
  searchParams,
}: InquiriesPageProps) {
  await requireAdmin();

  const params = await searchParams;
  const rawQuery = firstValue(params.q)?.trim() ?? "";
  const query = sanitizeSearchTerm(rawQuery);
  const rawType = firstValue(params.type) ?? "";
  const projectType = isProjectType(rawType) ? rawType : "";
  const rawStatus = firstValue(params.status) ?? "";
  const status = isInquiryStatus(rawStatus) ? rawStatus : "";
  const page = getPageNumber(firstValue(params.page));
  const from = (page - 1) * INQUIRY_PAGE_SIZE;
  const to = from + INQUIRY_PAGE_SIZE - 1;

  const supabase = createAdminServiceClient();

  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const [totalResult, newResult, recentResult] = await Promise.all([
    supabase
      .from("contact_submissions")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("contact_submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase
      .from("contact_submissions")
      .select("id", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgo),
  ]);

  const overviewError =
    totalResult.error ?? newResult.error ?? recentResult.error;

  if (overviewError) {
    console.error(
      "[Admin] Overview query failed:",
      overviewError.message,
      overviewError.code ? `(code ${overviewError.code})` : "",
    );
    throw new Error("Unable to load the dashboard overview.");
  }

  let listQuery = supabase
    .from("contact_submissions")
    .select("*", { count: "exact" });

  if (query) {
    listQuery = listQuery.or(
      `full_name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`,
    );
  }

  if (projectType) {
    listQuery = listQuery.eq("project_type", projectType);
  }

  if (status) {
    listQuery = listQuery.eq("status", status);
  }

  const {
    data,
    count,
    error: listError,
  } = await listQuery
    .order("created_at", { ascending: false })
    .range(from, to);

  if (listError) {
    console.error(
      "[Admin] Inquiry list query failed:",
      listError.message,
      listError.code ? `(code ${listError.code})` : "",
    );
    throw new Error("Unable to load inquiries.");
  }

  const rows = (data ?? []) as InquiryRow[];
  const total = totalResult.count ?? 0;
  const newCount = newResult.count ?? 0;
  const recentCount = recentResult.count ?? 0;
  const filteredCount = count ?? 0;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCount / INQUIRY_PAGE_SIZE),
  );
  const hasFilters = Boolean(query || projectType || status);
  const firstShown = filteredCount === 0 ? 0 : from + 1;
  const lastShown = Math.min(from + rows.length, filteredCount);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
          Inquiries
        </h1>
        <p className="mt-1.5 text-sm text-[#475569]">
          Review messages submitted through the public contact form.
        </p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#e7e5e4] bg-white p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">
            Total inquiries
          </dt>
          <dd className="mt-2 text-3xl font-bold tracking-tight text-[#0f172a]">
            {total}
          </dd>
        </div>
        <div className="rounded-lg border border-[#e7e5e4] bg-white p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">
            New
          </dt>
          <dd className="mt-2 text-3xl font-bold tracking-tight text-[#0057FF]">
            {newCount}
          </dd>
        </div>
        <div className="rounded-lg border border-[#e7e5e4] bg-white p-5">
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]">
            Last 7 days
          </dt>
          <dd className="mt-2 text-3xl font-bold tracking-tight text-[#0f172a]">
            {recentCount}
          </dd>
        </div>
      </dl>

      <form
        method="get"
        action="/admin/inquiries"
        className="rounded-lg border border-[#e7e5e4] bg-white p-4 sm:p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(0,1fr)_170px_170px_auto]">
          <div className="sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="inquiry-search"
              className="mb-1.5 block text-sm font-medium text-[#0f172a]"
            >
              Search
            </label>
            <input
              id="inquiry-search"
              name="q"
              type="search"
              defaultValue={rawQuery}
              placeholder="Customer name, phone or email"
              className="w-full rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="inquiry-type"
              className="mb-1.5 block text-sm font-medium text-[#0f172a]"
            >
              Project type
            </label>
            <select
              id="inquiry-type"
              name="type"
              defaultValue={projectType}
              className="min-h-11 w-full rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base text-[#0f172a] outline-none focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 sm:text-sm"
            >
              <option value="">All types</option>
              {PROJECT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="inquiry-status"
              className="mb-1.5 block text-sm font-medium text-[#0f172a]"
            >
              Status
            </label>
            <select
              id="inquiry-status"
              name="status"
              defaultValue={status}
              className="min-h-11 w-full rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base text-[#0f172a] outline-none focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 sm:text-sm"
            >
              <option value="">All statuses</option>
              {INQUIRY_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1">
            <button
              type="submit"
              className="min-h-11 rounded-md bg-[#0057FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0047d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF]"
            >
              Apply
            </button>
            {hasFilters ? (
              <Link
                href="/admin/inquiries"
                className="inline-flex min-h-11 items-center rounded-md px-3 py-2.5 text-sm font-medium text-[#475569] hover:text-[#0057FF]"
              >
                Clear
              </Link>
            ) : null}
          </div>
        </div>
      </form>

      <section aria-labelledby="inquiry-results-heading">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="inquiry-results-heading"
            className="text-sm font-semibold text-[#0f172a]"
          >
            {hasFilters ? "Matching inquiries" : "All inquiries"}
          </h2>
          <p className="text-sm text-[#64748b]">
            {filteredCount === 0
              ? "No results"
              : `Showing ${firstShown}–${lastShown} of ${filteredCount}`}
          </p>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d6d3d1] bg-white px-6 py-14 text-center">
            <h3 className="text-lg font-semibold text-[#0f172a]">
              {hasFilters ? "No inquiries match your search" : "No inquiries yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#64748b]">
              {hasFilters
                ? "Try a different customer name, phone number or email, or remove a project type or status filter."
                : "New contact form submissions will appear here as soon as they arrive."}
            </p>
            {hasFilters ? (
              <Link
                href="/admin/inquiries"
                className="mt-5 inline-flex rounded-md bg-[#0057FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0047d1]"
              >
                Clear search and filters
              </Link>
            ) : null}
          </div>
        ) : (
          <ul className="space-y-3">
            {rows.map((row) => {
              const detailsHref = buildInquiriesHref({
                q: query || undefined,
                type: projectType || undefined,
                status: status || undefined,
                page,
              });

              return (
                <li key={row.id}>
                  <Link
                    href={`/admin/inquiries/${row.id}?from=${encodeURIComponent(
                      detailsHref,
                    )}`}
                    className={`block rounded-lg border border-[#e7e5e4] bg-white p-5 transition-colors hover:border-[#0057FF]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF] ${
                      row.status === "new"
                        ? "border-l-4 border-l-[#0057FF]"
                        : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex min-w-0 items-center gap-2">
                          {row.status === "new" ? (
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0057FF]"
                            />
                          ) : null}
                          <h3 className="truncate text-base font-semibold text-[#0f172a]">
                            {row.full_name}
                          </h3>
                        </div>
                        <p className="mt-0.5 truncate text-sm text-[#64748b]">
                          {row.email}
                          {row.phone ? ` · ${row.phone}` : ""}
                        </p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClasses(
                          row.status,
                        )}`}
                      >
                        {getStatusLabel(row.status)}
                      </span>
                    </div>

                    <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                          Project
                        </dt>
                        <dd className="mt-0.5 text-[#0f172a]">
                          {getProjectTypeLabel(row.project_type)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                          Budget
                        </dt>
                        <dd className="mt-0.5 text-[#0f172a]">{row.budget}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                          Submitted
                        </dt>
                        <dd className="mt-0.5 text-[#0f172a]">
                          <time dateTime={row.created_at}>
                            {formatInquiryDate(row.created_at)}
                          </time>
                        </dd>
                      </div>
                    </dl>

                    <p className="mt-4 line-clamp-2 text-sm leading-6 text-[#475569]">
                      {getMessagePreview(row.message)}
                    </p>

                    <span className="mt-3 inline-flex text-sm font-medium text-[#0057FF]">
                      View details →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {totalPages > 1 ? (
          <nav
            aria-label="Inquiry pagination"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e7e5e4] pt-4"
          >
            <p className="text-sm text-[#64748b]">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              {page > 1 ? (
                <Link
                  href={buildInquiriesHref({
                    q: query || undefined,
                    type: projectType || undefined,
                    status: status || undefined,
                    page: page - 1,
                  })}
                  className="rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2 text-sm font-medium text-[#0f172a] hover:border-[#0057FF] hover:text-[#0057FF]"
                >
                  Previous
                </Link>
              ) : (
                <span className="rounded-md border border-[#e7e5e4] bg-[#f5f5f4] px-3.5 py-2 text-sm font-medium text-[#94a3b8]">
                  Previous
                </span>
              )}

              {page < totalPages ? (
                <Link
                  href={buildInquiriesHref({
                    q: query || undefined,
                    type: projectType || undefined,
                    status: status || undefined,
                    page: page + 1,
                  })}
                  className="rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2 text-sm font-medium text-[#0f172a] hover:border-[#0057FF] hover:text-[#0057FF]"
                >
                  Next
                </Link>
              ) : (
                <span className="rounded-md border border-[#e7e5e4] bg-[#f5f5f4] px-3.5 py-2 text-sm font-medium text-[#94a3b8]">
                  Next
                </span>
              )}
            </div>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
