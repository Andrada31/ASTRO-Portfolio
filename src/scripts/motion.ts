import { animate, inView, stagger } from "motion";

/*
 * Attribute-driven entrance animations for .astro markup (no React needed).
 *
 *   data-animate="fade-up"           animate this element (variants below)
 *   data-animate="reveal-words"      slide up each [data-word] inside it
 *   data-animate-stagger="0.08"      animate the direct children one after another
 *   data-animate-children="fade"     variant used for staggered children (default fade-up)
 *   data-animate-trigger="load"      play right away instead of when scrolled into view
 *   data-delay="0.2"                 seconds before starting
 *   data-duration="0.7"              seconds per element
 *
 * The starting (hidden) state comes from CSS in Layout.astro, which only applies
 * once the inline head script adds `motion-ready` to <html>. Visitors who prefer
 * reduced motion never get that class, so everything is simply shown.
 */

export const easeOut = [0.22, 1, 0.36, 1] as const;

const variants = {
  "fade-up": { opacity: [0, 1], y: [32, 0] },
  "fade-down": { opacity: [0, 1], y: [-24, 0] },
  fade: { opacity: [0, 1] },
  scale: { opacity: [0, 1], scale: [0.92, 1] },
} as const;

type VariantName = keyof typeof variants;

const variantFor = (name: string | undefined) =>
  variants[(name as VariantName) in variants ? (name as VariantName) : "fade-up"];

function play(el: HTMLElement) {
  const delay = Number(el.dataset.delay ?? 0);
  const duration = Number(el.dataset.duration ?? 0.7);

  if (el.hasAttribute("data-animate-stagger")) {
    animate(
      Array.from(el.children) as HTMLElement[],
      variantFor(el.dataset.animateChildren),
      {
        duration,
        ease: easeOut,
        delay: stagger(Number(el.dataset.animateStagger) || 0.08, {
          startDelay: delay,
        }),
      },
    );
    return;
  }

  if (el.dataset.animate === "reveal-words") {
    animate(
      el.querySelectorAll<HTMLElement>("[data-word]"),
      { y: ["110%", "0%"] },
      { duration: 0.8, ease: easeOut, delay: stagger(0.08, { startDelay: delay }) },
    );
    return;
  }

  animate(el, variantFor(el.dataset.animate), { duration, ease: easeOut, delay });
}

function init() {
  (window as Window & { __motionStarted?: boolean }).__motionStarted = true;
  if (!document.documentElement.classList.contains("motion-ready")) return;

  document
    .querySelectorAll<HTMLElement>("[data-animate], [data-animate-stagger]")
    .forEach((el) => {
      if (el.dataset.animateTrigger === "load") {
        play(el);
        return;
      }
      // Returning nothing from the callback makes it fire only once.
      inView(el, () => {
        play(el);
      }, { amount: 0.15 });
    });
}

init();
