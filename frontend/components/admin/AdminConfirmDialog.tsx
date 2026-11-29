"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, LoaderCircle, Trash2 } from "lucide-react";

interface ConfirmationDetails {
  title: string;
  description: string;
  confirmLabel?: string;
}

interface PendingConfirmation extends ConfirmationDetails {
  onConfirm: () => void | Promise<void>;
}

interface AdminConfirmDialogProps extends ConfirmationDetails {
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function useAdminConfirmation() {
  const [pending, setPending] = useState<PendingConfirmation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function requestConfirmation(
    details: ConfirmationDetails,
    onConfirm: PendingConfirmation["onConfirm"],
  ) {
    setError("");
    setPending({ ...details, onConfirm });
  }

  function cancel() {
    if (!busy) setPending(null);
  }

  async function confirm() {
    if (!pending || busy) return;
    setBusy(true);
    try {
      await pending.onConfirm();
      setPending(null);
    } catch {
      setError("The delete action could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const dialog = pending ? (
    <AdminConfirmDialog
      title={pending.title}
      description={pending.description}
      confirmLabel={pending.confirmLabel}
      busy={busy}
      error={error}
      onCancel={cancel}
      onConfirm={() => void confirm()}
    />
  ) : null;

  return { requestConfirmation, dialog };
}

function AdminConfirmDialog({
  title,
  description,
  confirmLabel = "Confirm Delete",
  busy,
  error,
  onCancel,
  onConfirm,
}: AdminConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLElement | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!busy) {
          event.preventDefault();
          onCancel();
        }
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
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
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[150] flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <section
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md rounded-t-3xl border border-line bg-page p-5 text-foreground shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300">
            <AlertTriangle aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-lg font-bold">
              {title}
            </h2>
            <p
              id={descriptionId}
              className="mt-2 break-words text-sm text-muted-foreground"
            >
              {description}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-4 font-semibold disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle
                aria-hidden="true"
                className="h-4 w-4 animate-spin"
              />
            ) : (
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            )}
            {busy ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
