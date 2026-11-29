"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Clock3,
} from "lucide-react";
import { EXPERIENCE_ITEMS, type ExperienceItem } from "@/data/experience";
import SectionHeading from "@/components/SectionHeading";
import ExperienceDetailsDialog from "@/components/ExperienceDetailsDialog";

interface ExperienceSectionProps {
  experiences?: typeof EXPERIENCE_ITEMS;
}

function ExperienceLogo({ experience }: { experience: ExperienceItem }) {
  const [unavailable, setUnavailable] = useState(false);

  if (!experience.logo || unavailable) {
    return (
      <Building2
        aria-hidden="true"
        className="h-11 w-11 sm:h-12 sm:w-12"
      />
    );
  }

  return (
    <Image
      src={experience.logo}
      alt={`${experience.organization} logo`}
      fill
      sizes="(min-width: 640px) 160px, 144px"
      className="object-cover"
      onError={() => setUnavailable(true)}
    />
  );
}

export default function ExperienceSection({ experiences = EXPERIENCE_ITEMS }: ExperienceSectionProps) {
  const reduceMotion = useReducedMotion();
  const [selectedExperience, setSelectedExperience] =
    useState<ExperienceItem | null>(null);
  const detailsTriggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <section
      id="experience"
      className="portfolio-section portfolio-section--muted"
    >
      <div className="portfolio-container">
        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease: "easeOut" }}
        >
          <SectionHeading
            eyebrow="Experience"
            title="Experience & practical work"
            description="Practical experience gained in real-world technical environments, supporting reliable systems and software development."
          />
        </motion.div>

        <div className="space-y-4">
          {experiences.map((experience, index) => (
            <motion.article
              key={experience.id}
              initial={
                reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }
              }
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{
                duration: reduceMotion ? 0 : 0.42,
                delay: reduceMotion ? 0 : index * 0.06,
              }}
              className="section-card mx-auto w-full max-w-4xl p-5 sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <div className="relative flex aspect-[7/5] w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-accent-500/35 bg-white text-accent-700 shadow-lg shadow-accent-950/10 sm:w-40 dark:bg-slate-50">
                  <ExperienceLogo experience={experience} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold uppercase tracking-[0.12em] text-accent-700 dark:text-accent-300">
                        {experience.type}
                      </p>
                      <h3 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
                        {experience.organization}
                      </h3>
                      <p className="mt-1 text-base text-slate-700 dark:text-slate-300">
                        {experience.branch}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => {
                        detailsTriggerRef.current = event.currentTarget;
                        setSelectedExperience(experience);
                      }}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-accent-500/40 px-4 py-2 text-base font-semibold text-accent-700 transition hover:border-accent-500 hover:bg-accent-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-300"
                    >
                      View Details
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1.5 text-sm font-semibold text-accent-700 dark:text-accent-300">
                      {experience.role}
                    </span>
                    <span className="rounded-full border border-line bg-page px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                      {experience.focus}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays
                        aria-hidden="true"
                        className="h-4 w-4 text-accent-500"
                      />
                      {experience.period}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3
                        aria-hidden="true"
                        className="h-4 w-4 text-accent-500"
                      />
                      {experience.duration}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-base leading-relaxed text-slate-700 dark:text-slate-300">
                    {experience.summary}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      <ExperienceDetailsDialog
        experience={selectedExperience}
        onClose={() => setSelectedExperience(null)}
        onExitComplete={() => detailsTriggerRef.current?.focus()}
      />
    </section>
  );
}
