/*
 * The Scroll Timeline from my Reacteca library, adapted to this site's tokens.
 * The step you have scrolled to lights up, and each connector fills on the way to the next.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";
import MotionProvider from "./MotionProvider";
import clsx from "clsx";
import type { TimelineEntry, TimelineIcon, TimelineKind } from "@/data/profile";

const markerSpring = { type: "spring", stiffness: 420, damping: 18 } as const;

const iconProps = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "size-5",
} as const;

const icons: Record<TimelineIcon, ReactNode> = {
  work: (
    <svg {...iconProps}>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  ),
  education: (
    <svg {...iconProps}>
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
      <path d="M22 10v6" />
    </svg>
  ),
  volunteer: (
    <svg {...iconProps}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  ),
  // Lucide "telescope" (ISC licence)
  telescope: (
    <svg {...iconProps}>
      <path d="m10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44" />
      <path d="m13.56 11.747 4.332-.924" />
      <path d="m16 21-3.105-6.21" />
      <path d="M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z" />
      <path d="m6.158 8.633 1.114 4.456" />
      <path d="m8 21 3.105-6.21" />
      <circle cx="12" cy="13" r="2" />
    </svg>
  ),
};

const kindLabel: Record<TimelineKind, string> = {
  work: "Work",
  education: "Education",
  volunteer: "Volunteering",
};

interface Props {
  entries: TimelineEntry[];
  /** Where a step becomes active, as a fraction of the viewport height from its top. */
  threshold?: number;
}

function Timeline({ entries, threshold = 0.5 }: Props) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const markers = useRef<(HTMLElement | null)[]>([]);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const listRef = useRef<HTMLOListElement>(null);
  const activeRef = useRef(0);

  useLayoutEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      const range = document.documentElement.scrollHeight - height;

      // The activation line sits at `threshold`, then slides to the bottom edge over the
      // last stretch of scrolling, so steps near the end of the page can still light up.
      const slide = Math.min(height * (1 - threshold), range);
      const progress =
        slide > 0 ? Math.min(Math.max(1 - (range - window.scrollY) / slide, 0), 1) : 0;
      const line = height * (threshold + (1 - threshold) * progress);

      let next = 0;
      markers.current.forEach((marker, index) => {
        if (!marker) return;
        const rect = marker.getBoundingClientRect();
        if (rect.top + rect.height / 2 <= line) next = index;
      });

      // Each connector fills up to the line, so it reaches a marker just as that step lights up.
      fills.current.forEach((fill) => {
        const track = fill?.parentElement;
        if (!fill || !track) return;
        const rect = track.getBoundingClientRect();
        const amount = Math.min(Math.max((line - rect.top) / rect.height, 0), 1);
        fill.style.transform = `scaleY(${amount})`;
      });

      if (next !== activeRef.current) {
        activeRef.current = next;
        setActive(next);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    if (listRef.current) observer.observe(listRef.current);
    update();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [threshold, entries.length]);

  return (
    <ol ref={listRef} className="flex w-full flex-col">
      {entries.map((entry, index) => {
        const isActive = index === active;
        const reached = index <= active;

        return (
          <li
            // A static, ordered list, so the position is a stable key.
            key={index}
            aria-current={isActive ? "step" : undefined}
            className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0 md:gap-x-7 md:pb-16"
          >
            <m.span
              ref={(node) => {
                markers.current[index] = node;
              }}
              initial={false}
              animate={{ scale: isActive && !reduceMotion ? 1.12 : 1 }}
              transition={markerSpring}
              className={clsx(
                "flex size-10 items-center justify-center rounded-full transition-colors duration-300 [&_svg]:transition-opacity [&_svg]:duration-300",
                // Icons always get a solid colour and are faded as a whole with opacity.
                // A translucent stroke colour would double up where strokes cross or
                // meet, which shows as brighter seams.
                reached
                  ? "bg-[var(--sec)] text-[var(--background)]"
                  : "bg-[var(--accent)] text-[var(--white)] [&_svg]:opacity-60",
              )}
              role="img"
              aria-label={kindLabel[entry.kind]}
            >
              {icons[entry.icon ?? entry.kind]}
            </m.span>

            {index < entries.length - 1 && (
              // Runs from just under this marker to just above the next one.
              <span
                aria-hidden
                className="absolute top-12 bottom-2 left-5 w-1 -translate-x-1/2 overflow-hidden rounded-full bg-[var(--surface-3)]"
              >
                <span
                  ref={(node) => {
                    fills.current[index] = node;
                  }}
                  // Empty until the first measurement, so it never flashes full before hydration
                  style={{ transform: "scaleY(0)" }}
                  className="block size-full origin-top rounded-full bg-[var(--sec)]"
                />
              </span>
            )}

            <div className="pt-2.5">
              <p
                className={clsx(
                  "text-sm font-medium tracking-wide uppercase tabular-nums transition-colors duration-300",
                  isActive ? "text-[var(--sec)]" : "text-[var(--white-icon)]",
                )}
              >
                {entry.dates}
              </p>
              <h4
                className={clsx(
                  "mt-2 text-xl md:text-2xl font-semibold tracking-[-0.02em] transition-colors duration-300",
                  isActive ? "text-[var(--white)]" : "text-[var(--white-icon)]",
                )}
              >
                {entry.title}
              </h4>
              <p className="mt-1 text-sm text-[var(--white-icon)]">{entry.place}</p>
              <p
                className={clsx(
                  "mt-3 max-w-prose text-base leading-relaxed transition-colors duration-300",
                  isActive ? "text-[var(--white)]" : "text-[var(--white-icon)]",
                )}
              >
                {entry.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const ExperienceTimeline = (props: Props) => (
  <MotionProvider>
    <Timeline {...props} />
  </MotionProvider>
);

export default ExperienceTimeline;
