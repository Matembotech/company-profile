"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import Toast from "@/components/ui/Toast";

export default function SigninForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setform] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const status = searchParams.get("status");
  const message = searchParams.get("message");
  const [errors, setErrors] = useState<Record<string, string[]>>({
    firstName: [],
    lastName: [],
    email: [],
    password: [],
  });
  const alertedRef = useRef(false);
  const [isLoading, setIsLoading] = useState(false);

  const [toast, setToast] = useState({
    isOpen: false,
    message: "",
    type: "success" as "success" | "error",
  });

  useEffect(() => {
    if (alertedRef.current || !status) return;
    if (status === "success" || status === "error") {
      setToast({
        isOpen: true,
        message:
          message ||
          (status === "success" ? "Operation successful" : "Operation failed"),
        type: status as "success" | "error",
      });
    }
    alertedRef.current = true;
  }, [status, message]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setform({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: [] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await login({
        email: form.email.toLowerCase().trim(),
        password: form.password.trim(),
      });
      router.push("/?status=success&message=Logged in successfully");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors;
      if (validationErrors && Array.isArray(validationErrors)) {
        const newErrors: Record<string, string[]> = {
          firstName: [],
          lastName: [],
          email: [],
          password: [],
        };
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        validationErrors.forEach((error: any) => {
          const errorMsg = error.msg;
          if (errorMsg.toLowerCase().includes("first name"))
            newErrors.firstName.push(errorMsg);
          else if (errorMsg.toLowerCase().includes("last name"))
            newErrors.lastName.push(errorMsg);
          else if (errorMsg.toLowerCase().includes("email"))
            newErrors.email.push(errorMsg);
          else if (errorMsg.toLowerCase().includes("password"))
            newErrors.password.push(errorMsg);
        });
        setErrors(newErrors);
      } else {
        setToast({
          isOpen: true,
          message: err.response?.data?.message || "Signin failed",
          type: "error",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:4000/api/auth/google";
  };

  const inputClass = (field: "email" | "password") =>
    `w-full bg-surface border text-foreground text-base rounded-xl px-4 py-3.5 outline-none transition-all duration-200 placeholder:text-muted/60 ${
      errors[field].length > 0
        ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
        : "border-border focus:border-accent focus:ring-2 focus:ring-accent/15"
    }`;

  return (
    <div className="min-h-screen flex bg-background">
      {/* ── Left panel: Branding ── */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden border-r border-border bg-surface-muted">
        {/* Soft accent glow */}
        <div className="absolute top-[-20%] left-[-20%] w-[70%] h-[70%] bg-accent/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-accent/5 blur-[100px] rounded-full" />
        {/* Grid */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(#E8A58F 1px, transparent 1px), linear-gradient(90deg, #E8A58F 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />

        <div className="relative z-10">
          <Link href="/" className="flex min-h-11 items-center gap-2">
            <span className="text-foreground text-xl font-bold tracking-tight">
              Matembo<span className="text-accent">Tech</span>
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-8">
          <div className="space-y-3">
            <h2 className="text-4xl font-bold text-foreground leading-tight">
              Welcome back to your workspace
            </h2>
            <p className="text-muted-strong text-base leading-relaxed">
              Sign in to continue building. Your projects, settings, and data
              are waiting.
            </p>
          </div>

          <div className="space-y-4">
            {[
              "JWT & Google OAuth",
              "Protected dashboard routes",
              "Persistent session via localStorage",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-accent-soft border border-accent/30 flex items-center justify-center flex-shrink-0">
                  <svg
                    className="w-3 h-3 text-accent"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <span className="text-muted-strong text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-muted text-xs">
            © {new Date().getFullYear()} Matembo Tech. All rights reserved.
          </p>
        </div>
      </div>

      {/* ── Right panel: Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">
        <div className="fixed inset-0 overflow-hidden pointer-events-none lg:hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 blur-[120px] rounded-full" />
        </div>

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <span className="text-foreground text-xl font-bold tracking-tight">
              Matembo<span className="text-accent">Tech</span>
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">
              Sign in
            </h1>
            <p className="text-muted text-sm">
              Enter your credentials to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-muted-strong ml-0.5">
                Email address
              </label>
              <input
                type="email"
                name="email"
                placeholder="name@company.com"
                className={inputClass("email")}
                value={form.email}
                onChange={handleChange}
                required
              />
              {errors.email.length > 0 && (
                <span className="text-red-600 text-[11px] ml-0.5">
                  {errors.email[0]}
                </span>
              )}
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center ml-0.5">
                <label className="text-sm font-semibold text-muted-strong">
                  Password
                </label>
                <Link
                  href="#"
                  className="inline-flex min-h-11 items-center text-xs text-accent transition-colors hover:text-accent-strong"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`${inputClass("password")} pr-12`}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted transition-colors hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <Image
                      src={EyeIcon}
                      height={18}
                      width={18}
                      alt="show"
                      className="opacity-60"
                    />
                  ) : (
                    <Image
                      src={EyeCloseIcon}
                      height={18}
                      width={18}
                      alt="hide"
                      className="opacity-60"
                    />
                  )}
                </button>
                {errors.password.length > 0 && (
                  <span className="text-red-600 text-[11px] ml-0.5 mt-1 block">
                    {errors.password[0]}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 w-full min-h-11 rounded-xl bg-accent py-3.5 text-sm font-semibold tracking-wide text-white shadow-soft transition-all duration-200 hover:bg-accent-strong active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </button>

            <div className="relative my-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-3 text-muted uppercase tracking-widest">
                  or
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex min-h-11 w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface py-3.5 text-sm font-semibold text-foreground transition-all duration-200 hover:border-border-strong hover:bg-surface-muted active:scale-[0.98]"
            >
              <Image
                src="/Logo-google-icon-PNG.png"
                alt="Google"
                height={18}
                width={18}
              />
              Continue with Google
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-8">
            Don&apos;t have an account?{" "}
            <Link
              className="inline-flex min-h-11 items-center text-accent font-semibold hover:underline"
              href="/signup"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>

      <Toast
        isOpen={toast.isOpen}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, isOpen: false })}
      />
    </div>
  );
}
