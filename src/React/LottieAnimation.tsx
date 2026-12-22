import React, { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";

interface LottieAnimationProps {
  path?: string; // Optional: allow custom path, default to /transformer.json
  width?: number | string;
  height?: number | string;
  loop?: boolean;
  autoplay?: boolean;
  style?: React.CSSProperties;
}

/**
 * Counter-clockwise spin added while hovered, in degrees per second. The
 * fastest ring turns clockwise at ~20°/s, so -40 makes every ring read as
 * turning the other way. The animation itself always plays forwards: playing
 * it backwards would run its draw-in in reverse and make the rings vanish.
 */
const HOVER_SPIN = -40;
/** Outer ring radius as a fraction of the graphic's width (measured: 116 / 340). */
const RING_RADIUS = 0.345;
/** How quickly the spin eases in and out (higher = snappier). */
const EASE_RATE = 2.5;

/** ~6 hours at 60fps: long enough that the loop never visibly restarts. */
const ENDLESS_FRAMES = 60 * 60 * 60 * 6;

type Keyframe = { t: number; s?: number[]; i?: unknown; o?: unknown };
type LottieNode = Record<string, unknown> & { ty?: string; it?: LottieNode[] };

/**
 * The animation draws its rings in over the first ~110 frames, then keeps them
 * turning through trim-path offsets that change at a constant rate. Its timeline
 * is cut at frame 304, so every loop restarts from empty and the rings vanish.
 * Stretch the timeline and extend each constant-rate offset to match, so after
 * the draw-in plays once the rings keep turning and never disappear.
 */
function makeEndless(data: {
  op: number;
  layers: (LottieNode & { op: number; shapes?: LottieNode[] })[];
}) {
  const extend = (prop: { k?: unknown } | undefined) => {
    const keys = prop?.k;
    if (!Array.isArray(keys) || keys.length < 2) return;
    const first = keys[0] as Keyframe;
    const last = keys[keys.length - 1] as Keyframe;
    const v0 = first.s?.[0];
    const v1 = last.s?.[0];
    if (typeof v0 !== "number" || typeof v1 !== "number") return;
    const rate = (v1 - v0) / (last.t - first.t);
    prop!.k = [
      {
        t: first.t,
        s: [v0],
        i: { x: [1], y: [1] },
        o: { x: [0], y: [0] },
      },
      { t: first.t + ENDLESS_FRAMES, s: [v0 + rate * ENDLESS_FRAMES] },
    ];
  };
  const walk = (items: LottieNode[] = []) => {
    for (const item of items) {
      if (item.ty === "tm") extend(item.o as { k?: unknown });
      if (item.ty === "gr") walk(item.it);
    }
  };
  data.op = ENDLESS_FRAMES;
  for (const layer of data.layers) {
    layer.op = Math.max(layer.op, ENDLESS_FRAMES);
    walk(layer.shapes);
  }
  return data;
}

const LottieAnimation: React.FC<LottieAnimationProps> = ({
  path = "/ASTRO-Portfolio/transformer.json",
  width = 290,
  height = 290,
  loop = true,
  autoplay = true,
  style = {},
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const target = useRef(0);
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    let animation: AnimationItem | undefined;
    let cancelled = false;

    // Load the SVG-only player and the animation data in parallel
    Promise.all([
      import("lottie-web/build/player/lottie_light"),
      fetch(path).then((res) => res.json()),
    ]).then(([{ default: lottie }, animationData]) => {
      if (cancelled || !containerRef.current) return;
      animation = lottie.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop,
        autoplay,
        animationData: makeEndless(animationData),
      });
    });

    return () => {
      cancelled = true;
      animation?.destroy();
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [path, loop, autoplay]);

  // Rotate in place, easing the spin speed towards `target`
  const run = () => {
    if (frame.current) return;
    let angle = 0;
    let speed = 0;
    const m = spinRef.current?.style.transform.match(/-?[\d.]+/);
    if (m) angle = parseFloat(m[0]);
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      speed += (target.current - speed) * (1 - Math.exp(-EASE_RATE * dt));
      angle = (angle + speed * dt) % 360;
      if (spinRef.current) spinRef.current.style.transform = `rotate(${angle}deg)`;
      if (target.current === 0 && Math.abs(speed) < 0.5) {
        frame.current = undefined;
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  // Spin only while the pointer is inside the outer ring, not the whole square
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const inside = Math.hypot(dx, dy) <= RING_RADIUS * Math.min(r.width, r.height);
    if (!inside) {
      target.current = 0;
      return;
    }
    if (target.current === HOVER_SPIN) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    target.current = HOVER_SPIN;
    run();
  };

  const onPointerLeave = () => {
    target.current = 0;
  };

  return (
    <div
      aria-hidden="true"
      draggable={false}
      onDragStart={(e) => e.preventDefault()}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{
        width,
        height,
        userSelect: "none",
        WebkitUserSelect: "none",
        ...style,
      }}
    >
      <div ref={spinRef} style={{ width: "100%", height: "100%" }}>
        <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
};

export default LottieAnimation;
