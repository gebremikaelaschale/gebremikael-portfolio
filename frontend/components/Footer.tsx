import { Code2, Mail, MapPin, Phone } from "lucide-react";
import ContactIcon from "@/components/ContactIcon";
import {
  NAV_LINKS,
  PROFILE_DATA,
  PROFILE_SOCIAL_LINKS,
} from "@/data/portfolio";

export default async function Footer() {
  "use cache";

  const year = new Date().getFullYear();
  const phoneNumber = PROFILE_DATA.phone.replace(/\s+/g, "");
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PROFILE_DATA.location)}`;

  return (
    <footer className="border-t border-line bg-footer pt-12 pb-[calc(3rem+env(safe-area-inset-bottom))] text-slate-700 dark:text-slate-300">
      <div className="portfolio-container pl-[max(0px,env(safe-area-inset-left))] pr-[max(0px,env(safe-area-inset-right))]">
        <div className="grid min-w-0 grid-cols-1 gap-8 border-b border-[#00d8c8]/20 pb-10 md:grid-cols-3 lg:gap-10">
          <section aria-label="About Gebremikael" className="min-w-0">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00d8c8]/25 bg-[#00d8c8]/10 text-[#00d8c8]">
                <Code2 aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="min-w-0 break-words text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
                {PROFILE_DATA.fullName}
              </p>
            </div>
            <p className="mt-4 min-w-0 break-words text-sm leading-relaxed font-medium text-slate-700 dark:text-slate-300 sm:text-[15px]">
              {PROFILE_DATA.roleLabel}
            </p>
            <p className="mt-1 min-w-0 max-w-sm break-words text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Building scalable mobile applications and modern web solutions.
            </p>

            <nav
              aria-label="Social profiles"
              className="mt-5 flex min-w-0 flex-wrap items-center gap-2"
            >
              {PROFILE_SOCIAL_LINKS.map((item) => {
                const external = /^https?:\/\//i.test(item.href);

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-label={`${item.label}${item.id === "email" ? ` ${item.value ?? PROFILE_DATA.email}` : ""}${external ? " (opens in a new tab)" : ""}`}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent-500/50 bg-surface transition hover:border-accent-500 hover:bg-accent-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
                  >
                    <ContactIcon
                      icon={item.icon}
                      className="h-[18px] w-[18px]"
                    />
                  </a>
                );
              })}
            </nav>
          </section>

          <nav aria-label="Footer navigation" className="min-w-0">
            <h2 className="mb-4 text-sm font-semibold tracking-wider text-[#008f86] dark:text-[#00d8c8]">
              NAVIGATION
            </h2>
            <ul className="space-y-2.5 sm:space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-sm text-slate-700 transition-colors hover:text-[#008f86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d8c8] dark:text-slate-300 dark:hover:text-[#00d8c8] sm:text-[15px]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <section
            aria-labelledby="footer-contact-heading"
            className="min-w-0"
          >
            <h2
              id="footer-contact-heading"
              className="mb-4 text-sm font-semibold tracking-wider text-[#008f86] dark:text-[#00d8c8]"
            >
              CONTACT INFO
            </h2>
            <ul className="space-y-2.5 sm:space-y-3">
              <li>
                <a
                  href={`mailto:${PROFILE_DATA.email}`}
                  className="inline-flex min-h-11 min-w-0 items-center gap-3 text-sm transition-colors hover:text-[#008f86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d8c8] dark:hover:text-[#00d8c8] sm:text-[15px]"
                >
                  <Mail
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#008f86] dark:text-[#00d8c8]"
                  />
                  <span className="min-w-0 break-all">{PROFILE_DATA.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={`tel:${phoneNumber}`}
                  className="inline-flex min-h-11 min-w-0 items-center gap-3 text-sm transition-colors hover:text-[#008f86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d8c8] dark:hover:text-[#00d8c8] sm:text-[15px]"
                >
                  <Phone
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#008f86] dark:text-[#00d8c8]"
                  />
                  <span>{phoneNumber}</span>
                </a>
              </li>
              <li>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 min-w-0 items-center gap-3 text-sm transition-colors hover:text-[#008f86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d8c8] dark:hover:text-[#00d8c8] sm:text-[15px]"
                >
                  <MapPin
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#008f86] dark:text-[#00d8c8]"
                  />
                  <span className="min-w-0 break-words">{PROFILE_DATA.location}</span>
                </a>
              </li>
            </ul>
          </section>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-xs sm:flex-row sm:text-sm">
          <p className="min-w-0 break-words text-center sm:text-left">
            &copy; {year} {PROFILE_DATA.fullName}. All rights reserved.
          </p>
          <a
            href="#home"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold text-[#008f86] transition-colors hover:text-[#00796f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00d8c8] dark:text-[#00d8c8] dark:hover:text-white"
          >
            Back to Top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
