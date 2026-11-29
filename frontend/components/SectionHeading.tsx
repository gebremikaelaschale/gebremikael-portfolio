import type { ReactNode } from "react";

interface SectionHeadingProps {
  eyebrow: string;
  eyebrowClassName?: string;
  title: string;
  description?: string;
  descriptionClassName?: string;
  action?: ReactNode;
}

export default function SectionHeading({
  eyebrow,
  eyebrowClassName = "text-accent-300",
  title,
  description,
  descriptionClassName = "text-base sm:text-lg",
  action,
}: SectionHeadingProps) {
  return (
    <header className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className={`text-xs font-semibold uppercase sm:text-sm ${eyebrowClassName}`}>
          {eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description && (
          <p className={`mt-4 max-w-2xl leading-relaxed text-slate-600 dark:text-slate-300 ${descriptionClassName}`}>
            {description}
          </p>
        )}
      </div>
      {action}
    </header>
  );
}
