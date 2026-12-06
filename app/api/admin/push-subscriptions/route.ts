import { NextRequest, NextResponse } from "next/server";

import { getWebPushEnv } from "@/lib/env";
import { getAdminSession } from "@/lib/admin/session";
import { parsePushSubscription, normalizePushEndpoint } from "@/lib/admin/push-utils";
import { createAdminServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

function getAuthorizedAdmin() {
  return getAdminSession();
}

export async function GET() {
  const session = await getAuthorizedAdmin();

  if (!session) {
    return jsonResponse({ success: false, error: "Unauthorized" }, 401);
  }

  const env = getWebPushEnv();

  if (!env) {
    return jsonResponse(
      { success: false, error: "Push notifications are not configured." },
      503,
    );
  }

  return jsonResponse({ success: true, publicKey: env.publicKey });
}

export async function POST(request: NextRequest) {
  const session = await getAuthorizedAdmin();

  if (!session) {
    return jsonResponse({ success: false, error: "Unauthorized" }, 401);
  }

  if (!getWebPushEnv()) {
    return jsonResponse(
      { success: false, error: "Push notifications are not configured." },
      503,
    );
  }

  let subscription: ReturnType<typeof parsePushSubscription>;

  try {
    const body = await request.json();
    subscription = parsePushSubscription(
      typeof body === "object" && body !== null
        ? (body as { subscription?: unknown }).subscription
        : null,
    );
  } catch {
    return jsonResponse({ success: false, error: "Invalid request body." }, 400);
  }

  if (!subscription) {
    return jsonResponse({ success: false, error: "Invalid subscription." }, 400);
  }

  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase
      .from("admin_push_subscriptions")
      .upsert(
        {
          user_id: session.userId,
          endpoint: subscription.endpoint,
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
        { onConflict: "user_id,endpoint" },
      );

    if (error) {
      console.error("[Admin Push API] Subscription save failed.", {
        code: error.code ?? null,
      });
      return jsonResponse(
        { success: false, error: "Unable to save notification settings." },
        500,
      );
    }

    return jsonResponse({ success: true });
  } catch {
    console.error("[Admin Push API] Subscription save failed.");
    return jsonResponse(
      { success: false, error: "Unable to save notification settings." },
      500,
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getAuthorizedAdmin();

  if (!session) {
    return jsonResponse({ success: false, error: "Unauthorized" }, 401);
  }

  let endpoint: string | null = null;

  try {
    const body = await request.json();
    endpoint = normalizePushEndpoint(
      typeof body === "object" && body !== null
        ? (body as { endpoint?: unknown }).endpoint
        : null,
    );
  } catch {
    return jsonResponse({ success: false, error: "Invalid request body." }, 400);
  }

  if (!endpoint) {
    return jsonResponse({ success: false, error: "Invalid endpoint." }, 400);
  }

  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase
      .from("admin_push_subscriptions")
      .delete()
      .eq("user_id", session.userId)
      .eq("endpoint", endpoint);

    if (error) {
      console.error("[Admin Push API] Subscription removal failed.", {
        code: error.code ?? null,
      });
      return jsonResponse(
        { success: false, error: "Unable to remove notification settings." },
        500,
      );
    }

    return jsonResponse({ success: true });
  } catch {
    console.error("[Admin Push API] Subscription removal failed.");
    return jsonResponse(
      { success: false, error: "Unable to remove notification settings." },
      500,
    );
  }
}
