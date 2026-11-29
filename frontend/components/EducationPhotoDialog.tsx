"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FileImage, FileText, X } from "lucide-react";
import type { EducationMediaItem } from "@/data/portfolio";

interface EducationPhotoDialogProps {
  open: boolean;
  title: string;
  photos: EducationMediaItem[];
  onClose: () => void;
  onExitComplete: () => void;
}

function getFocusableElements(container: HTMLElement | null) {
  return container?.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

export default function EducationPhotoDialog({
  open,
  title,
  photos,
  onClose,
  onExitComplete,
}: EducationPhotoDialogProps) {
  const reduceMotion = useReducedMotion();
  const [unavailablePhotos, setUnavailablePhotos] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const portalTarget =
    typeof document === "undefined" ? null : document.body;

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus()
    );

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const handleKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== "Tab") return;
    const focusable = getFocusableElements(dialogRef.current);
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

  const markImageUnavailable = useCallback((id: string) => {
    setUnavailablePhotos((current) =>
      current.includes(id) ? current : [...current, id]
    );
  }, []);

  if (!portalTarget) return null;

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {open && (
        <motion.div
          key="education-photo-backdrop"
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="education-photo-title"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-accent-500/25 bg-page text-foreground shadow-2xl shadow-black/50 sm:max-w-5xl sm:rounded-3xl"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-page/95 px-5 py-4 backdrop-blur-xl sm:px-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-400">
                  Education records
                </p>
                <h2
                  id="education-photo-title"
                  className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl"
                >
                  {title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {photos.length} {photos.length === 1 ? "image" : "images"}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close education photo viewer"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-slate-200 dark:hover:text-accent-300"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </header>

            <div className="overflow-y-auto p-4 sm:p-6">
              <div
                className={
                  photos.length > 1
                    ? "grid grid-cols-1 gap-5 lg:grid-cols-2"
                    : "mx-auto grid max-w-3xl grid-cols-1 gap-5"
                }
              >
                {photos.map((photo) => {
                  const imageSrc = unavailablePhotos.includes(photo.id)
                    ? null
                    : photo.src;
                  const Icon =
                    photo.kind === "document" ? FileText : FileImage;

                  return (
                    <figure
                      key={photo.id}
                      className="overflow-hidden rounded-2xl border border-line bg-surface"
                    >
                      <div className="relative aspect-[3/4] max-h-[58dvh] w-full bg-slate-950/[0.04] dark:bg-black/20">
                        {!imageSrc ? (
                          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-500/25 bg-accent-500/[0.08] text-accent-500">
                              <Icon aria-hidden="true" className="h-7 w-7" />
                            </span>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {photo.title}
                            </p>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {photo.filename} is not available yet. Add it to
                              public/assets and set its src in
                              PRIOR_EDUCATION_MEDIA to display this photo.
                            </p>
                          </div>
                        ) : (
                          <Image
                            src={imageSrc}
                            alt={photo.alt}
                            fill
                            sizes="(min-width: 1024px) 40vw, 90vw"
                            className="object-contain p-2"
                            onError={() => markImageUnavailable(photo.id)}
                          />
                        )}
                      </div>
                      <figcaption className="border-t border-line px-4 py-3">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {photo.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {photo.filename}
                        </p>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    portalTarget
  );
}
