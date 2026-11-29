"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import { Code2, Download, Menu, Moon, Sun, X } from "lucide-react";
import { NAV_LINKS, PROFILE_DATA } from "@/data/portfolio";

interface NavbarProps {
  profile?: typeof PROFILE_DATA;
}

const NAV_EASE = [0.22, 1, 0.36, 1] as const;

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
}

function ThemeToggleButton({
  onToggle,
  mobile = false,
}: {
  onToggle: () => void;
  mobile?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Toggle color theme"
      title="Switch between light and dark mode"
      className={
        mobile
          ? "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-accent-500/30 bg-surface px-3.5 py-2 text-sm font-semibold tracking-normal text-foreground transition-colors hover:border-accent-500/60 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
          : "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-accent-500/45 bg-surface text-accent-700 transition-colors hover:border-accent-500 hover:bg-accent-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-500"
      }
    >
      <Sun aria-hidden="true" className="hidden h-4 w-4 dark:block" />
      <Moon aria-hidden="true" className="h-4 w-4 dark:hidden" />
      {mobile && "Light / dark mode"}
    </button>
  );
}

export default function Navbar({ profile = PROFILE_DATA }: NavbarProps) {
  const reduceMotion = useReducedMotion();
  const CV_HREF = profile.cvPath;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#home");
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document
      .querySelector<HTMLAnchorElement>("#mobile-navigation a[href]")
      ?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) =>
      document.getElementById(link.href.slice(1))
    )
      .filter((section): section is HTMLElement => section !== null)
      .sort((first, second) => first.offsetTop - second.offsetTop);

    let animationFrame = 0;
    const updateActiveSection = () => {
      if (animationFrame) return;

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        const headerHeight =
          document.querySelector("header")?.getBoundingClientRect().height ?? 0;
        const activationLine = headerHeight + window.innerHeight * 0.2;
        let currentSectionId = sections[0]?.id;

        for (const section of sections) {
          if (section.getBoundingClientRect().top > activationLine) break;
          currentSectionId = section.id;
        }

        if (currentSectionId) {
          const nextActiveHref = `#${currentSectionId}`;
          setActiveHref((currentHref) =>
            currentHref === nextActiveHref ? currentHref : nextActiveHref
          );
        }
      });
    };

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    updateActiveSection();

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    window.setTimeout(() => mobileMenuButtonRef.current?.focus(), 0);
  };

  const handleNavigationClick = (
    href: string,
    closeMenu = false,
    event?: MouseEvent<HTMLAnchorElement>
  ) => {
    setActiveHref(href);
    if (closeMenu) {
      event?.preventDefault();
      closeMobileMenu();
      window.setTimeout(() => {
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        if (window.location.hash !== href) {
          window.history.pushState(null, "", href);
        }
        target.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      }, 0);
    }
  };

  const toggleTheme = () => {
    const currentTheme = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);

    try {
      window.localStorage.setItem("portfolio-theme", nextTheme);
    } catch (error) {
      console.error("Could not save the selected portfolio theme.", error);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <header
        className="sticky top-0 z-50 border-b border-transparent bg-transparent px-3 pt-3"
        onKeyDown={(event) => {
          if (event.key === "Escape" && mobileMenuOpen) closeMobileMenu();
        }}
      >
        <div className="navbar-glass mx-auto flex h-[60px] w-full max-w-[1170px] items-center justify-between gap-3 rounded-full border px-4 backdrop-blur-2xl sm:px-5 lg:px-6">
          <a
            href="#home"
            aria-label="Gebre.dev home"
            className="group flex min-h-11 shrink-0 items-center gap-2.5 text-foreground"
          >
            <Code2
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-accent-500 transition group-hover:drop-shadow-[0_0_7px_rgba(0,216,200,0.65)]"
            />
            <span className="whitespace-nowrap text-base font-bold tracking-normal text-foreground transition sm:text-lg">
              Gebre<span className="text-accent-500">.dev</span>
            </span>
          </a>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-4 xl:flex xl:gap-6"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavigationClick(link.href)}
                aria-current={
                  activeHref === link.href ? "location" : undefined
                }
                className={`relative inline-flex min-h-11 items-center whitespace-nowrap text-[13px] font-medium tracking-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 xl:text-sm ${
                  activeHref === link.href
                    ? "text-accent-700 dark:text-accent-500"
                    : "text-slate-600 hover:text-accent-700 dark:text-slate-400 dark:hover:text-accent-500"
                }`}
              >
                {link.label}
                {activeHref === link.href && (
                  <motion.span
                    layoutId="active-navigation-indicator"
                    aria-hidden="true"
                    transition={{
                      duration: reduceMotion ? 0 : 0.22,
                      ease: NAV_EASE,
                    }}
                    className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-accent-500"
                  />
                )}
              </a>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <a
              href={CV_HREF}
              download
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent-500 px-4 py-2 text-sm font-semibold text-[#03121c] shadow-[0_0_20px_rgba(0,213,213,0.24)] transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              Download CV
            </a>
            <ThemeToggleButton onToggle={toggleTheme} />
          </div>

          <button
            type="button"
            ref={mobileMenuButtonRef}
            onClick={() => setMobileMenuOpen((previous) => !previous)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? "mobile-navigation" : undefined}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-accent-500/30 bg-surface text-accent-700 transition-colors hover:border-accent-500/60 hover:bg-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 xl:hidden dark:text-accent-500"
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" className="h-5 w-5" />
            ) : (
              <Menu aria-hidden="true" className="h-5 w-5" />
            )}
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              key="mobile-navigation"
              className="fixed inset-0 z-[60] overflow-hidden xl:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={closeMobileMenu}
                className="absolute inset-0 cursor-default bg-black/65"
              />
              <motion.div
                id="mobile-navigation"
                initial={reduceMotion ? false : { x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{
                  duration: reduceMotion ? 0 : 0.24,
                  ease: NAV_EASE,
                }}
                className="absolute inset-y-0 right-0 top-[4.5rem] w-[min(88vw,24rem)] overflow-y-auto border-l border-accent-500/20 bg-surface p-5 shadow-2xl shadow-black/40"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-semibold tracking-normal text-accent-700 dark:text-accent-500">
                    Navigation
                  </p>
                  <button
                    type="button"
                    onClick={closeMobileMenu}
                    aria-label="Close navigation menu"
                    className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-accent-500/25 text-accent-700 transition-colors hover:border-accent-500/60 hover:bg-accent-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-500"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-1"
                >
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(event) =>
                        handleNavigationClick(link.href, true, event)
                      }
                      aria-current={
                        activeHref === link.href ? "location" : undefined
                      }
                      className={`flex min-h-12 items-center rounded-lg border-l-2 px-4 text-sm font-medium tracking-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
                        activeHref === link.href
                          ? "border-accent-500 bg-accent-500/10 text-accent-700 dark:text-accent-500"
                          : "border-transparent text-slate-700 hover:bg-surface-soft hover:text-accent-700 dark:text-slate-300 dark:hover:text-accent-500"
                      }`}
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href={CV_HREF}
                    download
                    onClick={closeMobileMenu}
                    className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent-500 px-3.5 py-2 text-sm font-semibold text-[#03121c] transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    <Download aria-hidden="true" className="h-4 w-4" />
                    Download CV
                  </a>
                  <ThemeToggleButton onToggle={toggleTheme} mobile />
                </nav>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </MotionConfig>
  );
}
