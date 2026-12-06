export default function InquiriesLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading inquiries…</span>

      <div className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded bg-[#e7e5e4]" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[#e7e5e4]" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-lg border border-[#e7e5e4] bg-white p-5"
          >
            <div className="h-3 w-24 animate-pulse rounded bg-[#e7e5e4]" />
            <div className="mt-3 h-8 w-12 animate-pulse rounded bg-[#e7e5e4]" />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[#e7e5e4] bg-white p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_170px_170px_auto]">
          <div className="h-10 animate-pulse rounded bg-[#f0efed] sm:col-span-2 lg:col-span-1" />
          <div className="h-10 animate-pulse rounded bg-[#f0efed]" />
          <div className="h-10 animate-pulse rounded bg-[#f0efed]" />
          <div className="h-10 w-24 animate-pulse rounded bg-[#f0efed] sm:col-span-2 lg:col-span-1" />
        </div>
      </div>

      <div className="space-y-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-lg border border-[#e7e5e4] bg-white p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-full space-y-2">
                <div className="h-5 w-48 animate-pulse rounded bg-[#e7e5e4]" />
                <div className="h-4 w-64 max-w-full animate-pulse rounded bg-[#f0efed]" />
              </div>
              <div className="h-6 w-16 animate-pulse rounded-full bg-[#f0efed]" />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((cell) => (
                <div
                  key={cell}
                  className="h-10 animate-pulse rounded bg-[#f5f5f4]"
                />
              ))}
            </div>
            <div className="mt-5 h-4 w-full animate-pulse rounded bg-[#f5f5f4]" />
          </div>
        ))}
      </div>
    </div>
  );
}
