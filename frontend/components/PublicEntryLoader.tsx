"use client";

import { useEffect, useState } from "react";
import { Code2 } from "lucide-react";

const PROGRESS_DURATION_MS = 2300;
const EXIT_DURATION_MS = 420;

export default function PublicEntryLoader() {
  const [progress, setProgress] = useState(0);
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let animationFrame = 0;
    let exitTimer = 0;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animationFrame = window.requestAnimationFrame(() => {
        setProgress(100);
        setIsClosing(true);
        exitTimer = window.setTimeout(() => setIsVisible(false), 100);
      });

      return () => {
        window.cancelAnimationFrame(animationFrame);
        window.clearTimeout(exitTimer);
      };
    }

    const startedAt = performance.now();

    const updateProgress = (now: number) => {
      const linearProgress = Math.min(
        1,
        (now - startedAt) / PROGRESS_DURATION_MS,
      );
      const easedProgress =
        linearProgress < 0.5
          ? 4 * linearProgress ** 3
          : 1 - ((-2 * linearProgress + 2) ** 3) / 2;
      const nextProgress = Math.floor(easedProgress * 100);

      setProgress(nextProgress);

      if (nextProgress < 100) {
        animationFrame = window.requestAnimationFrame(updateProgress);
        return;
      }

      setIsClosing(true);
      exitTimer = window.setTimeout(
        () => setIsVisible(false),
        EXIT_DURATION_MS,
      );
    };

    animationFrame = window.requestAnimationFrame(updateProgress);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.clearTimeout(exitTimer);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex min-h-dvh items-center justify-center overflow-hidden bg-page px-6 text-foreground transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
        isClosing
          ? "pointer-events-none -translate-y-2 opacity-0"
          : "translate-y-0 opacity-100"
      }`}
      aria-label={`Gebre.dev loading ${progress}%`}
    >
      <div className="w-full max-w-72 text-center">
        <div className="flex items-center justify-center gap-2.5">
          <Code2 aria-hidden="true" className="size-5 text-accent-400" />
          <p className="font-display text-2xl font-bold tracking-tight text-foreground">
            Gebre<span className="text-accent-400">.dev</span>
          </p>
        </div>

        <p className="mt-8 font-display text-5xl font-semibold leading-none tracking-tight text-foreground tabular-nums sm:text-6xl">
          {progress}%
        </p>

        <div
          className="mt-6 h-1.5 overflow-hidden rounded-full bg-surface-soft"
          role="progressbar"
          aria-label="Loading portfolio"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full bg-accent-400 transition-[width] duration-100 ease-linear motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
