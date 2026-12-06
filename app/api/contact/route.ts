import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { getContactEnvResult } from "@/lib/env";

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

function buildEmailHtml(data: {
  name: string;
  email: string;
  phone: string;
  project_type: string;
  budget: string;
  message: string;
}) {
  const typeLabel =
    data.project_type === "website"
      ? "Website Design"
      : data.project_type === "app"
        ? "App Design"
        : "Graphics Design";

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Montserrat, system-ui, sans-serif; background: #f5f5f5; padding: 24px;">
  <div style="max-width: 560px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08);">
    <div style="background: #E8A58F; padding: 24px 28px;">
      <h2 style="color: #fff; margin: 0; font-size: 18px;">New Contact Submission</h2>
      <p style="color: rgba(255,255,255,0.75); margin: 4px 0 0; font-size: 13px;">${typeLabel} — from ${data.name}</p>
    </div>
    <div style="padding: 24px 28px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 10px 0; color: #666; width: 120px; font-weight: 600;">Name</td>
          <td style="padding: 10px 0; color: #111;">${data.name}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666; font-weight: 600;">Email</td>
          <td style="padding: 10px 0; color: #111;"><a href="mailto:${data.email}">${data.email}</a></td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666; font-weight: 600;">Phone</td>
          <td style="padding: 10px 0; color: #111;">${data.phone || "—"}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666; font-weight: 600;">Project Type</td>
          <td style="padding: 10px 0; color: #111;">${typeLabel}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666; font-weight: 600;">Budget</td>
          <td style="padding: 10px 0; color: #111;">${data.budget}</td>
        </tr>
      </table>
      <hr style="border: none; border-top: 1px solid #eee; margin: 16px 0;">
      <p style="color: #666; font-weight: 600; margin: 0 0 8px; font-size: 14px;">Message</p>
      <p style="color: #333; margin: 0; line-height: 1.6; font-size: 14px; white-space: pre-wrap;">${data.message}</p>
    </div>
    <div style="background: #fafafa; padding: 16px 28px; border-top: 1px solid #eee;">
      <p style="color: #999; font-size: 11px; margin: 0;">Sent via Matembo Tech Contact Form</p>
    </div>
  </div>
</body>
</html>`;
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

    const { error: dbError } = await supabase
      .from("contact_submissions")
      .insert({
        full_name: name,
        email,
        phone: phone || null,
        project_type,
        budget,
        message,
        status: "new",
      });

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

    // 2. Send email via Resend
    try {
      const resend = new Resend(env.resendApiKey);

      const { error: emailError } = await resend.emails.send({
        from: `Matembo Tech <${env.resendFrom}>`,
        to: [env.resendTo],
        replyTo: email,
        subject: `New Contact: ${project_type} from ${name}`,
        html: buildEmailHtml({ name, email, phone, project_type, budget, message }),
      });

      if (emailError) {
        const emailDiagnostic: Record<string, unknown> = {
          message: emailError.message,
        };

        if (emailError.name) {
          emailDiagnostic.code = emailError.name;
        }

        if (emailError.statusCode !== null) {
          emailDiagnostic.status = emailError.statusCode;
        }

        console.error("[Contact API] Resend email error:", emailDiagnostic);
      }
    } catch (error) {
      // Log but don't fail — data is already saved.
      console.error(
        "[Contact API] Resend email exception:",
        getSafeErrorMessage(error),
      );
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
