/* eslint-disable @typescript-eslint/no-require-imports -- Node tests compile isolated TypeScript fixtures. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Module = require("node:module");
const test = require("node:test");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function loadTypeScript(file, mocks = {}) {
  const filename = path.resolve(root, file);
  const source = fs.readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const loadedModule = new Module(filename, module);
  loadedModule.filename = filename;
  loadedModule.paths = Module._nodeModulePaths(path.dirname(filename));
  const originalLoad = Module._load;

  Module._load = function (request, parent, isMain) {
    if (Object.prototype.hasOwnProperty.call(mocks, request)) {
      return mocks[request];
    }

    return originalLoad.call(this, request, parent, isMain);
  };

  try {
    loadedModule._compile(compiled, filename);
    return loadedModule.exports;
  } finally {
    Module._load = originalLoad;
  }
}

const pushUtils = loadTypeScript("lib/admin/push-utils.ts");

const validSubscription = {
  endpoint: "https://fcm.googleapis.com/fcm/send/subscription-token",
  keys: {
    p256dh: "AQ".repeat(22),
    auth: "AQ".repeat(11),
  },
};

test("validates push subscriptions and rejects non-push endpoints", () => {
  assert.deepEqual(
    pushUtils.parsePushSubscription(validSubscription),
    validSubscription,
  );
  assert.equal(
    pushUtils.parsePushSubscription({
      ...validSubscription,
      endpoint: "https://127.0.0.1/private",
    }),
    null,
  );
  assert.equal(
    pushUtils.parsePushSubscription({
      ...validSubscription,
      endpoint: "https://attacker.example/push",
    }),
    null,
  );
  assert.equal(
    pushUtils.parsePushSubscription({
      ...validSubscription,
      endpoint: "http://fcm.googleapis.com/push",
    }),
    null,
  );
  assert.equal(
    pushUtils.parsePushSubscription({
      ...validSubscription,
      keys: { ...validSubscription.keys, auth: "not base64!" },
    }),
    null,
  );
});

test("builds a privacy-limited notification and safe inquiry route", () => {
  const inquiryId = "2f1e4c4a-48a2-4c72-85ad-b205a2492d02";
  const payload = pushUtils.createInquiryPushPayload(
    inquiryId,
    "  Asha\nMashauri  ",
  );

  assert.deepEqual(payload, {
    title: "New customer inquiry",
    body: "New inquiry from Asha Mashauri.",
    inquiryId,
  });
  assert.equal(
    pushUtils.getInquiryNotificationPath(inquiryId),
    `/admin/inquiries/${inquiryId}`,
  );
  assert.equal(
    pushUtils.getInquiryNotificationPath("javascript:alert(1)"),
    "/admin/inquiries",
  );
  assert.equal("email" in payload, false);
  assert.equal("phone" in payload, false);
  assert.equal("message" in payload, false);
  assert.deepEqual(
    pushUtils.createInquiryPushPayload(inquiryId, "  "),
    {
      title: "New customer inquiry",
      body: "A new inquiry was submitted.",
      inquiryId,
    },
  );
});

test("removes 404/410 subscriptions and contains delivery failures", async () => {
  const subscription = {
    id: "subscription-row",
    user_id: "admin-user",
    endpoint: validSubscription.endpoint,
    p256dh: validSubscription.keys.p256dh,
    auth: validSubscription.keys.auth,
  };
  const removed = [];
  const reports = [];

  for (const statusCode of [404, 410]) {
    const expiredCount = await pushUtils.deliverPushToSubscriptions(
      [subscription],
      "{}",
      async () => {
        throw Object.assign(new Error("not logged"), { statusCode });
      },
      async (id, userId) => removed.push([id, userId]),
      (event, status) => reports.push([event, status]),
    );

    assert.equal(expiredCount, 0);
  }

  assert.deepEqual(removed, [
    ["subscription-row", "admin-user"],
    ["subscription-row", "admin-user"],
  ]);
  assert.deepEqual(reports, []);

  const failureCount = await pushUtils.deliverPushToSubscriptions(
    [subscription],
    "{}",
    async () => {
      throw Object.assign(new Error("not logged"), { statusCode: 503 });
    },
    async () => assert.fail("non-expired subscriptions should not be removed"),
    (event, statusCode) => reports.push([event, statusCode]),
  );

  assert.equal(failureCount, 0);
  assert.deepEqual(reports, [["send-failed", 503]]);
});

test("service worker displays pushes and routes notification clicks", async () => {
  const handlers = {};
  const calls = { notification: null, navigatedTo: null, opened: null };
  const existingAdminClient = {
    url: "https://inbox.example/admin/inquiries",
    async navigate(url) {
      calls.navigatedTo = url;
      return { async focus() {} };
    },
  };
  const fakeSelf = {
    location: { origin: "https://inbox.example" },
    addEventListener(name, callback) {
      handlers[name] = callback;
    },
    skipWaiting: async () => {},
    registration: {
      async showNotification(title, options) {
        calls.notification = { title, options };
      },
    },
    clients: {
      claim: async () => {},
      matchAll: async () => [existingAdminClient],
      openWindow: async (url) => {
        calls.opened = url;
      },
    },
  };

  const serviceWorkerSource = fs.readFileSync(
    path.join(root, "public/admin/sw.js"),
    "utf8",
  );
  assert.equal(/caches\.(open|match|keys)/.test(serviceWorkerSource), false);
  vm.runInNewContext(serviceWorkerSource, { self: fakeSelf, URL, fetch, Promise });

  const inquiryId = "2f1e4c4a-48a2-4c72-85ad-b205a2492d02";
  let pushWait;
  handlers.push({
    data: {
      json: () => ({
        title: "ignored client title",
        body: "New inquiry from Asha.",
        inquiryId,
      }),
    },
    waitUntil(promise) {
      pushWait = promise;
    },
  });
  await pushWait;

  assert.equal(calls.notification.title, "New customer inquiry");
  assert.equal(calls.notification.options.body, "New inquiry from Asha.");
  assert.equal(calls.notification.options.data.inquiryId, inquiryId);

  let clickWait;
  handlers.notificationclick({
    notification: {
      data: { inquiryId },
      close() {},
    },
    waitUntil(promise) {
      clickWait = promise;
    },
  });
  await clickWait;
  assert.equal(
    calls.navigatedTo,
    `https://inbox.example/admin/inquiries/${inquiryId}`,
  );
  assert.equal(calls.opened, null);

  existingAdminClient.navigate = async () => {
    throw new Error("navigation unavailable");
  };
  handlers.notificationclick({
    notification: {
      data: { inquiryId },
      close() {},
    },
    waitUntil(promise) {
      clickWait = promise;
    },
  });
  await clickWait;
  assert.equal(
    calls.opened,
    `https://inbox.example/admin/inquiries/${inquiryId}`,
  );
});

test("subscription endpoints require an allowlisted administrator", async () => {
  let session = null;
  const state = { subscriptions: [], upsertCalls: 0 };
  const client = {
    from(table) {
      assert.equal(table, "admin_push_subscriptions");
      return {
        async upsert(row) {
          state.upsertCalls += 1;
          const index = state.subscriptions.findIndex(
            (item) =>
              item.user_id === row.user_id && item.endpoint === row.endpoint,
          );
          if (index >= 0) {
            state.subscriptions[index] = row;
          } else {
            state.subscriptions.push(row);
          }
          return { error: null };
        },
        delete() {
          const filters = [];
          return {
            eq(column, value) {
              filters.push([column, value]);
              if (filters.length < 2) {
                return this;
              }
              state.subscriptions = state.subscriptions.filter(
                (item) =>
                  !filters.every(([field, expected]) => item[field] === expected),
              );
              return Promise.resolve({ error: null });
            },
          };
        },
      };
    },
  };
  const route = loadTypeScript("app/api/admin/push-subscriptions/route.ts", {
    "next/server": require("next/server"),
    "@/lib/admin/session": {
      getAdminSession: async () => session,
    },
    "@/lib/env": {
      getWebPushEnv: () => ({
        publicKey: "public",
        privateKey: "private",
        subject: "mailto:admin@example.com",
      }),
    },
    "@/lib/supabase/server": {
      createAdminServiceClient: () => client,
    },
    "@/lib/admin/push-utils": pushUtils,
  });

  const unauthenticated = await route.POST({
    json: async () => ({ subscription: validSubscription }),
  });
  assert.equal(unauthenticated.status, 401);
  assert.equal(state.upsertCalls, 0);

  session = { userId: "admin-one", email: "admin@example.com" };
  const configResponse = await route.GET();
  const publicConfig = await configResponse.json();
  assert.equal(configResponse.status, 200);
  assert.equal(publicConfig.publicKey, "public");
  assert.equal("privateKey" in publicConfig, false);

  const invalidSubscription = await route.POST({
    json: async () => ({
      subscription: {
        ...validSubscription,
        endpoint: "https://127.0.0.1/private",
      },
    }),
  });
  assert.equal(invalidSubscription.status, 400);

  const request = {
    json: async () => ({ subscription: validSubscription }),
  };
  const firstSave = await route.POST(request);
  const secondSave = await route.POST(request);
  assert.equal(firstSave.status, 200);
  assert.equal(secondSave.status, 200);
  assert.equal(state.subscriptions.length, 1);
  assert.equal(state.subscriptions[0].user_id, "admin-one");

  state.subscriptions.push({
    ...state.subscriptions[0],
    user_id: "admin-two",
  });
  const removed = await route.DELETE({
    json: async () => ({ endpoint: validSubscription.endpoint }),
  });
  assert.equal(removed.status, 200);
  assert.deepEqual(
    state.subscriptions.map((item) => item.user_id),
    ["admin-two"],
  );
});

test("unique inquiry claim prevents duplicate push delivery", async () => {
  const sent = [];
  const pushModule = loadTypeScript("lib/admin/push-notifications.ts", {
    "server-only": {},
    "web-push": {
      setVapidDetails() {},
      async sendNotification(subscription, payload) {
        sent.push({ subscription, payload });
      },
    },
    "@supabase/supabase-js": {},
    "@/lib/env": {
      getWebPushEnv: () => ({
        publicKey: "public",
        privateKey: "private",
        subject: "mailto:admin@example.com",
      }),
    },
    "@/lib/admin/push-utils": pushUtils,
  });
  const client = {
    from(table) {
      if (table === "admin_push_subscriptions") {
        return {
          select: async () => ({
            data: [
              {
                id: "subscription-row",
                user_id: "admin-user",
                endpoint: validSubscription.endpoint,
                p256dh: validSubscription.keys.p256dh,
                auth: validSubscription.keys.auth,
              },
            ],
            error: null,
          }),
        };
      }

      assert.equal(table, "admin_push_notification_deliveries");
      return {
        insert: async () => ({ error: { code: "23505" } }),
      };
    },
  };

  await pushModule.notifyAdminsOfInquiry(
    client,
    "2f1e4c4a-48a2-4c72-85ad-b205a2492d02",
    "Asha",
  );
  assert.deepEqual(sent, []);
});

test("a push failure does not alter successful contact submission response", async () => {
  const scheduled = [];
  const inserted = [];
  const nextServer = require("next/server");
  const route = loadTypeScript("app/api/contact/route.ts", {
    "next/server": {
      ...nextServer,
      after(callback) {
        scheduled.push(callback);
      },
    },
    "@supabase/supabase-js": {
      createClient: () => ({
        from(table) {
          assert.equal(table, "contact_submissions");
          return {
            insert(values) {
              inserted.push(values);
              return {
                select() {
                  return {
                    single: async () => ({
                      data: {
                        id: "2f1e4c4a-48a2-4c72-85ad-b205a2492d02",
                        full_name: values.full_name,
                      },
                      error: null,
                    }),
                  };
                },
              };
            },
          };
        },
      }),
    },
    "@/lib/env": {
      getContactEnvResult: () => ({
        ok: true,
        env: {
          supabaseUrl: "https://project.supabase.co",
          supabaseServiceKey: "test-only",
        },
      }),
    },
    "@/lib/admin/push-notifications": {
      notifyAdminsOfInquiry: async () => {
        throw new Error("push provider failure");
      },
    },
  });
  const response = await route.POST({
    json: async () => ({
      name: "Asha Mashauri",
      email: "asha@example.com",
      phone: "0712345678",
      project_type: "web",
      budget: "1000",
      message: "I would like to discuss a website.",
    }),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(inserted.length, 1);
  assert.equal(inserted[0].status, "new");
  assert.equal(scheduled.length, 1);

  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    await scheduled[0]();
  } finally {
    console.error = originalConsoleError;
  }
});
