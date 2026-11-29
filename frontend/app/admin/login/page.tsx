"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, LogIn } from "lucide-react";
import ForgotAdminPasswordForm from "@/components/admin/ForgotAdminPasswordForm";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.get("username"),
          password: form.get("password"),
        }),
      });
      if (!response.ok) {
        setError((await response.json()).error || "Unable to sign in.");
        setBusy(false);
        return;
      }
    } catch {
      setError("Unable to sign in. Try again later.");
      setBusy(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-page px-4 py-10">
      <div className="section-card w-full max-w-md p-6 shadow-2xl sm:p-8">
        <div className="mb-7 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-700 dark:text-accent-300">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">Portfolio Admin</p>
            <h1 className="mt-1 text-2xl font-bold text-foreground">
              {forgotPassword ? "Reset password" : "Sign in"}
            </h1>
          </div>
        </div>
        {forgotPassword ? (
          <ForgotAdminPasswordForm
            onBack={() => {
              setForgotPassword(false);
              setError("");
            }}
            onComplete={() => {
              setForgotPassword(false);
              setNotice("Password updated. Sign in with your new password.");
            }}
          />
        ) : (
          <>
            {notice && (
              <p className="mb-4 rounded-xl border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-foreground">
                {notice}
              </p>
            )}
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label htmlFor="username" className="block text-sm font-medium">Username</label>
                <input id="username" name="username" required autoComplete="username" className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3" />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium">Password</label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-line bg-surface px-4 py-3 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground focus-visible:rounded-r-xl"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="h-4 w-4" />
                    ) : (
                      <Eye aria-hidden="true" className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
              {error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
              <button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 font-semibold text-[#03121c] disabled:opacity-60">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
            <div className="mt-4 text-right">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setNotice("");
                  setForgotPassword(true);
                }}
                className="min-h-10 text-sm font-semibold text-accent-700 underline-offset-4 hover:underline dark:text-accent-300"
              >
                Forgot password?
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
