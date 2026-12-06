export type AdminPushSubscription = {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
};

export type WebPushSubscription = {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export type PushNotificationPayload = {
  title: "New customer inquiry";
  body: string;
  inquiryId: string;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BASE64_URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const PUSH_SERVICE_HOSTS = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "web.push.apple.com",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isAllowedPushServiceHost(hostname: string): boolean {
  return (
    PUSH_SERVICE_HOSTS.includes(hostname) ||
    hostname.endsWith(".push.services.mozilla.com") ||
    hostname.endsWith(".notify.windows.com")
  );
}

export function normalizePushEndpoint(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 2048) {
    return null;
  }

  const endpoint = value.trim();

  try {
    const url = new URL(endpoint);

    if (
      url.protocol !== "https:" ||
      !url.hostname ||
      !isAllowedPushServiceHost(url.hostname) ||
      (url.port !== "" && url.port !== "443") ||
      url.username ||
      url.password ||
      url.hash
    ) {
      return null;
    }

    return endpoint;
  } catch {
    return null;
  }
}

export function parsePushSubscription(
  value: unknown,
): WebPushSubscription | null {
  if (!isRecord(value) || !isRecord(value.keys)) {
    return null;
  }

  const endpoint = normalizePushEndpoint(value.endpoint);
  const { p256dh, auth } = value.keys;

  if (
    !endpoint ||
    typeof p256dh !== "string" ||
    typeof auth !== "string" ||
    p256dh.length < 16 ||
    p256dh.length > 200 ||
    auth.length < 16 ||
    auth.length > 200 ||
    !BASE64_URL_PATTERN.test(p256dh) ||
    !BASE64_URL_PATTERN.test(auth)
  ) {
    return null;
  }

  return { endpoint, keys: { p256dh, auth } };
}

export function createInquiryPushPayload(
  inquiryId: string,
  customerName: string | null | undefined,
): PushNotificationPayload {
  if (!UUID_PATTERN.test(inquiryId)) {
    throw new Error("Cannot create a push notification for an invalid inquiry ID.");
  }

  const name = customerName?.replace(/\s+/g, " ").trim().slice(0, 100);

  return {
    title: "New customer inquiry",
    body: name
      ? `New inquiry from ${name}.`
      : "A new inquiry was submitted.",
    inquiryId,
  };
}

export function getInquiryNotificationPath(inquiryId: unknown): string {
  return typeof inquiryId === "string" && UUID_PATTERN.test(inquiryId)
    ? `/admin/inquiries/${inquiryId}`
    : "/admin/inquiries";
}

export function getPushErrorStatus(error: unknown): number | null {
  if (typeof error !== "object" || error === null || !("statusCode" in error)) {
    return null;
  }

  const statusCode = error.statusCode;
  return typeof statusCode === "number" ? statusCode : null;
}

export async function deliverPushToSubscriptions(
  subscriptions: AdminPushSubscription[],
  payload: string,
  send: (
    subscription: WebPushSubscription,
    payload: string,
  ) => Promise<unknown>,
  removeExpired: (subscriptionId: string, userId: string) => Promise<void>,
  report: (
    event: "send-failed" | "expired-subscription-removal-failed",
    statusCode: number | null,
  ) => void,
): Promise<number> {
  const results = await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await send(
          {
            endpoint: subscription.endpoint,
            keys: {
              p256dh: subscription.p256dh,
              auth: subscription.auth,
            },
          },
          payload,
        );
        return true;
      } catch (error) {
        const statusCode = getPushErrorStatus(error);

        if (statusCode === 404 || statusCode === 410) {
          try {
            await removeExpired(subscription.id, subscription.user_id);
          } catch {
            report("expired-subscription-removal-failed", statusCode);
          }

          return false;
        }

        report("send-failed", statusCode);
        return false;
      }
    }),
  );

  return results.filter(Boolean).length;
}
