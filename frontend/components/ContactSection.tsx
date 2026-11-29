"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Send } from "lucide-react";
import ContactIcon from "@/components/ContactIcon";
import { CONTACT_ITEMS, type ContactItem } from "@/data/portfolio";
import SectionHeading from "@/components/SectionHeading";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

interface FormNotice {
  type: "error" | "info";
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(formData: FormState): FormErrors {
  const errors: FormErrors = {};

  if (formData.name.trim().length < 2) {
    errors.name = "Enter your full name (at least 2 characters).";
  }

  const email = formData.email.trim();
  if (!email) {
    errors.email = "Enter your email address.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address, such as name@example.com.";
  }

  if (formData.subject.trim().length < 3) {
    errors.subject = "Enter a subject (at least 3 characters).";
  }

  if (formData.message.trim().length < 10) {
    errors.message = "Enter a message of at least 10 characters.";
  }

  return errors;
}

export default function ContactSection() {
  const reduceMotion = useReducedMotion();
  const configuredContactItems = CONTACT_ITEMS.filter(
    (item): item is ContactItem & { href: string } =>
      typeof item.href === "string" && item.href.trim().length > 0
  );
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState<FormNotice | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
    setNotice(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateForm(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setNotice({
        type: "error",
        message: "Please correct the highlighted fields and try again.",
      });
      return;
    }

    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();
    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setNotice({
          type: "error",
          message:
            body?.error || "Your message could not be sent. Please try again.",
        });
        return;
      }
      setFormData(INITIAL_FORM);
      setNotice({
        type: "info",
        message: "Thank you. Your message was sent successfully.",
      });
    } catch {
      setNotice({
        type: "error",
        message: "Your message could not be sent. Check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact-me" className="portfolio-section relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-8 -z-10 h-80 w-80 rounded-full bg-accent-500/5 blur-3xl"
      />
      <div className="portfolio-container">
        <motion.div
          initial={
            reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
          }
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
        >
          <SectionHeading
            eyebrow="GET IN TOUCH"
            eyebrowClassName="text-[#008f86] dark:text-[#00d8c8]"
            title="Let's Work Together"
            description="Available for freelance projects, full-time roles, and technical collaborations—reach out to start a conversation."
          />
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 space-y-4 lg:col-span-4">
            <nav
              aria-label="Contact and social links"
              className="grid grid-cols-2 gap-3 sm:gap-4"
            >
              {configuredContactItems.map((item, index) => {
                const external = /^https?:\/\//i.test(item.href);

                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    initial={
                      reduceMotion
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 14 }
                    }
                    whileInView={
                      reduceMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.4,
                      delay: reduceMotion ? 0 : index * 0.05,
                    }}
                    aria-label={
                      item.value
                        ? `${item.label}: ${item.value}`
                        : `${item.label}${external ? " (opens in a new tab)" : ""}`
                    }
                    className="section-card group flex min-h-20 min-w-0 items-center gap-2.5 p-3 transition duration-300 motion-safe:hover:-translate-y-0.5 hover:border-accent-500/50 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 sm:gap-3 sm:p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-700 transition group-hover:bg-accent-500 group-hover:text-white dark:text-accent-300 dark:group-hover:text-slate-950">
                      <ContactIcon icon={item.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words text-sm font-semibold text-slate-950 dark:text-white">
                        {item.label}
                      </span>
                      {item.value && (
                        <span className="mt-0.5 block break-all text-xs leading-tight text-slate-600 dark:text-slate-300">
                          {item.value}
                        </span>
                      )}
                    </span>
                  </motion.a>
                );
              })}
            </nav>
          </div>

          <motion.div
            initial={
              reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
            }
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              delay: reduceMotion ? 0 : 0.1,
              ease: "easeOut",
            }}
            className="min-w-0 lg:col-span-8"
          >
            <form
              noValidate
              onSubmit={handleSubmit}
              className="section-card min-w-0 p-6 shadow-xl shadow-slate-950/5 dark:shadow-black/15 sm:p-8 lg:p-10"
            >
              <div className="mb-7">
                <h3 className="text-xl font-semibold text-slate-950 dark:text-white sm:text-2xl">
                  Send a message
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Fill in the details below and send your message directly.
                </p>
              </div>

              {notice && (
                <div
                  role={notice.type === "error" ? "alert" : "status"}
                  aria-live={notice.type === "error" ? "assertive" : "polite"}
                  className={`mb-5 rounded-xl border p-4 text-sm leading-relaxed sm:text-base ${
                    notice.type === "error"
                      ? "border-red-500/35 bg-red-500/5 text-red-700 dark:text-red-300"
                      : "border-accent-500/35 bg-accent-500/10 text-accent-800 dark:text-accent-300"
                  }`}
                >
                  {notice.message}
                </div>
              )}

              <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="min-w-0">
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-300"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    value={formData.name}
                    onChange={handleChange}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    className="mt-1.5 w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-foreground transition duration-200 ease-out focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                  />
                  {errors.name && (
                    <p
                      id="contact-name-error"
                      className="mt-1.5 text-sm text-red-700 dark:text-red-300"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-300"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    value={formData.email}
                    onChange={handleChange}
                    disabled={submitting}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    className="mt-1.5 w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-foreground transition duration-200 ease-out focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                  />
                  {errors.email && (
                    <p
                      id="contact-email-error"
                      className="mt-1.5 text-sm text-red-700 dark:text-red-300"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-300"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={150}
                  value={formData.subject}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? "contact-subject-error" : undefined
                  }
                  className="mt-1.5 w-full rounded-xl border border-line bg-page px-4 py-3 text-base text-foreground transition duration-200 ease-out focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                />
                {errors.subject && (
                  <p
                    id="contact-subject-error"
                    className="mt-1.5 text-sm text-red-700 dark:text-red-300"
                  >
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  minLength={10}
                  maxLength={4000}
                  value={formData.message}
                  onChange={handleChange}
                  disabled={submitting}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "contact-message-error" : undefined
                  }
                  className="mt-1.5 w-full resize-y rounded-xl border border-line bg-page px-4 py-3 text-base text-foreground transition duration-200 ease-out focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
                />
                {errors.message && (
                  <p
                    id="contact-message-error"
                    className="mt-1.5 text-sm text-red-700 dark:text-red-300"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <motion.button
                type="submit"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.18,
                  ease: "easeOut",
                }}
                disabled={submitting}
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-base font-semibold text-[#03121c] shadow-lg shadow-accent-500/10 transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
