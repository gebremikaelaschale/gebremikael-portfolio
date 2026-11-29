"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HorizontalCarouselItem {
  id: string;
  content: ReactNode;
}

interface HorizontalCarouselProps {
  label: string;
  items: HorizontalCarouselItem[];
}

export default function HorizontalCarousel({
  label,
  items,
}: HorizontalCarouselProps) {
  const reduceMotion = useReducedMotion();
  const [currentSlide, setCurrentSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemsKey = items.map((item) => item.id).join("|");

  const updateCurrentSlide = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const viewportCenter =
      track.getBoundingClientRect().left + track.clientWidth / 2;
    const slides = Array.from(track.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement,
    );
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slides.forEach((slide, index) => {
      const bounds = slide.getBoundingClientRect();
      const distance = Math.abs(bounds.left + bounds.width / 2 - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setCurrentSlide((current) =>
      current === closestIndex ? current : closestIndex,
    );
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.scrollLeft = 0;
    setCurrentSlide(0);
    const frame = window.requestAnimationFrame(updateCurrentSlide);
    const resizeObserver = new ResizeObserver(updateCurrentSlide);
    resizeObserver.observe(track);
    window.addEventListener("resize", updateCurrentSlide);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateCurrentSlide);
    };
  }, [itemsKey, updateCurrentSlide]);

  function scrollToSlide(index: number) {
    const track = trackRef.current;
    const slide = track?.children.item(index);
    if (!track || !(slide instanceof HTMLElement)) return;

    const trackLeft = track.getBoundingClientRect().left;
    track.scrollTo({
      left:
        track.scrollLeft +
        slide.getBoundingClientRect().left -
        trackLeft,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  function scrollBy(direction: -1 | 1) {
    scrollToSlide(
      Math.max(0, Math.min(items.length - 1, currentSlide + direction)),
    );
  }

  if (!items.length) return null;

  return (
    <div className="w-full min-w-0">
      {items.length > 1 && (
        <div className="mb-3 flex items-center justify-end gap-3">
          <span
            aria-live="polite"
            aria-atomic="true"
            className="text-sm tabular-nums text-muted-foreground"
          >
            {currentSlide + 1} / {items.length}
          </span>
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              aria-label={`Previous ${label} slide`}
              onClick={() => scrollBy(-1)}
              disabled={currentSlide === 0}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-200 dark:hover:text-accent-300"
            >
              <ChevronLeft aria-hidden="true" className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label={`Next ${label} slide`}
              onClick={() => scrollBy(1)}
              disabled={currentSlide === items.length - 1}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-slate-700 transition hover:border-accent-500/60 hover:text-accent-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-200 dark:hover:text-accent-300"
            >
              <ChevronRight aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
      <div
        ref={trackRef}
        onScroll={updateCurrentSlide}
        tabIndex={items.length > 1 ? 0 : undefined}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        className="flex w-full min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-smooth pb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        style={{
          scrollBehavior: reduceMotion ? "auto" : "smooth",
          WebkitOverflowScrolling: "touch",
          touchAction: "pan-x pan-y",
        }}
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${items.length}`}
            className="w-full min-w-0 shrink-0 snap-center"
          >
            {item.content}
          </div>
        ))}
      </div>
    </div>
  );
}
