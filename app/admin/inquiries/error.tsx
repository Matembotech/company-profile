"use client";

import Link from "next/link";

export default function InquiriesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-[#fecaca] bg-white px-6 py-12 text-center">
      <h2 className="text-lg font-semibold text-[#0f172a]">
        Something went wrong
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#64748b]">
        The dashboard could not load inquiries. Check the server logs if the
        problem continues.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-[#0057FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0047d1]"
        >
          Try again
        </button>
        <Link
          href="/admin/inquiries"
          className="rounded-md border border-[#d6d3d1] bg-white px-4 py-2 text-sm font-medium text-[#0f172a] hover:border-[#0057FF] hover:text-[#0057FF]"
        >
          Reload inquiries
        </Link>
      </div>
    </div>
  );
}
