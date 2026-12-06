import "server-only";

import * as webPush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getWebPushEnv } from "@/lib/env";
import {
  createInquiryPushPayload,
  deliverPushToSubscriptions,
  type AdminPushSubscription,
} from "@/lib/admin/push-utils";

export async function notifyAdminsOfInquiry(
  supabase: SupabaseClient,
  inquiryId: string,
  customerName: string | null,
): Promise<void> {
  try {
    const env = getWebPushEnv();

    if (!env) {
      console.error("[Admin Push] Web Push configuration is missing or invalid.");
      return;
    }

    webPush.setVapidDetails(env.subject, env.publicKey, env.privateKey);

    const { data, error: subscriptionsError } = await supabase
      .from("admin_push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth");

    if (subscriptionsError) {
      console.error("[Admin Push] Subscription lookup failed.", {
        code: subscriptionsError.code ?? null,
      });
      return;
    }

    const subscriptions = (data ?? []) as AdminPushSubscription[];

    if (subscriptions.length === 0) {
      return;
    }

    const { error: claimError } = await supabase
      .from("admin_push_notification_deliveries")
      .insert({ inquiry_id: inquiryId });

    if (claimError) {
      if (claimError.code === "23505") {
        return;
      }

      console.error("[Admin Push] Notification claim failed.", {
        code: claimError.code ?? null,
      });
      return;
    }

    const payload = JSON.stringify(
      createInquiryPushPayload(inquiryId, customerName),
    );
    const topic = inquiryId.replace(/-/g, "").slice(0, 32);

    await deliverPushToSubscriptions(
      subscriptions,
      payload,
      (subscription, notificationPayload) =>
        webPush.sendNotification(subscription, notificationPayload, {
          TTL: 60 * 60 * 24,
          urgency: "normal",
          timeout: 10000,
          topic,
        }),
      async (subscriptionId, userId) => {
        const { error } = await supabase
          .from("admin_push_subscriptions")
          .delete()
          .eq("id", subscriptionId)
          .eq("user_id", userId);

        if (error) {
          throw error;
        }
      },
      (event, statusCode) => {
        console.error(`[Admin Push] ${event}.`, { statusCode });
      },
    );
  } catch {
    console.error("[Admin Push] Inquiry notification pipeline failed.");
  }
}
