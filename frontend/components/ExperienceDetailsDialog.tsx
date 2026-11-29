"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import HorizontalCarousel from "@/components/HorizontalCarousel";
import {
  Building2,
  ExternalLink,
  FileImage,
  FileText,
  X,
} from "lucide-react";
import type { ExperienceItem } from "@/data/experience";

interface ExperienceDetailsDialogProps {
  experience: ExperienceItem | null;
  onClose: () => void;
  onExitComplete: () => void;
}

function getFocusableElements(container: HTMLElement | null) {
  return container?.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

export default function ExperienceDetailsDialog({
  experience,
  onClose,
  onExitComplete,
}: ExperienceDetailsDialogProps) {
  const reduceMotion = useReducedMotion();
  const [unavailablePhotos, setUnavailablePhotos] = useState<string[]>([]);
  const [unavailableLogo, setUnavailableLogo] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const portalTarget = typeof document === "undefined" ? null : document.body;
  const photos = experience?.photos ?? [];
  const documents = experience?.documents ?? [];
  const detailIndicators = [
    experience?.logo ? "Organization logo" : null,
    photos.length > 0
      ? `${photos.length} ${photos.length === 1 ? "photo" : "photos"}`
      : null,
    documents.length > 0
      ? `${documents.length} ${
          documents.length === 1 ? "document" : "documents"
        }`
      : null,
  ].filter((indicator): indicator is string => indicator !== null);

  useEffect(() => {
    if (!experience) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [experience]);

  useEffect(() => {
    if (!experience) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [experience, onClose]);

  const handleKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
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

  if (!portalTarget) return null;

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {experience && (
        <motion.div
          key={experience.id}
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
            aria-labelledby="experience-details-title"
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
              <div className="flex min-w-0 items-center gap-3">
                {experience.logo && (
                  <div className="relative flex aspect-[7/5] w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-accent-500/30 bg-white text-accent-700">
                    {unavailableLogo === experience.logo ? (
                      <Building2 aria-hidden="true" className="h-7 w-7" />
                    ) : (
                      <Image
                        src={experience.logo}
                        alt={`${experience.organization} logo`}
                        fill
                        sizes="80px"
                        className="object-cover"
                        onError={() => setUnavailableLogo(experience.logo ?? null)}
                      />
                    )}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-400">
                    Experience details
                  </p>
                  <h2
                    id="experience-details-title"
                    className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl"
                  >
                    {experience.organization} · {experience.branch}
                  </h2>
                  {detailIndicators.length > 0 && (
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                      {detailIndicators.join(" · ")}
                    </p>
                  )}
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close experience details"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-slate-200 dark:hover:text-accent-300"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </header>

            <div className="space-y-7 overflow-y-auto p-4 sm:p-6">
              <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1.5 text-sm font-semibold text-accent-700 dark:text-accent-300">
                    {experience.role}
                  </span>
                  <span className="rounded-full border border-line bg-page px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                    {experience.focus}
                  </span>
                </div>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-line bg-page p-3">
                    <dt className="text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Period
                    </dt>
                    <dd className="mt-1 text-base font-medium text-slate-800 dark:text-slate-200">
                      {experience.period}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-line bg-page p-3">
                    <dt className="text-sm font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Duration
                    </dt>
                    <dd className="mt-1 text-base font-medium text-slate-800 dark:text-slate-200">
                      {experience.duration}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                  {experience.summary}
                </p>
                <h3 className="mt-6 text-base font-semibold text-foreground">
                  Responsibilities & exposure
                </h3>
                <ul className="mt-3 space-y-3">
                  {experience.responsibilities.map((responsibility) => (
                    <li
                      key={responsibility}
                      className="flex items-start gap-3 text-base leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.65rem] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                      />
                      <span>{responsibility}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {photos.length > 0 && (
                <section aria-labelledby="experience-photos-heading">
                  <h3
                    id="experience-photos-heading"
                    className="mb-3 text-base font-semibold text-foreground"
                  >
                    Photos
                  </h3>
                  <HorizontalCarousel
                    label={`${experience.organization} experience photos`}
                    items={photos.map((photo) => {
                      const photoKey = `${experience.id}:${photo.id}`;
                      return {
                        id: photo.id,
                        content: (
                          <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
                            <div className="relative aspect-[4/3] bg-slate-950/[0.04] dark:bg-black/20">
                              {unavailablePhotos.includes(photoKey) ? (
                                <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                                  <FileImage
                                    aria-hidden="true"
                                    className="h-8 w-8 text-accent-500"
                                  />
                                  <p className="text-sm text-slate-600 dark:text-slate-400">
                                    {photo.filename} is not available.
                                  </p>
                                </div>
                              ) : (
                                <Image
                                  src={photo.src}
                                  alt={photo.alt}
                                  fill
                                  sizes="(min-width: 640px) 80vw, 90vw"
                                  className="object-contain p-2"
                                  onError={() =>
                                    setUnavailablePhotos((current) =>
                                      current.includes(photoKey)
                                        ? current
                                        : [...current, photoKey]
                                    )
                                  }
                                />
                              )}
                            </div>
                            <figcaption className="border-t border-line px-4 py-3">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {photo.title}
                              </p>
                              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                {photo.filename}
                              </p>
                            </figcaption>
                          </figure>
                        ),
                      };
                    })}
                  />
                </section>
              )}

              {documents.length > 0 && (
                <section aria-labelledby="experience-documents-heading">
                  <h3
                    id="experience-documents-heading"
                    className="mb-3 text-base font-semibold text-foreground"
                  >
                    Documents
                  </h3>
                  <div className="grid grid-cols-1 gap-5">
                    {documents.map((document) => (
                      <article
                        key={document.id}
                        className="overflow-hidden rounded-2xl border border-line bg-surface"
                      >
                        {document.previewSrc && (
                          <iframe
                            src={document.previewSrc}
                            title={`${document.title} preview`}
                            className="h-[55dvh] w-full border-b border-line bg-white"
                          />
                        )}
                        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-500/25 bg-accent-500/10 text-accent-500">
                              <FileText
                                aria-hidden="true"
                                className="h-5 w-5"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                {document.title}
                              </p>
                              <p className="truncate text-sm text-slate-600 dark:text-slate-300">
                                {document.filename}
                              </p>
                            </div>
                          </div>
                          <a
                            href={document.href}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-accent-500/35 px-4 text-sm font-semibold text-accent-700 transition hover:border-accent-500 hover:bg-accent-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-300"
                          >
                            Open document
                            <ExternalLink
                              aria-hidden="true"
                              className="h-4 w-4"
                            />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    portalTarget
  );
}
