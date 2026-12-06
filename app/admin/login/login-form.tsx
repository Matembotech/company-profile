"use client";

import { useActionState } from "react";

import { loginAction, type LoginState } from "@/app/admin/actions";

type LoginFormProps = {
  nextPath: string;
  configured: boolean;
};

export default function LoginForm({
  nextPath,
  configured,
}: LoginFormProps) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    loginAction,
    null,
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="next" value={nextPath} />

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium text-[#0f172a]"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={!configured || pending}
          placeholder="you@matembotech.com"
          className="w-full rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base text-[#0f172a] outline-none transition-colors placeholder:text-[#94a3b8] focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 disabled:cursor-not-allowed disabled:bg-[#f0efed]"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium text-[#0f172a]"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={!configured || pending}
          className="w-full rounded-md border border-[#d6d3d1] bg-white px-3.5 py-2.5 text-base text-[#0f172a] outline-none transition-colors placeholder:text-[#94a3b8] focus:border-[#0057FF] focus:ring-2 focus:ring-[#0057FF]/20 disabled:cursor-not-allowed disabled:bg-[#f0efed]"
        />
      </div>

      {state?.error ? (
        <p
          role="alert"
          className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-sm text-[#b91c1c]"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={!configured || pending}
        className="min-h-11 w-full rounded-md bg-[#0057FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0047d1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057FF] disabled:cursor-not-allowed disabled:bg-[#94a3b8]"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
