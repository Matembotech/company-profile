self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {};

  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = {};
  }

  const inquiryId =
    typeof payload.inquiryId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      payload.inquiryId,
    )
      ? payload.inquiryId
      : null;
  const body =
    typeof payload.body === "string" && payload.body.length > 0
      ? payload.body.slice(0, 180)
      : "A new inquiry was submitted.";

  event.waitUntil(
    self.registration.showNotification("New customer inquiry", {
      body,
      icon: "/admin/icons/icon-192.png",
      badge: "/admin/icons/icon-192.png",
      data: { inquiryId },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const inquiryId = event.notification.data?.inquiryId;
  const isValidInquiryId =
    typeof inquiryId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      inquiryId,
    );
  const targetUrl = new URL(
    isValidInquiryId
      ? `/admin/inquiries/${inquiryId}`
      : "/admin/inquiries",
    self.location.origin,
  ).href;

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(
      async (clients) => {
        const adminClient = clients.find((client) => {
          const clientUrl = new URL(client.url);
          return (
            clientUrl.origin === self.location.origin &&
            clientUrl.pathname.startsWith("/admin/")
          );
        });

        if (adminClient) {
          try {
            const navigatedClient = await adminClient.navigate(targetUrl);
            if (navigatedClient) {
              await navigatedClient.focus();
              return;
            }
          } catch {
            // Fall through and open the inquiry in a new admin window.
          }
        }

        await self.clients.openWindow(targetUrl);
      },
    ),
  );
});

self.addEventListener("fetch", (event) => {
  if (new URL(event.request.url).origin === self.location.origin) {
    event.respondWith(fetch(event.request));
  }
});
