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
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileImage,
  X,
} from "lucide-react";
import type { ProjectGalleryImage, ProjectItem } from "@/data/projects";

interface ProjectDetailsDialogProps {
  project: ProjectItem | null;
  onClose: () => void;
  onExitComplete: () => void;
}

function getFocusableElements(container: HTMLElement | null) {
  return container?.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

function ProjectImage({
  image,
  unavailable,
  onError,
  index,
  count,
}: {
  image: ProjectGalleryImage;
  unavailable: boolean;
  onError: () => void;
  index: number;
  count: number;
}) {
  return (
    <figure
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${count}`}
      className="w-full min-w-0 shrink-0 snap-center overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <div className="relative aspect-[16/9] w-full bg-slate-950/[0.04] dark:bg-black/20">
        {unavailable ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <FileImage
              aria-hidden="true"
              className="h-8 w-8 text-accent-500"
            />
            <p className="text-sm text-slate-700 dark:text-slate-300">
              This project image could not be loaded. Check its configured path.
            </p>
          </div>
        ) : (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            unoptimized
            sizes="(min-width: 1024px) 65vw, 94vw"
            className="object-contain p-2"
            onError={onError}
          />
        )}
      </div>
      {image.caption && (
        <figcaption className="border-t border-line px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
}

export default function ProjectDetailsDialog({
  project,
  onClose,
  onExitComplete,
}: ProjectDetailsDialogProps) {
  const reduceMotion = useReducedMotion();
  const [unavailableImages, setUnavailableImages] = useState<string[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const portalTarget = typeof document === "undefined" ? null : document.body;
  const images: ProjectGalleryImage[] = project
    ? [
        ...(project.image
          ? [
              {
                id: `${project.id}-cover`,
                src: project.image,
                alt:
                  project.imageAlt ?? `${project.title} project preview`,
                caption: "Project preview",
              },
            ]
          : []),
        ...(project.gallery ?? []),
      ]
    : [];

  useEffect(() => {
    if (!project) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() =>
      closeButtonRef.current?.focus()
    );

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);

  useEffect(() => {
    if (!project) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [project, onClose]);

  const updateGalleryScroll = useCallback(() => {
    const galleryElement = galleryRef.current;
    if (!galleryElement) return;

    const viewportCenter =
      galleryElement.getBoundingClientRect().left +
      galleryElement.clientWidth / 2;
    const slides = Array.from(galleryElement.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement
    );
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slides.forEach((slide, index) => {
      const bounds = slide.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setCurrentSlide((current) =>
      current === closestIndex ? current : closestIndex
    );
  }, []);

  useEffect(() => {
    if (!project || images.length === 0) return;

    const galleryElement = galleryRef.current;
    if (!galleryElement) return;

    const frame = window.requestAnimationFrame(updateGalleryScroll);
    const resizeObserver = new ResizeObserver(updateGalleryScroll);
    resizeObserver.observe(galleryElement);
    window.addEventListener("resize", updateGalleryScroll);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateGalleryScroll);
    };
  }, [project, images.length, updateGalleryScroll]);

  const scrollGalleryTo = (index: number) => {
    const galleryElement = galleryRef.current;
    if (!galleryElement) return;

    const targetSlide = galleryElement.children.item(index);
    if (!(targetSlide instanceof HTMLElement)) return;
    const galleryBounds = galleryElement.getBoundingClientRect();
    const targetLeft =
      galleryElement.scrollLeft +
      targetSlide.getBoundingClientRect().left -
      galleryBounds.left;
    galleryElement.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const scrollGallery = (direction: -1 | 1) => {
    const targetIndex = Math.max(
      0,
      Math.min(images.length - 1, currentSlide + direction)
    );
    scrollGalleryTo(targetIndex);
  };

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
      {project && (
        <motion.div
          key={project.id}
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
            aria-labelledby="project-details-title"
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
              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-400">
                  {project.category} project
                </p>
                <h2
                  id="project-details-title"
                  className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl"
                >
                  {project.title}
                </h2>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                  {project.subtitle}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-slate-200 dark:hover:text-accent-300"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </header>

            <div className="space-y-6 overflow-y-auto p-4 sm:p-6">
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {project.description}
              </p>

              {project.highlights && project.highlights.length > 0 && (
                <ul className="space-y-2">
                  {project.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-3 text-base leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500"
                      />
                      {highlight}
                    </li>
                  ))}
                </ul>
              )}

              {project.techStack.length > 0 && (
                <section aria-labelledby="project-technologies-title">
                  <h3
                    id="project-technologies-title"
                    className="mb-3 text-base font-semibold text-slate-950 dark:text-white"
                  >
                    Technologies
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {project.techStack.map((technology) => (
                      <li
                        key={technology}
                        className="rounded-full border border-line bg-surface-soft px-3 py-1.5 font-mono text-sm text-slate-700 dark:text-slate-300"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {images.length > 0 && (
                <section
                  aria-labelledby="project-gallery-title"
                  className="min-w-0"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h3
                      id="project-gallery-title"
                      className="text-base font-semibold text-slate-950 dark:text-white"
                    >
                      Project images
                    </h3>
                    {images.length > 1 && (
                      <div className="flex shrink-0 items-center gap-3">
                        <span
                          aria-live="polite"
                          aria-atomic="true"
                          className="text-sm tabular-nums text-muted-foreground"
                        >
                          {currentSlide + 1} / {images.length}
                        </span>
                        <div className="hidden gap-2 sm:flex">
                        <button
                          type="button"
                          aria-label="Scroll project images left"
                          onClick={() => scrollGallery(-1)}
                          disabled={currentSlide === 0}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-200 dark:hover:text-accent-300"
                        >
                          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Scroll project images right"
                          onClick={() => scrollGallery(1)}
                          disabled={currentSlide === images.length - 1}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-200 dark:hover:text-accent-300"
                        >
                          <ChevronRight
                            aria-hidden="true"
                            className="h-5 w-5"
                          />
                        </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <div
                    ref={galleryRef}
                    onScroll={updateGalleryScroll}
                    tabIndex={images.length > 1 ? 0 : undefined}
                    role="region"
                    aria-roledescription="carousel"
                    aria-label={`${project.title} project images`}
                    className="flex w-full min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                    style={{
                      scrollBehavior: reduceMotion ? "auto" : "smooth",
                      WebkitOverflowScrolling: "touch",
                      touchAction: "pan-x pan-y",
                    }}
                  >
                    {images.map((image, index) => (
                      <ProjectImage
                        key={image.id}
                        image={image}
                        index={index}
                        count={images.length}
                        unavailable={unavailableImages.includes(image.id)}
                        onError={() =>
                          setUnavailableImages((current) =>
                            current.includes(image.id)
                              ? current
                              : [...current, image.id]
                          )
                        }
                      />
                    ))}
                  </div>
                </section>
              )}

              {(project.githubUrl || project.liveUrl) && (
                <div className="flex flex-wrap gap-3 border-t border-line pt-5">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-accent-700 transition hover:border-accent-500/50 hover:bg-accent-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-300"
                    >
                      <Code2 aria-hidden="true" className="h-4 w-4" />
                      GitHub repository
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-accent-500/50 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:hover:text-accent-300"
                    >
                      Live demo
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  )}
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
