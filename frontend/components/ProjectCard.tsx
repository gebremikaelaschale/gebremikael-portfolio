"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Code2,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import ProjectDetailsDialog from "@/components/ProjectDetailsDialog";

const CATEGORY_ICONS: Record<ProjectItem["category"], LucideIcon> = {
  "Full-Stack": Code2,
  "Mobile & Systems": Smartphone,
  "Machine Learning": BrainCircuit,
};

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const reduceMotion = useReducedMotion();
  const CategoryIcon = CATEGORY_ICONS[project.category] ?? Code2;
  const [open, setOpen] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const cardPhotos = [
    ...(project.image
      ? [
          {
            src: project.image,
            alt: project.imageAlt ?? `${project.title} project preview`,
          },
        ]
      : []),
    ...(project.gallery ?? []),
  ];
  const cardPhoto = cardPhotos.find((photo) => photo.src !== failedImage);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const closeDetails = useCallback(() => setOpen(false), []);
  const restoreDetailsFocus = useCallback(
    () => detailsButtonRef.current?.focus(),
    []
  );

  return (
    <>
      <motion.article
        initial={
          reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
        }
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{
          duration: reduceMotion ? 0 : 0.42,
          delay: reduceMotion ? 0 : (index % 3) * 0.07,
          ease: "easeOut",
        }}
        className="section-card group flex h-full flex-col overflow-hidden transition duration-300 motion-safe:hover:-translate-y-1 hover:border-accent-500/50 hover:shadow-2xl hover:shadow-slate-950/10 dark:hover:shadow-black/25"
      >
        {cardPhoto && (
          <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-surface-soft">
            <Image
              src={cardPhoto.src}
              alt={cardPhoto.alt}
              fill
              unoptimized
              sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 94vw"
              className="object-cover transition duration-500 motion-safe:group-hover:scale-[1.03]"
              onError={() => setFailedImage(cardPhoto.src)}
            />
          </div>
        )}

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1 text-xs font-semibold text-accent-300 sm:text-sm">
              <CategoryIcon aria-hidden="true" className="h-3.5 w-3.5" />
              {project.category}
            </span>
            <h3 className="mt-3 text-xl font-semibold tracking-tight text-slate-950 transition group-hover:text-accent-700 dark:text-white dark:group-hover:text-accent-300 sm:text-2xl">
              {project.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">
              {project.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
              {project.description}
            </p>
          </div>

          <div className="mt-auto pt-6">
            {project.techStack.length > 0 && (
              <ul
                aria-label={`${project.title} technologies`}
                className="flex flex-wrap gap-2"
              >
                {project.techStack.map((technology) => (
                  <li
                    key={technology}
                    className="rounded-full border border-line bg-surface-soft px-3 py-1 font-mono text-xs text-slate-700 dark:text-slate-300 sm:text-sm"
                  >
                    {technology}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-4">
              <button
                ref={detailsButtonRef}
                type="button"
                onClick={() => setOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={open}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-accent-500 px-3 py-2 text-sm font-semibold text-[#03121c] transition hover:bg-accent-hover motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
              >
                View Details
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} GitHub repository (opens in a new tab)`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-accent-700 transition hover:border-accent-500/50 hover:bg-accent-500/5 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:text-accent-300"
                >
                  <Code2 aria-hidden="true" className="h-4 w-4" />
                  GitHub
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} live demo (opens in a new tab)`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-foreground transition hover:border-accent-500/50 hover:text-accent-700 motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:hover:text-accent-300"
                >
                  Live Demo
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.article>
      <ProjectDetailsDialog
        project={open ? project : null}
        onClose={closeDetails}
        onExitComplete={restoreDetailsFocus}
      />
    </>
  );
}
