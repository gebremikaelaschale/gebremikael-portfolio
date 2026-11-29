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
import { ExternalLink, FileImage, FileText, X } from "lucide-react";
import type { CertificateItem } from "@/data/certificates";
import type { ProjectGalleryImage } from "@/data/projects";
import HorizontalCarousel from "@/components/HorizontalCarousel";

interface CertificateDetailsDialogProps {
  certificate: CertificateItem | null;
  onClose: () => void;
  onExitComplete: () => void;
}

function getFocusableElements(container: HTMLElement | null) {
  return container?.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

export default function CertificateDetailsDialog({
  certificate,
  onClose,
  onExitComplete,
}: CertificateDetailsDialogProps) {
  const reduceMotion = useReducedMotion();
  const [unavailableImage, setUnavailableImage] = useState<string | null>(null);
  const [unavailableImages, setUnavailableImages] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const portalTarget = typeof document === "undefined" ? null : document.body;
  const legacyPdf =
    certificate?.image && /\.pdf(?:$|[?#])/i.test(certificate.image)
      ? certificate.image
      : null;
  const images: ProjectGalleryImage[] = certificate
    ? [
        ...(certificate.image && !legacyPdf && certificate.gallery?.length
          ? [
              {
                id: `${certificate.id}-cover`,
                src: certificate.image,
                alt:
                  certificate.imageAlt ??
                  `${certificate.title} certificate`,
                caption: "Certificate cover",
              },
            ]
          : []),
        ...(certificate.gallery ?? []),
      ]
    : [];
  const imageSlides = certificate
    ? images.map((image, index) => {
        const isUnavailable = unavailableImages.includes(image.id);
        const isPdf = /\.pdf(?:$|[?#])/i.test(image.src);
        return {
          id: image.id,
          content: (
            <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="relative mx-auto aspect-[3/4] max-h-[62dvh] w-full max-w-2xl bg-slate-950/[0.04] dark:bg-black/20">
                {isUnavailable ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                    <FileImage
                      aria-hidden="true"
                      className="h-8 w-8 text-accent-500"
                    />
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      This certificate image could not be loaded.
                    </p>
                  </div>
                ) : isPdf ? (
                  <iframe
                    src={image.src}
                    title={`${certificate.title} document preview`}
                    className="absolute inset-0 h-full w-full border-0 bg-white"
                  />
                ) : (
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 672px, 94vw"
                    className="object-contain p-2"
                    onError={() =>
                      setUnavailableImages((current) =>
                        current.includes(image.id)
                          ? current
                          : [...current, image.id],
                      )
                    }
                  />
                )}
              </div>
              <figcaption className="border-t border-line px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
                {image.caption || `${certificate.title} image ${index + 1}`}
              </figcaption>
            </figure>
          ),
        };
      })
    : [];

  useEffect(() => {
    if (!certificate) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus()
    );

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [certificate]);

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

  if (!portalTarget) return null;

  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {certificate && (
        <motion.div
          key={certificate.id}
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
            aria-labelledby="certificate-details-title"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.99 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-accent-500/25 bg-page text-foreground shadow-2xl shadow-black/50 sm:max-w-3xl sm:rounded-3xl"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line bg-page/95 px-5 py-4 backdrop-blur-xl sm:px-7">
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-400">
                  Certificate
                </p>
                <h2
                  id="certificate-details-title"
                  className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl"
                >
                  {certificate.title}
                </h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {certificate.issuer}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close certificate details"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-slate-200 dark:hover:text-accent-300"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </header>

            <div className="space-y-5 overflow-y-auto p-4 sm:p-6">
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {certificate.note}
              </p>

              {certificate.image &&
                (!certificate.gallery?.length || legacyPdf) && (
                <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
                  <div className="relative mx-auto aspect-[3/4] max-h-[62dvh] w-full max-w-2xl bg-slate-950/[0.04] dark:bg-black/20">
                    {/\.pdf(?:$|[?#])/i.test(certificate.image) ? (
                      <iframe
                        src={certificate.image}
                        title={`${certificate.title} document preview`}
                        className="absolute inset-0 h-full w-full border-0 bg-white"
                      />
                    ) : unavailableImage === certificate.image ? (
                      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                        <FileImage
                          aria-hidden="true"
                          className="h-8 w-8 text-accent-500"
                        />
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          Certificate image could not be loaded. Check the
                          configured image path.
                        </p>
                      </div>
                    ) : (
                      <Image
                        src={certificate.image}
                        alt={
                          certificate.imageAlt ??
                          `${certificate.title} certificate`
                        }
                        fill
                        unoptimized
                        sizes="(min-width: 768px) 672px, 94vw"
                        className="object-contain p-2"
                        onError={() =>
                          setUnavailableImage(certificate.image ?? null)
                        }
                      />
                    )}
                  </div>
                </figure>
              )}

              {imageSlides.length > 0 && (
                <section aria-label="Certificate images" className="min-w-0">
                  <HorizontalCarousel
                    label={`${certificate.title} certificate images`}
                    items={imageSlides}
                  />
                </section>
              )}

              {certificate.document && (
                <div className="space-y-3">
                  {(
                    /\.pdf(?:$|[?#])/i.test(certificate.document.href) ||
                    /\.pdf$/i.test(certificate.document.filename ?? "")
                  ) && (
                    <iframe
                      src={certificate.document.href}
                      title={`${certificate.title} document preview`}
                      className="h-[62dvh] w-full rounded-2xl border border-line bg-white"
                    />
                  )}
                  <a
                    href={certificate.document.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-14 items-center justify-between gap-4 rounded-xl border border-accent-500/30 bg-accent-500/[0.07] px-4 py-3 text-accent-800 transition hover:border-accent-500/70 hover:bg-accent-500/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <FileText
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block font-semibold">
                          {certificate.document.label}
                        </span>
                        {certificate.document.filename && (
                          <span className="mt-0.5 block truncate text-sm opacity-80">
                            {certificate.document.filename}
                          </span>
                        )}
                      </span>
                    </span>
                    <ExternalLink
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    portalTarget
  );
}
