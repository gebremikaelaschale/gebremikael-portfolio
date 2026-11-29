"use client";

import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  Check,
  Code2,
  Database,
  PanelsTopLeft,
  Server,
  Smartphone,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  SKILL_CATEGORIES,
  type TechnologyProfile,
} from "@/data/technologies";
import TechnologyLogo from "@/components/TechnologyLogo";
import SectionHeading from "@/components/SectionHeading";
import {
  fadeUpRevealVariants,
  staggerContainerVariants,
} from "@/lib/animations";

interface SkillsProps {
  categories?: typeof SKILL_CATEGORIES;
}

const CATEGORY_ICONS: Record<
  (typeof SKILL_CATEGORIES)[number]["title"],
  LucideIcon
> = {
  Languages: Code2,
  "Frontend & Web": PanelsTopLeft,
  "Backend & APIs": Server,
  Databases: Database,
  "Tools & Workflow": Wrench,
  "Mobile Development": Smartphone,
};

export default function Skills({ categories = SKILL_CATEGORIES }: SkillsProps) {
  const reduceMotion = useReducedMotion();
  const [selectedTechnology, setSelectedTechnology] =
    useState<TechnologyProfile | null>(null);

  return (
    <section id="stack" className="portfolio-section relative isolate overflow-hidden">
      <span id="skills" aria-hidden="true" className="absolute left-0 top-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-12 -z-10 h-80 w-80 rounded-full bg-accent-500/5 blur-3xl"
      />
      <div className="portfolio-container">
        <motion.div
          initial={reduceMotion ? "visible" : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUpRevealVariants}
        >
          <SectionHeading
            eyebrow="Skills & tools"
            title="Technical Skills"
            description="Technologies I’ve used in my work and projects—click any skill to see how I apply it."
          />
        </motion.div>

        <motion.div
          initial={reduceMotion ? "visible" : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={{ once: true, amount: 0.12 }}
          variants={staggerContainerVariants}
          className="grid grid-cols-1 items-start gap-5 md:grid-cols-2"
        >
          {categories.map((group, index) => {
            const CategoryIcon = CATEGORY_ICONS[group.title];
            const selectedInGroup =
              selectedTechnology?.category === group.id
                ? selectedTechnology
                : null;

            return (
              <motion.article
                key={group.title}
                aria-labelledby={`skill-category-${index}`}
                variants={fadeUpRevealVariants}
                className="section-card group p-5 transition duration-300 motion-safe:hover:-translate-y-1 hover:border-accent-500/60 hover:shadow-xl hover:shadow-accent-950/10 dark:hover:shadow-black/25 sm:p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-700 transition group-hover:bg-accent-500 group-hover:text-white dark:text-accent-300 dark:group-hover:text-slate-950">
                    <CategoryIcon
                      aria-hidden="true"
                      className="h-5 w-5"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3
                      id={`skill-category-${index}`}
                      className="text-lg font-semibold leading-snug text-slate-950 transition-colors group-hover:text-accent-800 dark:text-white dark:group-hover:text-accent-300 sm:text-xl"
                    >
                      {group.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
                      {group.subtitle}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <li
                      key={skill.id}
                    >
                      <button
                        type="button"
                        aria-pressed={selectedTechnology?.id === skill.id}
                        onClick={() =>
                          setSelectedTechnology((current) =>
                            current?.id === skill.id ? null : skill
                          )
                        }
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border bg-surface-soft px-3.5 py-2 text-sm font-medium transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_5px_16px_rgba(0,216,200,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                          selectedTechnology?.id === skill.id
                            ? "border-accent-500 bg-accent-500/10 text-accent-800 dark:text-accent-200"
                            : "border-line text-slate-700 hover:border-accent-500/60 hover:bg-accent-500/[0.08] hover:text-accent-800 dark:text-slate-300 dark:hover:text-accent-200"
                        }`}
                      >
                        <span
                          className="flex h-4 w-4 shrink-0 items-center justify-center"
                        >
                          <TechnologyLogo
                            logo={skill.logo}
                            variant="skill"
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        </span>
                        {skill.name}
                      </button>
                    </li>
                  ))}
                </ul>

                <AnimatePresence initial={false} mode="wait">
                  {selectedInGroup && (
                    <motion.section
                      key={selectedInGroup.id}
                      id={`technology-details-${selectedInGroup.id}`}
                      role="region"
                      aria-live="polite"
                      aria-labelledby={`technology-title-${selectedInGroup.id}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: reduceMotion ? 0 : 0.18 }}
                      className="mt-5 rounded-2xl border border-accent-500/25 bg-page/70 p-4 sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-700 dark:text-accent-300">
                            {group.title}
                          </p>
                          <h4
                            id={`technology-title-${selectedInGroup.id}`}
                            className="mt-1 text-lg font-bold text-slate-950 dark:text-white sm:text-xl"
                          >
                            {selectedInGroup.name}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedTechnology(null)}
                          aria-label={`Close ${selectedInGroup.name} details`}
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-slate-600 transition hover:border-accent-500/60 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-slate-300 dark:hover:text-accent-300"
                        >
                          <X aria-hidden="true" className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Role
                          </h5>
                          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {selectedInGroup.role}
                          </p>
                        </div>
                        <div>
                          <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Practical application
                          </h5>
                          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {selectedInGroup.practicalUse}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-line pt-4">
                        <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Key technical strengths
                        </h5>
                        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                          {selectedInGroup.strengths.map((strength) => (
                            <li
                              key={strength}
                              className="flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                            >
                              <Check
                                aria-hidden="true"
                                className="mt-0.5 h-4 w-4 shrink-0 text-accent-600 dark:text-accent-300"
                              />
                              {strength}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.section>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
