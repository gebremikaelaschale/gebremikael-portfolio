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
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  FileImage,
  FileText,
  GraduationCap,
  X,
  ZoomIn,
} from "lucide-react";
import HorizontalCarousel from "@/components/HorizontalCarousel";
import {
  EDUCATION_GROWTH_SUMMARY,
  EDUCATION_PILLARS,
  UNIVERSITY_ACADEMIC_MEDIA,
  type EducationItem,
  type EducationMediaItem,
} from "@/data/portfolio";
import { UNIVERSITY_LOGO_MEDIA } from "@/data/media";

interface EducationDetailsDialogProps {
  open: boolean;
  education: EducationItem;
  onClose: () => void;
  onExitComplete: () => void;
}

function getFocusableElements(container: HTMLElement | null) {
  return container?.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

export function UniversityLogo() {
  const [unavailable, setUnavailable] = useState(false);
  const logoSrc = UNIVERSITY_LOGO_MEDIA.src;

  return (
    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-accent-500/30 bg-white shadow-[0_0_24px_rgba(0,216,200,0.12)]">
      {logoSrc && !unavailable ? (
        <div className="relative h-[90%] w-[90%]">
          <Image
            src={logoSrc}
            alt={UNIVERSITY_LOGO_MEDIA.alt}
            fill
            sizes="72px"
            className="h-full w-full scale-110 object-contain"
            onError={() => setUnavailable(true)}
          />
        </div>
      ) : (
        <div
          role="img"
          aria-label={`${UNIVERSITY_LOGO_MEDIA.alt} placeholder`}
          className="flex flex-col items-center text-[#063342]"
        >
          <GraduationCap aria-hidden="true" className="h-8 w-8" />
          <span className="text-[10px] font-bold tracking-widest">UoG</span>
        </div>
      )}
    </div>
  );
}

function EducationMediaCard({
  media,
  onPreview,
}: {
  media: EducationMediaItem;
  onPreview: (item: EducationMediaItem, trigger: HTMLButtonElement) => void;
}) {
  const [unavailable, setUnavailable] = useState(false);
  const Icon = media.kind === "document" ? FileText : FileImage;
  const canPreview = Boolean(media.src) && !unavailable;
  const isPdf = Boolean(media.src && /\.pdf(?:$|[?#])/i.test(media.src));

  return (
    <button
      type="button"
      onClick={(event) => onPreview(media, event.currentTarget)}
      disabled={!canPreview}
      className="group w-full overflow-hidden rounded-2xl border border-line bg-surface text-left transition hover:border-accent-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 disabled:cursor-not-allowed"
      aria-label={`Preview ${media.title}`}
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-950/5 dark:bg-black/20">
        {media.src && !unavailable && !isPdf ? (
          <Image
            src={media.src}
            alt={media.alt}
            fill
            unoptimized
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 40vw, 90vw"
            className={
              media.kind === "document"
                ? "object-contain p-3"
                : "object-cover transition duration-300 group-hover:scale-[1.03]"
            }
            onError={() => setUnavailable(true)}
          />
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 text-center text-slate-500 dark:text-slate-400">
            <Icon aria-hidden="true" className="h-8 w-8 text-accent-400" />
            <span className="text-sm">
              {isPdf
                ? "PDF document · select to preview"
                : `Add ${media.filename} to enable preview`}
            </span>
          </span>
        )}
        {canPreview && (
          <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/75 p-2 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
            <ZoomIn aria-hidden="true" className="h-4 w-4" />
          </span>
        )}
      </div>
      <span className="block p-3">
        <span className="block text-sm font-semibold text-slate-900 dark:text-white">
          {media.title}
        </span>
        <span className="mt-1 block text-xs capitalize text-slate-500 dark:text-slate-400">
          {media.kind} · {media.filename}
        </span>
      </span>
    </button>
  );
}

export default function EducationDetailsDialog({
  open,
  education,
  onClose,
  onExitComplete,
}: EducationDetailsDialogProps) {
  const reduceMotion = useReducedMotion();
  const [selectedMedia, setSelectedMedia] =
    useState<EducationMediaItem | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxCloseButtonRef = useRef<HTMLButtonElement>(null);
  const mediaTriggerRef = useRef<HTMLButtonElement | null>(null);
  const selectedMediaRef = useRef<EducationMediaItem | null>(null);
  const portalRoot =
    typeof document === "undefined" ? null : document.body;
  const academicMedia =
    education.academicMedia ?? UNIVERSITY_ACADEMIC_MEDIA;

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

  const closePreview = useCallback(() => {
    selectedMediaRef.current = null;
    setSelectedMedia(null);
    window.requestAnimationFrame(() => mediaTriggerRef.current?.focus());
  }, []);

  const closeDialog = useCallback(() => {
    selectedMediaRef.current = null;
    setSelectedMedia(null);
    onClose();
  }, [onClose]);

  const openPreview = useCallback(
    (media: EducationMediaItem, trigger: HTMLButtonElement) => {
      mediaTriggerRef.current = trigger;
      selectedMediaRef.current = media;
      setSelectedMedia(media);
    },
    []
  );

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();

      if (selectedMediaRef.current) {
        closePreview();
        return;
      }

      closeDialog();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDialog, closePreview, open]);

  useEffect(() => {
    if (!selectedMedia) return;
    const frame = window.requestAnimationFrame(() =>
      lightboxCloseButtonRef.current?.focus()
    );
    return () => window.cancelAnimationFrame(frame);
  }, [selectedMedia]);

  const handleDialogKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
    if (event.key !== "Tab" || selectedMediaRef.current) return;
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

  const handleLightboxKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
    if (event.key !== "Tab") return;
    const focusable = getFocusableElements(lightboxRef.current);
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

  if (!portalRoot) return null;

  return createPortal(
    <>
      <AnimatePresence onExitComplete={onExitComplete}>
        {open && (
          <motion.div
            key="education-details-backdrop"
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDialog();
            }}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal={!selectedMedia}
              aria-hidden={Boolean(selectedMedia)}
              aria-labelledby="education-dialog-title"
              tabIndex={-1}
              onKeyDown={handleDialogKeyDown}
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.99 }}
              transition={{
                duration: reduceMotion ? 0 : 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl border border-accent-500/25 bg-page text-foreground shadow-2xl shadow-black/50 sm:max-h-[90dvh] sm:max-w-5xl sm:rounded-3xl"
            >
              <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-page/95 px-5 py-4 backdrop-blur-xl sm:px-8 sm:py-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-400">
                    Academic profile
                  </p>
                  <h2
                    id="education-dialog-title"
                    className="mt-1 text-xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-2xl"
                  >
                    {education.institution}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {education.degree}
                  </p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDialog}
                  aria-label="Close academic details"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-slate-200 dark:hover:text-accent-300"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </header>

              <div className="space-y-8 px-5 py-6 sm:px-8 sm:py-8">
                <section aria-labelledby="academic-overview-heading">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-400">
                      <GraduationCap aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h3
                        id="academic-overview-heading"
                        className="text-lg font-semibold text-slate-950 dark:text-white"
                      >
                        Academic journey &amp; overview
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        {education.academicJourney}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Study period
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                        {education.period}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        CGPA
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                        {education.cgpa}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        National Exit Exam
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                        {education.nationalExitExam}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Medium of instruction
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                        {education.mediumOfInstruction}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-line bg-surface p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Location
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                        {education.location}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl border border-accent-500/25 bg-accent-500/[0.08] p-4 text-accent-800 dark:text-accent-300">
                      <CheckCircle2
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0"
                      />
                      <span className="text-sm font-semibold">
                        {education.completionStatus}
                      </span>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {education.verificationContext}
                  </p>
                </section>

                <section aria-labelledby="coursework-heading">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-400">
                      <BookOpen aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h3
                        id="coursework-heading"
                        className="text-lg font-semibold text-slate-950 dark:text-white"
                      >
                        Core Computer Science pillars &amp; coursework
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400">
                        Foundational theory connected to practical software
                        engineering.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {EDUCATION_PILLARS.map((pillar, index) => (
                      <article
                        key={pillar.id}
                        className="rounded-2xl border border-line bg-surface p-5"
                      >
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent-500/25 bg-accent-500/[0.08] text-xs font-bold tracking-wider text-accent-700 dark:text-accent-300">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-slate-950 dark:text-white">
                              {pillar.title}
                            </h4>
                            <p className="mt-1 text-sm font-medium text-accent-700 dark:text-accent-300">
                              {pillar.coursework}
                            </p>
                          </div>
                        </div>
                        <ul className="mt-4 space-y-2">
                          {pillar.topics.map((topic) => (
                            <li
                              key={topic}
                              className="flex items-start gap-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                            >
                              <CheckCircle2
                                aria-hidden="true"
                                className="mt-0.5 h-4 w-4 shrink-0 text-accent-400"
                              />
                              {topic}
                            </li>
                          ))}
                        </ul>
                        {pillar.projectHighlight && (
                          <p className="mt-4 rounded-xl border border-accent-500/20 bg-accent-500/[0.06] px-3 py-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                            {pillar.projectHighlight}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </section>

                <section aria-labelledby="academic-growth-heading">
                  <h3
                    id="academic-growth-heading"
                    className="text-lg font-semibold text-slate-950 dark:text-white"
                  >
                    Academic growth &amp; readiness
                  </h3>
                  <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                    {EDUCATION_GROWTH_SUMMARY}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {education.practicalSkills.map((skill) => (
                      <li
                        key={skill}
                        className="rounded-full border border-accent-500/20 bg-accent-500/[0.07] px-3 py-1.5 text-sm text-slate-700 dark:text-slate-200"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </section>

                <section aria-labelledby="education-gallery-heading">
                  <div>
                    <h3
                      id="education-gallery-heading"
                      className="text-lg font-semibold text-slate-950 dark:text-white"
                    >
                      Photos &amp; academic records
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      Select an image to open a larger preview.
                    </p>
                  </div>

                  {academicMedia.length > 0 ? (
                    <div className="mt-4">
                      <HorizontalCarousel
                        label="University academic media"
                        items={academicMedia.map((media) => ({
                          id: media.id,
                          content: (
                            <EducationMediaCard
                              media={media}
                              onPreview={openPreview}
                            />
                          ),
                        }))}
                      />
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-accent-500/35 bg-surface/70 px-5 py-8 text-center">
                      <FileImage
                        aria-hidden="true"
                        className="h-9 w-9 text-accent-400"
                      />
                      <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                        No academic photos or documents added yet
                      </p>
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        Add academic photos or documents from the admin
                        dashboard to enable previews here.
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedMedia && (
          <motion.div
            key={`preview-${selectedMedia.id}`}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePreview();
            }}
          >
            <motion.div
              ref={lightboxRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="education-preview-title"
              tabIndex={-1}
              onKeyDown={handleLightboxKeyDown}
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ duration: reduceMotion ? 0 : 0.18 }}
              className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-line bg-surface text-foreground shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-6">
                <div className="min-w-0">
                  <h3
                    id="education-preview-title"
                    className="truncate text-sm font-semibold sm:text-base"
                  >
                    {selectedMedia.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedMedia.kind === "document"
                      ? "Academic document preview"
                      : "University photo preview"}
                  </p>
                </div>
                <button
                  ref={lightboxCloseButtonRef}
                  type="button"
                  onClick={closePreview}
                  aria-label="Close image preview"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-foreground transition hover:border-accent-400 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:hover:text-accent-300"
                >
                  <X aria-hidden="true" className="h-5 w-5" />
                </button>
              </div>
              <div className="relative min-h-0 flex-1">
                {selectedMedia.src &&
                /\.pdf(?:$|[?#])/i.test(selectedMedia.src) ? (
                  <iframe
                    src={selectedMedia.src}
                    title={`${selectedMedia.title} document preview`}
                    className="h-full min-h-64 w-full border-0 bg-white"
                  />
                ) : selectedMedia.src ? (
                  <Image
                    src={selectedMedia.src}
                    alt={selectedMedia.alt}
                    fill
                    unoptimized
                    sizes="100vw"
                    className={
                      selectedMedia.kind === "document"
                        ? "object-contain p-3 sm:p-6"
                        : "object-contain"
                    }
                  />
                ) : (
                  <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
                    <FileImage
                      aria-hidden="true"
                      className="h-10 w-10 text-accent-300"
                    />
                    <p className="font-semibold">{selectedMedia.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Upload this education media item from the admin
                      dashboard to enable its preview.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    portalRoot
  );
}
