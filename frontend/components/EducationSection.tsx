"use client";

import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Award,
  CalendarDays,
  ExternalLink,
  FileImage,
  FileText,
  GraduationCap,
  MapPin,
} from "lucide-react";
import {
  EDUCATION_LIST,
  PRIOR_EDUCATION,
  PRIOR_EDUCATION_MEDIA,
  type PriorEducationMediaSet,
} from "@/data/portfolio";
import { CERTIFICATES, type CertificateItem } from "@/data/certificates";
import EducationDetailsDialog, {
  UniversityLogo,
} from "@/components/EducationDetailsDialog";
import EducationPhotoDialog from "@/components/EducationPhotoDialog";
import CertificateDetailsDialog from "@/components/CertificateDetailsDialog";
import SectionHeading from "@/components/SectionHeading";

function CertificateCard({ certificate }: { certificate: CertificateItem }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const restoreFocus = useCallback(() => buttonRef.current?.focus(), []);

  return (
    <>
      <article className="section-card p-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-700 dark:text-accent-300">
          <Award className="h-5 w-5" aria-hidden="true" />
        </div>
        <h4 className="mt-4 text-lg font-semibold text-slate-950 dark:text-white">
          {certificate.title}
        </h4>
        <p className="mt-1 text-sm font-medium text-accent-700 dark:text-accent-300">
          {certificate.issuer}
        </p>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {certificate.note}
        </p>

        {certificate.image && (
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-accent-500/35 bg-accent-500/[0.07] px-3.5 py-2 text-sm font-semibold text-accent-800 transition hover:border-accent-500/70 hover:bg-accent-500/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300"
          >
            <FileImage aria-hidden="true" className="h-4 w-4" />
            View certificate
          </button>
        )}

        {!certificate.image && certificate.document && (
          <a
            href={certificate.document.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-accent-500/35 bg-accent-500/[0.07] px-3.5 py-2 text-sm font-semibold text-accent-800 transition hover:border-accent-500/70 hover:bg-accent-500/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300"
          >
            <FileText aria-hidden="true" className="h-4 w-4" />
            {certificate.document.label}
            <ExternalLink aria-hidden="true" className="h-4 w-4" />
          </a>
        )}
      </article>
      <CertificateDetailsDialog
        certificate={open ? certificate : null}
        onClose={close}
        onExitComplete={restoreFocus}
      />
    </>
  );
}

function EducationPhotoButton({
  mediaSet,
}: {
  mediaSet: PriorEducationMediaSet;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const restoreFocus = useCallback(() => buttonRef.current?.focus(), []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-accent-500/35 bg-accent-500/[0.07] px-3.5 py-2 text-sm font-semibold text-accent-800 transition hover:border-accent-500/70 hover:bg-accent-500/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 dark:text-accent-300"
      >
        <FileImage aria-hidden="true" className="h-4 w-4" />
        {mediaSet.buttonLabel}
      </button>
      <EducationPhotoDialog
        open={open}
        title={mediaSet.dialogTitle}
        photos={mediaSet.photos}
        onClose={close}
        onExitComplete={restoreFocus}
      />
    </>
  );
}

export default function EducationSection() {
  const reduceMotion = useReducedMotion();
  const [showCertificates, setShowCertificates] = useState(false);
  const [showAcademicDetails, setShowAcademicDetails] = useState(false);
  const detailsButtonRef = useRef<HTMLButtonElement>(null);
  const university = EDUCATION_LIST[0];

  const closeAcademicDetails = useCallback(
    () => setShowAcademicDetails(false),
    []
  );
  const restoreDetailsButtonFocus = useCallback(
    () => detailsButtonRef.current?.focus(),
    []
  );

  return (
    <section id="education" className="portfolio-section education-section">
      <div className="portfolio-container">
        <motion.div
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease: "easeOut" }}
        >
          <SectionHeading
            eyebrow="EDUCATION"
            title="Academic journey"
            description="A record of my university studies and earlier education."
            action={
              <button
                type="button"
                onClick={() => setShowCertificates((previous) => !previous)}
                aria-expanded={showCertificates}
                aria-controls="certificates"
                className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-xl border border-accent-500/40 bg-surface px-4 py-2.5 text-sm font-semibold text-accent-800 transition hover:bg-accent-500 hover:text-white motion-safe:hover:-translate-y-0.5 dark:text-accent-300 dark:hover:text-slate-950"
              >
                <Award className="h-4 w-4" aria-hidden="true" />
                {showCertificates ? "Hide certificates" : "View certificates"}
              </button>
            }
          />
        </motion.div>

        <motion.article
          initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease: "easeOut" }}
          className="section-card relative overflow-hidden p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-accent-400 to-transparent"
          />

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <UniversityLogo />

            <div className="min-w-0 flex-1">
              <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-400">
                    University education
                  </p>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                    {university.institution}
                  </h3>
                  <p className="mt-2 text-base font-semibold leading-relaxed text-slate-700 dark:text-slate-200 sm:text-lg">
                    {university.degree}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {university.college} · {university.department}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-accent-500/25 bg-accent-500/[0.08] px-3.5 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <CalendarDays
                      aria-hidden="true"
                      className="h-4 w-4 text-accent-400"
                    />
                    {university.period}
                  </span>
                  <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-accent-500/25 bg-accent-500/[0.08] px-3.5 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <MapPin
                      aria-hidden="true"
                      className="h-4 w-4 text-accent-400"
                    />
                    {university.location}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface-soft/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    CGPA
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-950 dark:text-white">
                    {university.cgpa}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-surface-soft/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    National Exit Exam
                  </p>
                  <p className="mt-1 text-xl font-bold text-slate-950 dark:text-white">
                    {university.nationalExitExam}
                  </p>
                </div>
              </div>

              <button
                ref={detailsButtonRef}
                type="button"
                onClick={() => setShowAcademicDetails((previous) => !previous)}
                aria-expanded={showAcademicDetails}
                aria-haspopup="dialog"
                className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent-500 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_8px_24px_rgba(0,216,200,0.16)] transition hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                {showAcademicDetails
                  ? "University Details Open"
                  : "Explore Full University Details"}
              </button>
            </div>
          </div>
        </motion.article>

        <EducationDetailsDialog
          open={showAcademicDetails}
          education={university}
          onClose={closeAcademicDetails}
          onExitComplete={restoreDetailsButtonFocus}
        />

        <div className="mt-12">
          <h3 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-2xl">
            Earlier education
          </h3>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {PRIOR_EDUCATION.map((record, index) => {
              const mediaSet = PRIOR_EDUCATION_MEDIA[record.id];

              return (
                <motion.article
                  key={record.id}
                  initial={
                    reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }
                  }
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.38,
                    delay: reduceMotion ? 0 : index * 0.07,
                    ease: "easeOut",
                  }}
                  className="section-card p-6 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-500/30 bg-accent-500/10 text-accent-400">
                      <GraduationCap
                        aria-hidden="true"
                        className="h-5 w-5"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="text-lg font-semibold text-slate-950 dark:text-white">
                        {record.title}
                      </h4>
                      <p className="mt-1 font-medium text-accent-700 dark:text-accent-300">
                        {record.institution}
                      </p>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                        <MapPin
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-accent-400"
                        />
                        {record.location}
                      </p>
                      {mediaSet && <EducationPhotoButton mediaSet={mediaSet} />}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        <div
          id="certificates"
          className={
            showCertificates ? "mt-10 border-t border-line pt-8" : "hidden"
          }
        >
          <h3 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
            Certificates
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
            {CERTIFICATES.map((certificate) => (
              <CertificateCard key={certificate.id} certificate={certificate} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
