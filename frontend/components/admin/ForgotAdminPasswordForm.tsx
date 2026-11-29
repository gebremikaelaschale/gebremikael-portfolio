"use client";

import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck } from "lucide-react";
import { getAdminPasswordIssues } from "@/lib/password-policy";

interface ForgotAdminPasswordFormProps {
  onBack: () => void;
  onComplete: () => void;
}

export default function ForgotAdminPasswordForm({
  onBack,
  onComplete,
}: ForgotAdminPasswordFormProps) {
  const [step, setStep] = useState<"request" | "verify">("request");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function requestCode() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request" }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error || "Password reset is temporarily unavailable.");
        return;
      }
      setStep("verify");
      setMessage(
        body.message ||
          "If password reset is configured, a code will be sent to the admin email.",
      );
    } catch {
      setError("Password reset is temporarily unavailable. Try again later.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const issues = getAdminPasswordIssues(password);
    if (issues.length) {
      setError(issues.join(" "));
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset",
          code,
          password,
          confirmation,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error || "Could not reset the password.");
        return;
      }
      onComplete();
    } catch {
      setError("Could not reset the password. Try again later.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">
          Account recovery
        </p>
        <h2 className="mt-1 text-xl font-bold text-foreground">
          {step === "request" ? "Forgot password?" : "Verify your code"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {step === "request"
            ? "Request a one-time code to the configured admin email address."
            : "Enter the 6-digit code from your email and choose a new password. The code expires in 10 minutes."}
        </p>
      </div>

      {message && (
        <p className="rounded-xl border border-accent-500/30 bg-accent-500/10 p-3 text-sm text-foreground">
          {message}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}

      {step === "request" ? (
        <button
          type="button"
          onClick={() => void requestCode()}
          disabled={busy}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 font-semibold text-[#03121c] disabled:opacity-60"
        >
          <MailCheck aria-hidden="true" className="h-4 w-4" />
          {busy ? "Requesting code..." : "Send code to admin email"}
        </button>
      ) : (
        <form onSubmit={resetPassword} className="space-y-4">
          <div>
            <label htmlFor="reset-code" className="block text-sm font-medium">
              6-digit email code
            </label>
            <input
              id="reset-code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-center font-mono text-lg tracking-[0.35em]"
            />
          </div>
          <PasswordField
            id="reset-new-password"
            label="New password"
            value={password}
            visible={showPassword}
            onChange={setPassword}
            onToggle={() => setShowPassword((current) => !current)}
          />
          <PasswordField
            id="reset-confirm-password"
            label="Confirm new password"
            value={confirmation}
            visible={showConfirmation}
            onChange={setConfirmation}
            onToggle={() => setShowConfirmation((current) => !current)}
          />
          <p className="text-xs text-muted-foreground">
            Use at least 12 characters and at least three of: lowercase,
            uppercase, number, or symbol.
          </p>
          <button
            disabled={busy}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 font-semibold text-[#03121c] disabled:opacity-60"
          >
            <KeyRound aria-hidden="true" className="h-4 w-4" />
            {busy ? "Updating password..." : "Set new password"}
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-3">
        {step === "verify" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setStep("request");
              setMessage("");
              setError("");
            }}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-line px-3 text-sm font-semibold disabled:opacity-50"
          >
            Request another code
          </button>
        )}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-line px-3 text-sm font-semibold"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to sign in
        </button>
      </div>
    </div>
  );
}

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}

function PasswordField({
  id,
  label,
  value,
  visible,
  onChange,
  onToggle,
}: PasswordFieldProps) {
  const Icon = visible ? EyeOff : Eye;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          required
          maxLength={256}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-xl border border-line bg-surface px-4 py-3 pr-12"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground"
        >
          <Icon aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
