import { createClient } from "@supabase/supabase-js";
import { after, NextRequest, NextResponse } from "next/server";
import { getContactEnvResult } from "@/lib/env";
import { notifyAdminsOfInquiry } from "@/lib/admin/push-notifications";

const NOT_CONFIGURED_BODY = {
  success: false,
  error: "Contact service is not configured",
} as const;

function getSafeErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Unknown error";
}

export async function POST(request: NextRequest) {
  // Validate configuration before reading or parsing the request body so a
  // misconfigured deployment returns a controlled response instead of a crash.
  const envResult = getContactEnvResult();

  if (!envResult.ok) {
    // One grouped diagnostic per request. Only variable names and reasons are
    // logged; actual values are never included.
    console.error(
      "[Contact API] Configuration error:\n" +
        envResult.problems
          .map((problem) => `- ${problem.message}`)
          .join("\n"),
    );

    return NextResponse.json(NOT_CONFIGURED_BODY, { status: 503 });
  }

  const env = envResult.env;

  try {
    const body = await request.json();
    const { name, email, phone, project_type, budget, message } = body;

    // Validate required fields
    if (!name || !email || !project_type || !budget || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: "Invalid email format" },
        { status: 400 },
      );
    }

    // 1. Save to Supabase
    const supabase = createClient(env.supabaseUrl, env.supabaseServiceKey);

    const { data: inquiry, error: dbError } = await supabase
      .from("contact_submissions")
      .insert({
        full_name: name,
        email,
        phone: phone || null,
        project_type,
        budget,
        message,
        status: "new",
      })
      .select("id, full_name")
      .single();

    if (dbError) {
      const dbDiagnostic: Record<string, unknown> = {
        message: dbError.message,
      };

      if (dbError.code) {
        dbDiagnostic.code = dbError.code;
      }

      const status = (dbError as { status?: unknown }).status;
      if (typeof status === "number") {
        dbDiagnostic.status = status;
      }

      console.error("[Contact API] Supabase insert error:", dbDiagnostic);

      return NextResponse.json(
        { success: false, error: "Failed to save submission" },
        { status: 500 },
      );
    }

    try {
      after(async () => {
        try {
          await notifyAdminsOfInquiry(
            supabase,
            inquiry.id,
            inquiry.full_name ?? null,
          );
        } catch {
          console.error("[Contact API] Push notification task failed.");
        }
      });
    } catch {
      console.error("[Contact API] Push notification task could not be scheduled.");
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(
      "[Contact API] Unexpected error:",
      getSafeErrorMessage(error),
    );
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
