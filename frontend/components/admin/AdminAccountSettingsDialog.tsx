"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound, UserRound, X } from "lucide-react";
import { getAdminPasswordIssues } from "@/lib/password-policy";

interface AdminAccountSettingsDialogProps {
  onClose: () => void;
}

export default function AdminAccountSettingsDialog({
  onClose,
}: AdminAccountSettingsDialogProps) {
  const [username, setUsername] = useState("");
  const [usernameDraft, setUsernameDraft] = useState("");
  const [usernamePassword, setUsernamePassword] = useState("");
  const [usernameBusy, setUsernameBusy] = useState(false);
  const [usernameLoading, setUsernameLoading] = useState(true);
  const [usernameError, setUsernameError] = useState("");
  const [usernameSuccess, setUsernameSuccess] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visibleFields, setVisibleFields] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const passwordIssues = getAdminPasswordIssues(newPassword);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch("/api/admin/settings");
        const body = await response.json();
        if (!response.ok) {
          throw new Error(body.error || "Could not load account settings.");
        }
        if (active && typeof body.username === "string") {
          setUsername(body.username);
          setUsernameDraft(body.username);
        }
      } catch (loadError) {
        if (active) {
          setUsernameError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load account settings.",
          );
        }
      } finally {
        if (active) setUsernameLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (!busy && !usernameBusy) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose, usernameBusy]);

  function toggleVisibility(field: string) {
    setVisibleFields((current) => ({ ...current, [field]: !current[field] }));
  }

  async function submitUsername(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setUsernameError("");
    setUsernameSuccess("");
    const nextUsername = usernameDraft.trim();

    if (!nextUsername || nextUsername.length > 128 || /\s/.test(nextUsername)) {
      setUsernameError("Username must be 1–128 characters with no spaces.");
      return;
    }

    setUsernameBusy(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: usernamePassword,
          username: nextUsername,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setUsernameError(body.error || "Could not update the username.");
        return;
      }

      setUsername(body.username);
      setUsernameDraft(body.username);
      setUsernamePassword("");
      setUsernameSuccess("Username updated. Use it the next time you sign in.");
    } catch {
      setUsernameError("Could not update the username. Try again later.");
    } finally {
      setUsernameBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (passwordIssues.length) {
      setError(passwordIssues.join(" "));
      return;
    }
    if (newPassword !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmation,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error || "Could not update the password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
      setSuccess("Password changed successfully.");
    } catch {
      setError("Could not update the password. Try again later.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !busy &&
          !usernameBusy
        ) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-settings-title"
        className="max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-page p-5 text-foreground shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-700 dark:text-accent-300">
              Account / Settings
            </p>
            <h2
              id="account-settings-title"
              className="mt-1 text-xl font-bold sm:text-2xl"
            >
              Account settings
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            disabled={busy || usernameBusy}
            aria-label="Close account settings"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <section aria-labelledby="change-username-title">
          <div className="mb-4">
            <h3 id="change-username-title" className="font-semibold">
              Admin username
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Current username:{" "}
              <span className="font-medium text-foreground">
                {usernameLoading ? "Loading..." : username || "Unavailable"}
              </span>
            </p>
          </div>
          {usernameError && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
            >
              {usernameError}
            </p>
          )}
          {usernameSuccess && (
            <p
              role="status"
              className="mb-4 rounded-xl border border-accent-500/30 bg-accent-500/10 p-3 text-sm"
            >
              {usernameSuccess}
            </p>
          )}
          <form onSubmit={submitUsername} className="space-y-4">
            <div>
              <label
                htmlFor="new-admin-username"
                className="block text-sm font-medium"
              >
                New username
              </label>
              <input
                id="new-admin-username"
                type="text"
                autoComplete="username"
                maxLength={128}
                required
                value={usernameDraft}
                onChange={(event) => setUsernameDraft(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Use 1–128 characters with no spaces.
              </p>
            </div>
            <PasswordField
              id="username-current-admin-password"
              label="Current password"
              value={usernamePassword}
              visible={Boolean(visibleFields.usernameCurrent)}
              autoComplete="current-password"
              onChange={setUsernamePassword}
              onToggle={() => toggleVisibility("usernameCurrent")}
            />
            <button
              disabled={usernameBusy || usernameLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-line px-5 font-semibold disabled:opacity-60"
            >
              <UserRound aria-hidden="true" className="h-4 w-4" />
              {usernameBusy ? "Updating username..." : "Update username"}
            </button>
          </form>
        </section>

        <section
          aria-labelledby="change-password-title"
          className="mt-6 border-t border-line pt-5"
        >
          <h3 id="change-password-title" className="mb-2 font-semibold">
            Change password
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            Verify your current password before choosing a new one. The new
            password will be securely hashed and stored server-side.
          </p>
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </p>
          )}
          {success && (
            <p
              role="status"
              className="mb-4 rounded-xl border border-accent-500/30 bg-accent-500/10 p-3 text-sm"
            >
              {success}
            </p>
          )}
          <form onSubmit={submit} className="space-y-4">
            <PasswordField
              id="current-admin-password"
              label="Current password"
              value={currentPassword}
              visible={Boolean(visibleFields.current)}
              autoComplete="current-password"
              onChange={setCurrentPassword}
              onToggle={() => toggleVisibility("current")}
            />
            <PasswordField
              id="new-admin-password"
              label="New password"
              value={newPassword}
              visible={Boolean(visibleFields.new)}
              autoComplete="new-password"
              onChange={setNewPassword}
              onToggle={() => toggleVisibility("new")}
            />
            <PasswordField
              id="confirm-admin-password"
              label="Confirm new password"
              value={confirmation}
              visible={Boolean(visibleFields.confirm)}
              autoComplete="new-password"
              onChange={setConfirmation}
              onToggle={() => toggleVisibility("confirm")}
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
              {busy ? "Updating password..." : "Update password"}
            </button>
          </form>
        </section>
      </section>
    </div>
  );
}

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  visible: boolean;
  autoComplete: string;
  onChange: (value: string) => void;
  onToggle: () => void;
}

function PasswordField({
  id,
  label,
  value,
  visible,
  autoComplete,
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
          autoComplete={autoComplete}
          maxLength={256}
          required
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
