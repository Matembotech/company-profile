import Link from "next/link";
import { notFound } from "next/navigation";

import ContactActions from "@/components/admin/ContactActions";
import StatusUpdateForm from "@/components/admin/StatusUpdateForm";
import { normalizeTanzanianPhoneNumber } from "@/lib/admin/contact-links";
import {
  formatInquiryDate,
  getProjectTypeLabel,
  getStatusClasses,
  getStatusLabel,
  isUuid,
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

export default async function InquiryDetailPage({
  params,
  searchParams,
}: InquiryDetailPageProps) {
  await requireAdmin();

  const { id } = await params;
  const query = await searchParams;
  const backHref = getSafeAdminNext(query.from);

  if (!isUuid(id)) {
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
  const isNew = inquiry.status === "new";
  const normalizedPhone = normalizeTanzanianPhoneNumber(inquiry.phone);

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center text-sm font-medium text-[#475569] hover:text-[#0057FF]"
        >
          ← Back to inquiries
        </Link>
      </div>

      {isNew ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] p-4"
        >
          <span
            aria-hidden="true"
            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0057FF]"
          />
          <div>
            <p className="text-sm font-semibold text-[#1d4ed8]">
              New inquiry
            </p>
            <p className="mt-0.5 text-sm text-[#1d4ed8]">
              This customer has not been contacted yet.
            </p>
          </div>
        </div>
      ) : null}

      <header className="rounded-lg border border-[#e7e5e4] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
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

        <StatusUpdateForm
          inquiryId={inquiry.id}
          currentStatus={inquiry.status}
        />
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
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                Email
              </dt>
              <dd className="mt-0.5">
                <a
                  href={`mailto:${inquiry.email}`}
                  className="inline-flex min-h-11 items-center break-all text-[#0f172a] hover:text-[#0057FF]"
                >
                  {inquiry.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.1em] text-[#94a3b8]">
                Phone
              </dt>
              <dd className="mt-0.5">
                {inquiry.phone ? (
                  normalizedPhone ? (
                    <a
                      href={`tel:+${normalizedPhone}`}
                      className="inline-flex min-h-11 items-center text-[#0f172a] hover:text-[#0057FF]"
                    >
                      {inquiry.phone}
                    </a>
                  ) : (
                    <span className="inline-flex min-h-11 items-center break-all text-[#475569]">
                      {inquiry.phone}
                    </span>
                  )
                ) : (
                  <span className="inline-flex min-h-11 items-center text-[#94a3b8]">
                    Not provided
                  </span>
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
          <dl className="mt-3 space-y-2 text-sm">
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

      <ContactActions
        key={inquiry.id}
        phone={inquiry.phone}
        customerName={inquiry.full_name}
      />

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

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#94a3b8]">
        <p>
          Inquiry ID: <span className="break-all">{inquiry.id}</span>
        </p>
        <p>
          Updated{" "}
          <time dateTime={inquiry.updated_at}>
            {formatInquiryDate(inquiry.updated_at)}
          </time>
        </p>
      </div>
    </div>
  );
}
