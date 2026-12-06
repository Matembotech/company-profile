/* eslint-disable @typescript-eslint/no-require-imports -- Node tests compile isolated TypeScript fixtures. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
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

function captureLogs(callback) {
  const messages = [];
  const originalInfo = console.info;
  const originalWarn = console.warn;
  const originalError = console.error;

  console.info = (...args) => messages.push(args.join(" "));
  console.warn = (...args) => messages.push(args.join(" "));
  console.error = (...args) => messages.push(args.join(" "));

  return Promise.resolve()
    .then(callback)
    .then((value) => ({ value, messages }))
    .finally(() => {
      console.info = originalInfo;
      console.warn = originalWarn;
      console.error = originalError;
    });
}

function withDiagnosticsFlag(value, callback) {
  const originalValue = process.env.ADMIN_AUTH_DIAGNOSTICS;

  if (value === undefined) {
    delete process.env.ADMIN_AUTH_DIAGNOSTICS;
  } else {
    process.env.ADMIN_AUTH_DIAGNOSTICS = value;
  }

  return Promise.resolve()
    .then(callback)
    .finally(() => {
      if (originalValue === undefined) {
        delete process.env.ADMIN_AUTH_DIAGNOSTICS;
      } else {
        process.env.ADMIN_AUTH_DIAGNOSTICS = originalValue;
      }
    });
}

const diagnostics = loadTypeScript("lib/admin/auth-diagnostics.ts", {
  "server-only": {},
});

function loadLoginAction({ allowlisted = true, signInError = null } = {}) {
  const state = {
    signInCalls: 0,
    failedAttempts: 0,
    clearedAttempts: 0,
    revalidated: false,
  };
  const authClient = {
    auth: {
      async signInWithPassword(credentials) {
        state.signInCalls += 1;
        assert.equal(credentials.email, "admin@example.com");
        assert.equal(credentials.password, "test-password-secret");
        return {
          data: {
            session: signInError
              ? null
              : { access_token: "test-access-token-secret" },
          },
          error: signInError,
        };
      },
      async getUser() {
        return {
          data: { user: { email: "admin@example.com" } },
          error: null,
        };
      },
      async signOut() {
        return { error: null };
      },
    },
  };
  const action = loadTypeScript("app/admin/actions.ts", {
    "next/cache": {
      revalidatePath() {
        state.revalidated = true;
      },
    },
    "next/headers": {
      headers: async () => ({
        get(name) {
          return name === "x-forwarded-for" ? "127.0.0.1" : null;
        },
      }),
    },
    "next/navigation": {
      redirect(destination) {
        const error = new Error("test redirect");
        error.destination = destination;
        throw error;
      },
    },
    "@/lib/admin/auth-diagnostics": diagnostics,
    "@/lib/admin/rate-limit": {
      checkLoginRateLimit: () => ({ allowed: true }),
      clearLoginRateLimit: () => {
        state.clearedAttempts += 1;
      },
      recordLoginFailure: () => {
        state.failedAttempts += 1;
      },
    },
    "@/lib/admin/url": {
      getSafeAdminNext: (value) => value || "/admin/inquiries",
    },
    "@/lib/env": {
      getAdminAuthEnv: () => ({ supabaseUrl: "configured" }),
      getAdminServiceEnv: () => ({ supabaseServiceKey: "configured" }),
      getAdminEmails: () => ["admin@example.com"],
      isAllowedAdminEmail: () => allowlisted,
    },
    "@/lib/supabase/server": {
      createAdminAuthClient: async (options) => {
        options?.onCookieWrite?.({
          outcome: "written",
          cookieCount: 2,
          writtenCookieCount: 2,
        });
        return authClient;
      },
    },
  });

  return { action: action.loginAction, state };
}

function makeFormData() {
  const fields = {
    email: "admin@example.com",
    password: "test-password-secret",
    next: "/admin/inquiries",
  };

  return { get: (name) => fields[name] ?? null };
}

test("diagnostics are silent unless the exact opt-in flag is enabled", async () => {
  await withDiagnosticsFlag(undefined, async () => {
    const { messages } = await captureLogs(() => {
      diagnostics.logAdminAuthDiagnostic("login", { outcome: "started" });
    });
    assert.deepEqual(messages, []);
  });

  await withDiagnosticsFlag("true", async () => {
    const { messages } = await captureLogs(() => {
      diagnostics.logAdminAuthDiagnostic("login", { outcome: "started" });
    });
    assert.deepEqual(messages, []);
  });
});

test("diagnostic records include safe metadata only", async () => {
  await withDiagnosticsFlag("1", async () => {
    const unsafeError = Object.assign(new Error("password and token must not appear"), {
      code: "invalid_credentials",
      status: 400,
      access_token: "test-access-token-secret",
    });
    const safeError = diagnostics.getSafeAuthErrorDetails(unsafeError);
    assert.deepEqual(safeError, {
      errorCode: "invalid_credentials",
      statusCode: 400,
      errorName: "Error",
    });

    const { messages } = await captureLogs(() => {
      diagnostics.logAdminAuthDiagnostic("sign_in", {
        outcome: "returned_error",
        errorCode: safeError.errorCode,
        statusCode: safeError.statusCode,
        errorName: safeError.errorName,
        password: "test-password-secret",
        email: "admin@example.com",
        accessToken: "test-access-token-secret",
        cookieValue: "test-refresh-token-secret",
      });
    });

    assert.equal(messages.length, 1);
    assert.match(messages[0], /"stage":"sign_in"/);
    assert.match(messages[0], /"errorCode":"invalid_credentials"/);
    assert.match(messages[0], /"statusCode":400/);
    assert.doesNotMatch(messages[0], /admin@example\.com/);
    assert.doesNotMatch(messages[0], /test-password-secret/);
    assert.doesNotMatch(messages[0], /test-access-token-secret/);
    assert.doesNotMatch(messages[0], /test-refresh-token-secret/);
    assert.doesNotMatch(messages[0], /password and token must not appear/);
  });
});

test("login action logs successful stages without changing its redirect", async () => {
  await withDiagnosticsFlag("1", async () => {
    const { action, state } = loadLoginAction();
    const { messages } = await captureLogs(async () => {
      await assert.rejects(
        action(null, makeFormData()),
        (error) => error.destination === "/admin/inquiries",
      );
    });
    const logs = messages.join("\n");

    assert.equal(state.signInCalls, 1);
    assert.equal(state.clearedAttempts, 1);
    assert.equal(state.revalidated, true);
    for (const stage of [
      "configuration",
      "rate_limit",
      "allowlist",
      "auth_client",
      "cookie_write",
      "sign_in",
      "session_verification",
      "rate_limit_clear",
      "revalidation",
      "redirect",
    ]) {
      assert.match(logs, new RegExp(`"stage":"${stage}"`));
    }
    assert.doesNotMatch(logs, /admin@example\.com/);
    assert.doesNotMatch(logs, /test-password-secret/);
    assert.doesNotMatch(logs, /test-access-token-secret/);
    assert.doesNotMatch(logs, /127\.0\.0\.1/);
  });
});

test("allowlist and Supabase errors retain the generic public response", async () => {
  await withDiagnosticsFlag("1", async () => {
    const denied = loadLoginAction({ allowlisted: false });
    const { value: deniedResult, messages: deniedMessages } =
      await captureLogs(() => denied.action(null, makeFormData()));

    assert.deepEqual(deniedResult, { error: "Invalid email or password." });
    assert.equal(denied.state.signInCalls, 0);
    assert.match(deniedMessages.join("\n"), /"stage":"allowlist".*"outcome":"denied"/);

    const authFailure = loadLoginAction({
      signInError: Object.assign(new Error("private provider details"), {
        code: "invalid_credentials",
        status: 400,
      }),
    });
    const { value: authResult, messages: authMessages } =
      await captureLogs(() => authFailure.action(null, makeFormData()));

    assert.deepEqual(authResult, { error: "Invalid email or password." });
    assert.match(authMessages.join("\n"), /"stage":"sign_in".*"errorCode":"invalid_credentials"/);
    assert.doesNotMatch(authMessages.join("\n"), /private provider details/);
    assert.doesNotMatch(authMessages.join("\n"), /test-password-secret/);
  });
});
