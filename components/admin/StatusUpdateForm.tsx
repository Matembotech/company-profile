"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import {
  updateInquiryStatusAction,
  type StatusUpdateState,
} from "@/app/admin/inquiries/actions";
import { INQUIRY_STATUS_OPTIONS } from "@/lib/admin/inquiries";

type StatusUpdateFormProps = {
  inquiryId: string;
  currentStatus: string;
};

export default function StatusUpdateForm({
  inquiryId,
  currentStatus,
}: StatusUpdateFormProps) {
  const [state, formAction, pending] = useActionState<
    StatusUpdateState,
    FormData
  >(updateInquiryStatusAction, null);
  const router = useRouter();

  // Show the new value as soon as the action succeeds. The `key` remounts the
  // select, which also works around React resetting form fields after a form
  // action: without it the field would fall back to the previous status while
  // the badge already shows the new one.
  const displayedStatus =
    state?.status === "success" ? state.value : currentStatus;

  useEffect(() => {
    if (state?.status === "success") {
      // Pull the refreshed server component so the badge, the "new" banner
      // and the inbox counts reflect the change without a manual reload.
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="mt-4 border-t border-[#e7e5e4] pt-4">
      <input type="hidden" name="inquiryId" value={inquiryId} />

      <label
        htmlFor="inquiry-status"
        className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#64748b]"
      >
        Update status
      </label>

      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          key={displayedStatus}
          id="inquiry-status"
          name="status"
          defaultValue={displayedStatus}
          disabled={pending}
          className="min-h-11 w-full rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base text-[#0f172a] outline-none focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 disabled:cursor-not-allowed disabled:bg-[#f0efed] sm:max-w-[220px]"
        >
          {INQUIRY_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={pending}
          className="min-h-11 w-full rounded-md bg-[#0057FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0047d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF] disabled:cursor-not-allowed disabled:bg-[#94a3b8] sm:w-auto"
        >
          {pending ? "Updating…" : "Update status"}
        </button>
      </div>

      {state?.status === "error" ? (
        <p
          role="alert"
          className="mt-2 text-sm font-medium text-[#b91c1c]"
        >
          {state.message}
        </p>
      ) : null}

      {state?.status === "success" ? (
        <p
          role="status"
          className="mt-2 text-sm font-medium text-[#15803d]"
        >
          Status updated.
        </p>
      ) : null}
    </form>
  );
}
