"use client";

import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Code2,
  Download,
  Layers,
  MapPin,
  Rocket,
} from "lucide-react";
import ContactIcon from "@/components/ContactIcon";
import ProfilePortrait from "@/components/ProfilePortrait";
import TechnologyLogo from "@/components/TechnologyLogo";
import { HERO_TECHNOLOGIES } from "@/data/technologies";
import {
  PROFILE_DATA,
  PROFILE_SOCIAL_LINKS,
} from "@/data/portfolio";

const ENTRANCE_EASE = [0.22, 1, 0.36, 1] as const;

interface HeroProps {
  profileImageSrc?: string;
  profile?: typeof PROFILE_DATA;
  technologies?: typeof HERO_TECHNOLOGIES;
}

export default function Hero({ profileImageSrc, profile = PROFILE_DATA, technologies = HERO_TECHNOLOGIES }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const nameParts = profile.name.split(" ");
  const familyName = nameParts.pop() ?? profile.name;
  const givenNames = nameParts.join(" ");
  const reveal: Variants = {
    hidden: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.55,
        ease: ENTRANCE_EASE,
      },
    },
  };
  const stagger: Variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : 0.06,
        staggerChildren: reduceMotion ? 0 : 0.09,
      },
    },
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="home"
        className="hero-section relative isolate overflow-hidden border-t-0 pb-0"
      >
        <div
          aria-hidden="true"
          className="hero-dot-pattern hero-dot-pattern--left pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hero-dot-pattern hero-dot-pattern--right pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hero-glow pointer-events-none absolute -right-48 -top-40 -z-10 h-[42rem] w-[42rem] rounded-full"
        />
        <div
          aria-hidden="true"
          className="hero-glow pointer-events-none absolute -bottom-64 left-0 -z-10 h-[34rem] w-[34rem] rounded-full"
        />

        <div className="portfolio-container relative z-10 max-w-[74rem] pb-8 pt-8 sm:pb-6 sm:pt-10 lg:pb-2 lg:pt-10">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-12">
            <motion.div
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              variants={stagger}
              className="lg:col-span-7 lg:pl-6"
            >
              <motion.div
                variants={reveal}
                className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-accent-500/35 bg-accent-500/[0.07] px-3.5 py-1.5 text-xs font-medium tracking-wide text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:text-sm"
              >
                <span
                  aria-hidden="true"
                  className="relative flex h-2 w-2 items-center justify-center"
                >
                  <span className="absolute h-full w-full animate-ping rounded-full bg-accent-400/45 motion-reduce:animate-none" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-accent-400" />
                </span>
                Available for Opportunities
                <Activity
                  aria-hidden="true"
                  className="ml-1 h-5 w-5 text-accent-300"
                />
              </motion.div>

              <motion.p
                variants={reveal}
                className="mb-0 text-sm font-semibold tracking-[0.34em] text-accent-300 sm:text-base"
              >
                HELLO, I&apos;M
              </motion.p>

              <motion.h1
                variants={reveal}
                className="max-w-3xl font-display text-[clamp(2.75rem,13.7vw,3.2rem)] font-bold uppercase leading-[0.85] tracking-[-0.065em] text-foreground sm:text-[4.2rem] lg:text-[4rem] xl:text-[4.3rem]"
              >
                <span className="block">{givenNames}</span>
                <span className="hero-title-accent block">{familyName}</span>
              </motion.h1>

              <motion.h2
                variants={reveal}
                className="mt-2 max-w-[37rem] text-balance font-display text-xl font-semibold leading-tight tracking-[-0.035em] text-foreground sm:text-[1.65rem] lg:text-[1.8rem]"
              >
                Building{" "}
                <span className="text-accent-400">
                  Digital Experiences
                </span>{" "}
                That Matter.
              </motion.h2>

              <motion.p
                variants={reveal}
                className="relative mt-2 inline-flex flex-wrap items-center gap-x-3 gap-y-1 pb-3 text-sm font-medium tracking-wide text-muted-foreground sm:text-base"
              >
                <Code2
                  aria-hidden="true"
                  className="h-4 w-4 text-accent-400"
                />
                Mobile App Developer{" "}
                <span aria-hidden="true" className="mx-1.5 text-accent-400">
                  |
                </span>
                Full-Stack Software Engineer
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-0.5 w-16 rounded-full bg-accent-400 shadow-[0_0_14px_rgba(0,213,213,0.6)]"
                />
              </motion.p>

              <motion.p
                variants={reveal}
                className="mt-3 max-w-[35rem] text-[15px] leading-[1.4] text-muted-foreground sm:text-base"
              >
                {profile.heroSummary}
              </motion.p>

              <motion.div
                variants={reveal}
                className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-muted-foreground"
              >
                <span className="inline-flex items-center gap-1.5 text-accent-300">
                  <MapPin aria-hidden="true" className="h-4 w-4" />
                  {profile.location}
                </span>
                <span aria-hidden="true" className="text-accent-400/70">
                  •
                </span>
                <span>Open to opportunities</span>
              </motion.div>

              <motion.div
                variants={reveal}
                className="mt-4 flex flex-wrap items-center gap-3"
              >
                <motion.a
                  href="#projects"
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  className="inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full bg-accent-400 px-5 py-2.5 text-sm font-semibold text-[#03121c] shadow-[0_8px_28px_rgba(0,213,213,0.22)] transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-page sm:text-base"
                >
                  <Rocket aria-hidden="true" className="h-4 w-4" />
                  View My Projects
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </motion.a>
                <motion.a
                  href={profile.cvPath}
                  download
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  className="inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border border-accent-400/70 bg-transparent px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-accent-400/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-page sm:text-base"
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download CV
                </motion.a>
              </motion.div>

              <motion.div
                variants={reveal}
                className="mt-2 flex flex-wrap items-center gap-3"
              >
                <nav aria-label="Social profiles" className="flex items-center gap-2">
                  {PROFILE_SOCIAL_LINKS.map((item) => {
                    const external = /^https?:\/\//i.test(item.href);

                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        aria-label={`${item.label}${item.id === "email" ? ` ${item.value ?? profile.email}` : ""}${external ? " (opens in a new tab)" : ""}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-accent-400/50 bg-surface/85 text-foreground transition hover:border-accent-400 hover:bg-accent-400/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                      >
                        <ContactIcon
                          icon={item.icon}
                          className="h-[18px] w-[18px]"
                        />
                      </a>
                    );
                  })}
                </nav>
                <span
                  aria-hidden="true"
                  className="h-7 w-px bg-accent-400/40"
                />
                <a
                  href="#contact-me"
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-300 transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                >
                  Let&apos;s Connect
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </motion.div>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 0.7,
                delay: reduceMotion ? 0 : 0.12,
                ease: ENTRANCE_EASE,
              }}
              className="mx-auto w-full max-w-[31rem] lg:col-span-5 lg:max-w-none lg:-mt-7 xl:w-[29.5rem] xl:-translate-x-12"
            >
              <div className="hero-portrait-wrap relative mx-auto aspect-square w-full max-w-[31rem]">
                <div
                  aria-hidden="true"
                  className="hero-portrait-halo pointer-events-none absolute inset-[10%] rounded-full"
                />
                <motion.div
                  aria-hidden="true"
                  className="hero-orbit hero-orbit--outer"
                  animate={reduceMotion ? undefined : { rotate: 360 }}
                  transition={{
                    duration: 52,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="hero-orbit hero-orbit--ticks"
                />
                <motion.div
                  aria-hidden="true"
                  className="hero-orbit hero-orbit--inner"
                  animate={reduceMotion ? undefined : { rotate: -360 }}
                  transition={{
                    duration: 38,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />

                <div className="pointer-events-none absolute bottom-0 left-1/2 top-[-9%] z-10 w-[80%] -translate-x-1/2">
                  <ProfilePortrait
                    src={profileImageSrc}
                    alt={profile.name}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="hero-tech-strip mx-auto w-[calc(100%-2rem)] max-w-[74rem] rounded-[1.65rem] border">
          <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-6">
            <div className="flex shrink-0 items-center justify-center gap-3 sm:justify-start sm:border-r sm:border-accent-400/50 sm:pr-5">
              <Layers
                aria-hidden="true"
                className="h-7 w-7 shrink-0 text-accent-400"
              />
              <p className="text-center text-sm font-semibold leading-tight text-foreground sm:text-left">
                Tech Stack
                <span className="mt-1 block text-[10px] font-normal text-muted-foreground">
                  Technologies I Work With
                </span>
              </p>
            </div>
            <div
              aria-label="Technology stack"
              className="hero-tech-marquee"
              role="region"
              tabIndex={0}
            >
              <div className="hero-tech-marquee__track flex w-max flex-nowrap items-center">
                {[0, 1].map((copy) => (
                  <ul
                    aria-hidden={copy === 1}
                    className="hero-tech-marquee__group m-0 flex shrink-0 list-none flex-nowrap items-center gap-2 p-0 pr-2"
                    key={copy}
                  >
                    {technologies.filter((technology) => technology.inTechStackStrip).map((technology) => (
                      <li
                        key={technology.id}
                        className="hero-tech-badge inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-medium transition sm:text-[13px]"
                      >
                        <TechnologyLogo
                          logo={technology.logo}
                          variant="ticker"
                        />
                        {technology.name}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom relative mx-auto h-[4.5rem] max-w-[1440px]">
          <svg
            aria-hidden="true"
            className="hero-bottom-wave pointer-events-none absolute inset-0 h-full w-full"
            preserveAspectRatio="none"
            viewBox="0 0 1365 90"
          >
            <path
              d="M0 34 C150 34 145 84 320 78 S520 22 665 34 S820 83 970 75 S1150 23 1365 34"
              fill="none"
              stroke="var(--hero-wave)"
              strokeWidth="2"
            />
            <path
              d="M0 42 C150 42 150 91 325 86 S520 31 665 42 S820 91 970 83 S1150 31 1365 42"
              fill="none"
              stroke="var(--hero-ring-soft)"
              strokeWidth="10"
            />
          </svg>
          <a
            href="#about"
            className="absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-semibold text-accent-700 shadow-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300"
          >
            <ArrowDown aria-hidden="true" className="h-4 w-4" />
            Scroll Down
            <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
          <a
            href="#home"
            aria-label="Back to top"
            title="Back to top"
            className="absolute bottom-1 right-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-accent-400/75 bg-surface/90 text-accent-700 shadow-sm transition hover:bg-accent-400/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300 sm:right-6"
          >
            <ArrowUp aria-hidden="true" className="h-5 w-5" />
          </a>
        </div>
      </section>
    </MotionConfig>
  );
}
