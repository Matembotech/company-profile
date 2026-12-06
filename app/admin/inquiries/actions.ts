"use server";

import { revalidatePath } from "next/cache";

import { isInquiryStatus, isUuid } from "@/lib/admin/inquiries";
import { requireAdmin } from "@/lib/admin/session";
import { createAdminServiceClient } from "@/lib/supabase/server";

export type StatusUpdateState =
  | { status: "success"; value: string }
  | { status: "error"; message: string }
  | null;

/**
 * Update one inquiry's status.
 *
 * Authorization is repeated here, inside the server action, because actions
 * are POST endpoints of their own. `requireAdmin()` redirects anyone who is
 * not signed in with an allowlisted email before any query runs.
 */
export async function updateInquiryStatusAction(
  _previousState: StatusUpdateState,
  formData: FormData,
): Promise<StatusUpdateState> {
  await requireAdmin();

  const id = String(formData.get("inquiryId") ?? "").trim();
  const status = String(formData.get("status") ?? "").trim();

  if (!isUuid(id)) {
    return { status: "error", message: "Invalid inquiry reference." };
  }

  if (!isInquiryStatus(status)) {
    return { status: "error", message: "Select a valid status." };
  }

  const supabase = createAdminServiceClient();

  const { data, error } = await supabase
    .from("contact_submissions")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(
      "[Admin] Status update failed:",
      error.message,
      error.code ? `(code ${error.code})` : "",
    );
    return {
      status: "error",
      message: "Could not update the status. Please try again.",
    };
  }

  if (!data) {
    return {
      status: "error",
      message: "This inquiry no longer exists.",
    };
  }

  revalidatePath("/admin/inquiries");
  revalidatePath(`/admin/inquiries/${id}`);

  return { status: "success", value: status };
}
