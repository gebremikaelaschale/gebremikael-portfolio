"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ShieldCheck,
  PanelsTopLeft,
  Lightbulb,
} from "lucide-react";
import { ABOUT_HIGHLIGHTS, PROFILE_DATA } from "@/data/portfolio";
import SectionHeading from "@/components/SectionHeading";
import {
  fadeUpRevealVariants,
  staggerContainerVariants,
} from "@/lib/animations";

const ICONS = [ShieldCheck, PanelsTopLeft, Lightbulb];

interface AboutProps {
  profile?: typeof PROFILE_DATA;
}

export default function About({ profile = PROFILE_DATA }: AboutProps) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="portfolio-section portfolio-section--muted relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-12 -z-10 h-80 w-80 rounded-full bg-accent-500/5 blur-3xl"
      />
      <div className="portfolio-container">
        <motion.div
          initial={reduceMotion ? "visible" : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUpRevealVariants}
        >
          <SectionHeading
            eyebrow="A little about my background"
            title="About Me"
            description={profile.aboutBio}
            descriptionClassName="text-[1.0625rem] sm:text-[1.125rem] lg:text-[1.1875rem]"
          />
        </motion.div>

        <motion.div
          initial={reduceMotion ? "visible" : "hidden"}
          whileInView={reduceMotion ? undefined : "visible"}
          viewport={{ once: true, amount: 0.12 }}
          variants={staggerContainerVariants}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {ABOUT_HIGHLIGHTS.map((item, index) => {
            const IconComponent = ICONS[index];

            return (
              <motion.article
                key={item.title}
                variants={fadeUpRevealVariants}
                className="section-card group h-full p-5 transition duration-300 motion-safe:hover:-translate-y-1 hover:border-accent-500/50 hover:shadow-xl hover:shadow-slate-950/5 dark:hover:shadow-black/20 sm:p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-700 transition group-hover:bg-accent-500 group-hover:text-white dark:text-accent-300 dark:group-hover:text-slate-950">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-xl font-semibold text-slate-950 dark:text-white sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </motion.div>

        <details className="section-card group mt-6 overflow-hidden">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-400 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-700 dark:text-accent-300">
                <BookOpen aria-hidden="true" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold uppercase tracking-[0.14em] text-accent-700 dark:text-accent-300">
                  A little more detail
                </span>
                <span className="mt-1 block text-lg font-semibold text-slate-950 dark:text-white sm:text-xl">
                  More About How I Work
                </span>
              </span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-accent-600 transition-transform group-open:rotate-180 dark:text-accent-300"
            />
          </summary>
          <div className="border-t border-line px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
            <div className="grid gap-5 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg md:grid-cols-[1fr_auto] md:items-end">
              <div className="space-y-4">
                <p>
                  I start by understanding the problem and the outcome people
                  need. Then I break the work into manageable steps, build
                  thoughtfully, and check important edge cases and responsive
                  behavior along the way.
                </p>
                <p>
                  I keep learning and choose tools based on what the task
                  requires—not on a rigid stack label. I’m based in Addis
                  Ababa and open to suitable roles locally, across Ethiopia, or
                  remotely with international teams.
                </p>
              </div>
              <a
                href="#contact-me"
                className="inline-flex min-h-10 w-fit items-center gap-2 rounded-lg text-base font-semibold text-accent-800 transition hover:text-accent-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300 sm:text-lg"
              >
                Let’s connect
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </details>
      </div>
    </section>
  );
}
