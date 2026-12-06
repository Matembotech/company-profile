"use client";

import { useEffect, useState } from "react";

type SettingsStatus =
  | "checking"
  | "unsupported"
  | "disabled"
  | "enabled"
  | "denied"
  | "error";

function decodeVapidPublicKey(value: string): ArrayBuffer {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const raw = window.atob(padded);
  const buffer = new ArrayBuffer(raw.length);
  const bytes = new Uint8Array(buffer);

  for (let index = 0; index < raw.length; index += 1) {
    bytes[index] = raw.charCodeAt(index);
  }

  return buffer;
}

async function saveSubscription(subscription: PushSubscription): Promise<void> {
  const response = await fetch("/api/admin/push-subscriptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON() }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Unable to save notification settings.");
  }
}

export default function PushNotificationSettings() {
  const [status, setStatus] = useState<SettingsStatus>("checking");
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorAction, setErrorAction] = useState<
    "load" | "enable" | "disable"
  >("load");

  useEffect(() => {
    let active = true;

    async function initialize() {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setStatus("unsupported");
        return;
      }

      try {
        const configResponse = await fetch("/api/admin/push-subscriptions", {
          cache: "no-store",
        });

        if (!configResponse.ok) {
          throw new Error("Push notifications are not configured.");
        }

        const config = (await configResponse.json()) as {
          publicKey?: unknown;
        };

        if (typeof config.publicKey !== "string" || !config.publicKey) {
          throw new Error("Push notifications are not configured.");
        }

        if (!active) {
          return;
        }

        setPublicKey(config.publicKey);

        const registration = await navigator.serviceWorker.register(
          "/admin/sw.js",
          { scope: "/admin/" },
        );

        if (!active) {
          return;
        }

        if (Notification.permission === "denied") {
          setStatus("denied");
          return;
        }

        const subscription = await registration.pushManager.getSubscription();

        if (subscription && Notification.permission === "granted") {
          await saveSubscription(subscription);
          if (active) {
            setStatus("enabled");
          }
          return;
        }

        setStatus("disabled");
      } catch {
        if (active) {
          setStatus("error");
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  async function enableNotifications() {
    if (!publicKey || busy) {
      return;
    }

    setBusy(true);

    try {
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "disabled");
        return;
      }

      const registration = await navigator.serviceWorker.register(
        "/admin/sw.js",
        { scope: "/admin/" },
      );
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidPublicKey(publicKey),
        }));

      try {
        await saveSubscription(subscription);
      } catch (error) {
        if (subscription) {
          await subscription.unsubscribe();
        }
        throw error;
      }

      setStatus("enabled");
    } catch {
      setErrorAction("enable");
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  async function disableNotifications() {
    if (busy) {
      return;
    }

    setBusy(true);

    try {
      const registration =
        await navigator.serviceWorker.getRegistration("/admin/");
      const subscription = await registration?.pushManager.getSubscription();

      if (subscription) {
        const response = await fetch("/api/admin/push-subscriptions", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to remove notification settings.");
        }

        await subscription.unsubscribe();
      }

      setStatus("disabled");
    } catch {
      setErrorAction("disable");
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  const messages: Record<SettingsStatus, string> = {
    checking: "Checking notification support…",
    unsupported: "Push notifications are not supported by this browser.",
    disabled: "Notifications are off. Enable them to receive new inquiry alerts.",
    enabled: "Notifications are enabled on this device.",
    denied:
      "Notifications are blocked in browser settings. Allow them for this site to enable alerts.",
    error:
      "Notification settings could not be loaded or saved. Check your connection and server setup.",
  };

  return (
    <section
      aria-labelledby="push-settings-heading"
      className="rounded-lg border border-[#e7e5e4] bg-white p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="push-settings-heading"
            className="text-sm font-semibold text-[#0f172a]"
          >
            New inquiry notifications
          </h2>
          <p
            className="mt-1 text-sm text-[#64748b]"
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {messages[status]}
          </p>
        </div>

        {(status === "disabled" ||
          status === "enabled" ||
          status === "error") && (
          <button
            type="button"
            onClick={() => {
              if (status === "enabled") {
                void disableNotifications();
              } else if (status === "error" && errorAction === "load") {
                window.location.reload();
              } else if (status === "error" && errorAction === "disable") {
                void disableNotifications();
              } else {
                void enableNotifications();
              }
            }}
            disabled={busy}
            className="min-h-11 w-full shrink-0 rounded-md bg-[#0057FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0047d1] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {busy
              ? "Please wait…"
              : status === "enabled"
                ? "Turn off notifications"
                : status === "error"
                  ? "Retry"
                  : "Enable notifications"}
          </button>
        )}
      </div>
    </section>
  );
}
