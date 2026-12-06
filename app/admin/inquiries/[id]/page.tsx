import Link from "next/link";
import { notFound } from "next/navigation";

import {
  formatInquiryDate,
  getProjectTypeLabel,
  getStatusClasses,
  getStatusLabel,
} from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";
import { getSafeAdminNext } from "@/lib/admin/url";
import { createAdminServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type InquiryDetail = {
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

type InquiryDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function InquiryDetailPage({
  params,
  searchParams,
}: InquiryDetailPageProps) {
  await requireAdmin();

  const { id } = await params;
  const query = await searchParams;
  const backHref = getSafeAdminNext(query.from);

  if (!UUID_PATTERN.test(id)) {
    notFound();
  }

  const supabase = createAdminServiceClient();
  const { data, error } = await supabase
    .from("contact_submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(
      "[Admin] Inquiry detail query failed:",
      error.message,
      error.code ? `(code ${error.code})` : "",
    );
    throw new Error("Unable to load this inquiry.");
  }

  if (!data) {
    notFound();
  }

  const inquiry = data as InquiryDetail;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href={backHref}
          className="text-sm font-medium text-[#475569] hover:text-[#0057FF]"
        >
          ← Back to inquiries
        </Link>
      </div>

      <header className="rounded-lg border border-[#e7e5e4] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold tracking-tight text-[#0f172a]">
              {inquiry.full_name}
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              Submitted{" "}
              <time dateTime={inquiry.created_at}>
                {formatInquiryDate(inquiry.created_at)}
              </time>
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClasses(
              inquiry.status,
            )}`}
          >
            {getStatusLabel(inquiry.status)}
          </span>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <section
          aria-labelledby="contact-details-heading"
          className="rounded-lg border border-[#e7e5e4] bg-white p-5"
        >
          <h2
            id="contact-details-heading"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]"
          >
            Contact
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                Email
              </dt>
              <dd className="mt-0.5 break-all text-[#0f172a]">
                <a
                  href={`mailto:${inquiry.email}`}
                  className="hover:text-[#0057FF]"
                >
                  {inquiry.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                Phone
              </dt>
              <dd className="mt-0.5 text-[#0f172a]">
                {inquiry.phone ? (
                  <a
                    href={`tel:${inquiry.phone}`}
                    className="hover:text-[#0057FF]"
                  >
                    {inquiry.phone}
                  </a>
                ) : (
                  <span className="text-[#94a3b8]">Not provided</span>
                )}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="project-details-heading"
          className="rounded-lg border border-[#e7e5e4] bg-white p-5"
        >
          <h2
            id="project-details-heading"
            className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]"
          >
            Project
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                Type
              </dt>
              <dd className="mt-0.5 text-[#0f172a]">
                {getProjectTypeLabel(inquiry.project_type)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                Budget
              </dt>
              <dd className="mt-0.5 text-[#0f172a]">{inquiry.budget}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section
        aria-labelledby="message-heading"
        className="rounded-lg border border-[#e7e5e4] bg-white p-5 sm:p-6"
      >
        <h2
          id="message-heading"
          className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]"
        >
          Message
        </h2>
        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-[#0f172a]">
          {inquiry.message}
        </p>
      </section>

      <p className="text-xs text-[#94a3b8]">Inquiry ID: {inquiry.id}</p>
    </div>
  );
}
