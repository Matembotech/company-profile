export const INQUIRY_PAGE_SIZE = 10;

export const PROJECT_TYPE_OPTIONS = [
  { value: "website", label: "Website" },
  { value: "app", label: "App" },
  { value: "graphics", label: "Graphics" },
] as const;

export const INQUIRY_STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUS_OPTIONS)[number]["value"];

export function isInquiryStatus(value: string): value is InquiryStatus {
  return INQUIRY_STATUS_OPTIONS.some((option) => option.value === value);
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Guard every database lookup that accepts an id from the URL or a form. */
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function isProjectType(value: string): boolean {
  return PROJECT_TYPE_OPTIONS.some((option) => option.value === value);
}

export function getProjectTypeLabel(value: string): string {
  return (
    PROJECT_TYPE_OPTIONS.find((option) => option.value === value)?.label ??
    value
  );
}

export function getStatusLabel(value: string): string {
  switch (value) {
    case "new":
      return "New";
    case "contacted":
      return "Contacted";
    case "in_progress":
      return "In progress";
    case "completed":
      return "Completed";
    case "rejected":
      return "Rejected";
    default:
      return value;
  }
}

export function getStatusClasses(value: string): string {
  switch (value) {
    case "new":
      return "border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]";
    case "contacted":
      return "border-[#fde68a] bg-[#fffbeb] text-[#92400e]";
    case "in_progress":
      return "border-[#ddd6fe] bg-[#f5f3ff] text-[#6d28d9]";
    case "completed":
      return "border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]";
    case "rejected":
      return "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]";
    default:
      return "border-[#e7e5e4] bg-[#f5f5f4] text-[#475569]";
  }
}

export function formatInquiryDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getMessagePreview(message: string, maxLength = 180): string {
  const normalized = message.replace(/\s+/g, " ").trim();

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trimEnd()}…`;
}

/**
 * Remove characters that have meaning in a PostgREST `or` filter so a search
 * term cannot inject additional filter clauses.
 */
export function sanitizeSearchTerm(value: string): string {
  return value
    .replace(/["(),%_\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

type InquiriesHrefOptions = {
  q?: string;
  type?: string;
  status?: string;
  page?: number;
};

export function buildInquiriesHref({
  q,
  type,
  status,
  page,
}: InquiriesHrefOptions): string {
  const params = new URLSearchParams();

  if (q) {
    params.set("q", q);
  }

  if (type) {
    params.set("type", type);
  }

  if (status) {
    params.set("status", status);
  }

  if (page && page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();
  return query ? `/admin/inquiries?${query}` : "/admin/inquiries";
}
