import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { AnimatePresence, m, type Variants } from "motion/react";
import MotionProvider from "./MotionProvider";

const easeOut = [0.22, 1, 0.36, 1] as const;

/* ---------- Modal animation ---------- */

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
  exit: {
    opacity: 0,
    transition: { duration: 0.22, ease: "easeIn", delay: 0.05 },
  },
};

// The dialog springs in, then hands off to its children one by one
const dialogVariants: Variants = {
  hidden: { opacity: 0, y: 48, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 260,
      damping: 28,
      mass: 0.9,
      opacity: { duration: 0.25, ease: "easeOut" },
      delayChildren: 0.15,
      staggerChildren: 0.07,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.97,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

const riseVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: easeOut } },
};

const mediaVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: easeOut },
  },
};

const closeVariants: Variants = {
  hidden: { opacity: 0, rotate: -90 },
  visible: {
    opacity: 1,
    rotate: 0,
    transition: { duration: 0.45, ease: easeOut },
  },
};

const chipListVariants: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.12, staggerChildren: 0.04 } },
};

const listVariants: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.08, staggerChildren: 0.06 } },
};

const listItemVariants: Variants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.45, ease: easeOut } },
};

const chipVariants: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: easeOut },
  },
};

interface ProjectCardProps {
  text_m: string;
  text_s: string;
  image: string;
  logo?: string;
  /** Leave out when the source isn't public. */
  codeLink?: string;
  /** Leave out when there is no live version. */
  externalLink?: string;
  media?: { type: "image" | "video" | "iframe"; url: string }[];
  overview?: string;
  /** `mono`: a one-colour (black) logo, tinted to match the chip text. */
  techStack?: { name: string; icon: string; mono?: boolean }[];
  /** Short label/value pairs shown as tiles, e.g. { label: "Type", value: "Library" }. */
  facts?: { label: string; value: string }[];
  /** A few skimmable one-line points shown under the overview. */
  highlights?: string[];
  /** What I personally did on the project, shown after the highlights. */
  contributions?: string[];
  /** Seconds to wait before the scroll-in animation, to stagger cards in a row. */
  delay?: number;
}

type Tech = { name: string; icon: string; mono?: boolean };

/**
 * Keeps the tech stack on a single row: chips show icon + name while they fit,
 * and fall back to icon-only chips (name on hover) when the row gets too narrow.
 */
const TechStackRow = ({ items }: { items: Tech[] }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const fullWidth = useRef(0);
  const compactRef = useRef(false);
  const [compact, setCompact] = useState(false);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const list = listRef.current;
    if (!wrap || !list) return;
    const update = () => {
      // Only measure the labelled row; the compact one is narrower by design
      if (!compactRef.current) fullWidth.current = list.scrollWidth;
      const next = fullWidth.current > wrap.clientWidth;
      if (next !== compactRef.current) {
        compactRef.current = next;
        setCompact(next);
      }
    };
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    ro.observe(list);
    update();
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="w-full">
      <m.ul
        ref={listRef}
        variants={chipListVariants}
        className="flex flex-nowrap gap-2 w-max"
      >
        {items.map((tech, i) => (
          <m.li
            key={i}
            variants={chipVariants}
            title={compact ? tech.name : undefined}
            className={`flex items-center gap-2 py-2.5 bg-[var(--surface-2)] rounded-xl transition-colors hover:bg-[var(--accent)] whitespace-nowrap ${
              // px-4 would push Reacteca's five labelled chips past the 635px the row has
              compact ? "px-2.5" : "px-3.5"
            }`}
          >
            <img
              src={tech.icon}
              alt={compact ? tech.name : ""}
              className="w-4 h-4 object-contain"
              // Black logos vanish on the dark chip: turn them a mid grey (#999)
              style={tech.mono ? { filter: "brightness(0) invert(0.6)" } : undefined}
            />
            {!compact && (
              <span className="text-sm text-[var(--white)]">{tech.name}</span>
            )}
          </m.li>
        ))}
      </m.ul>
    </div>
  );
};

const ProjectCard: React.FC<ProjectCardProps> = ({
  text_m,
  text_s,
  image,
  logo,
  codeLink,
  externalLink,
  media,
  overview,
  techStack,
  facts,
  highlights,
  contributions,
  delay = 0,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const handleNavClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("#main-nav")) {
        setIsModalOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    // Keep the page behind the modal from scrolling
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("click", handleNavClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("click", handleNavClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isModalOpen]);

  const titleId = `project-modal-${text_m.replace(/\W+/g, "-").toLowerCase()}`;
  // "#" is used as a placeholder for projects without that link
  const hasLiveLink = Boolean(externalLink) && externalLink !== "#";
  const hasCodeLink = Boolean(codeLink) && codeLink !== "#";

  const openModal = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  // Hovering the card plays the project's clip in place of the screenshot
  const previewUrl = media?.find((item) => item.type === "video")?.url;
  const previewRef = useRef<HTMLVideoElement>(null);
  const [previewSrc, setPreviewSrc] = useState<string>();
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  useEffect(() => {
    const v = previewRef.current;
    if (!v) return;
    if (isPreviewing) {
      v.currentTime = 0; // always start the clip from the beginning
      v.play().catch(() => {});
    } else {
      v.pause();
      setPreviewPlaying(false);
    }
  }, [isPreviewing, previewSrc]);

  const startPreview = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !previewUrl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPreviewSrc(previewUrl); // the clip only downloads once someone hovers
    setIsPreviewing(true);
  };

  const stopPreview = () => setIsPreviewing(false);

  return (
    <MotionProvider>
      <style>{`
        /* The card fills its column (up to 30em) and keeps its 30 x 18
           proportions, so it never spills past the page's side padding. */
        .main {
          width: 100%;
          max-width: 30em;
        }
        .card {
          width: 100%;
          aspect-ratio: 5 / 3;
          background-color: var(--surface-1);
          padding: 12px;
          border-radius: 20px;
          cursor: pointer;
          overflow: hidden;
          position: relative;
        }
        .card img {
          width: 100%;
          border-radius: 12px;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .card_video {
          position: absolute;
          top: 12px;
          left: 12px;
          width: calc(100% - 24px);
          height: calc(100% - 24px);
          border-radius: 12px;
          object-fit: cover;
          opacity: 0;
          transition: opacity 0.25s ease;
          pointer-events: none;
        }
        .card_video.is-playing {
          opacity: 1;
        }
        .fl {
          display: flex;
          justify-content: flex-end;
          opacity: 0;
          transition: .2s ease-in-out;
          position: absolute;
          top: 0;
          right: 0;
        }
        .main:hover .fl {
          opacity: 1;
          cursor: pointer;
          margin-right: 0.5em;
        }
        .fl:hover .fullscreen {
          scale: 1.2;
        }
        .fl:hover .fullscreen_svg {
          fill: white;
        }
        .data {
          display: flex;
          flex-direction: row;
          margin-top: 1em;
          padding: 0px 20px 0px 10px;
        }
        .img {
          width: 2em;
          height: 2em;
          background-color: transparent;
          border-radius: 5px;
          overflow: hidden;
        }
        .img img {
          filter: grayscale(1) brightness(0.7) invert(0.7);
        }
        .text {
          display: flex;
          justify-content: center;
          flex-direction: column;
          margin-left: 0.5em;
          color: white;
        }
        .text_m {
          font-weight: bold;
          font-size: 0.9em;
        }
        .text_s {
          font-size: 0.7em;
        }
        .btns {
          display: flex;
          margin-top: 0.2em;
          gap: 0.5em;
          transition: .2s ease-in-out;
        }
        .btns a svg {
          color: #868686;
          fill: #868686;
          transition: color 0.2s, fill 0.2s;
        }
        .btns a:hover svg {
          color: #dfdfdf;
          fill: #dfdfdf;
        }
        .card_content {
          display: flex;
          align-items: center;
          justify-content: center;
          position: absolute;
          bottom: 0.5em;
          left: 0.5em;
        }
      `}</style>
      <m.div
        className="w-full flex flex-col items-start justify-start pb-4"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: easeOut, delay }}
      >
        <div
          className="main relative"
          onPointerEnter={startPreview}
          onPointerLeave={stopPreview}
        >
          <div className="card">
            <a href="#" onClick={openModal}>
              <img src={image} alt="Project" loading="lazy" decoding="async" />
            </a>
            {previewSrc && (
              <video
                ref={previewRef}
                className={`card_video${previewPlaying ? " is-playing" : ""}`}
                src={previewSrc}
                muted
                loop
                playsInline
                aria-hidden="true"
                tabIndex={-1}
                onPlaying={() => setPreviewPlaying(true)}
              />
            )}
            <div className="card_content">
              <label className="switch_738">
                <span className="slider_738" />
              </label>
            </div>
          </div>
          <div className="data" style={{ alignItems: "center" }}>
            <div className="img">
              {logo ? (
                <img
                  src={logo}
                  alt="Logo"
                  loading="lazy"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : null}
            </div>
            <div className="flex flex-row items-center ml-2 w-full justify-between">
              <div className="text">
                <div className="text_m">{text_m}</div>
                <div className="text_s">{text_s}</div>
              </div>
              <div className="btns ml-2">
                {hasCodeLink && (
                <a
                  href={codeLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${text_m} source code`}
                  title="Source code"
                  className="flex items-center justify-center"
                >
                  {/* Code SVG (provided) */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    width="24"
                    height="24"
                    className="size-7"
                  >
                    <path d="M24 12L18.3431 17.6569L16.9289 16.2426L21.1716 12L16.9289 7.75736L18.3431 6.34315L24 12ZM2.82843 12L7.07107 16.2426L5.65685 17.6569L0 12L5.65685 6.34315L7.07107 7.75736L2.82843 12ZM9.78845 21H7.66009L14.2116 3H16.3399L9.78845 21Z" />
                  </svg>
                </a>
                )}
                {hasLiveLink && (
                <a
                  href={externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${text_m}`}
                  title="Live project"
                  className="flex items-center justify-center"
                >
                  {/* External Link SVG */}
                  <svg
                    width="24"
                    height="24"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M14 3h7v7h-2V6.414l-9.293 9.293a1 1 0 01-1.414-1.414L17.586 5H14V3z" />
                    <path d="M5 5h5V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-5h-2v5H5V5z" />
                  </svg>
                </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </m.div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <m.div
            key="modal"
            className="fixed inset-0 z-[110] flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-sm"
            onClick={closeModal}
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <m.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative w-full max-w-6xl max-h-[92vh] bg-[var(--surface-1)] rounded-2xl overflow-y-auto lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
              style={{
                scrollbarWidth: "thin",
                scrollbarColor: "var(--surface-3) transparent",
              }}
              onClick={(e) => e.stopPropagation()}
              variants={dialogVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <m.button
                variants={closeVariants}
                type="button"
                aria-label="Close"
                className="absolute top-4 right-4 lg:top-5 lg:right-5 z-10 p-2 rounded-lg text-[var(--white-icon)] hover:text-white hover:bg-[var(--surface-3)] transition-colors"
                onClick={closeModal}
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  ></path>
                </svg>
              </m.button>

              {/* Left: title, media, tech stack */}
              <div className="bg-[var(--background)] flex flex-col gap-5 p-5 md:p-7 lg:min-h-0">
                <m.header
                  variants={riseVariants}
                  className="flex items-center gap-3 min-w-0 pr-12 lg:pr-0"
                >
                  {logo && (
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-[var(--surface-2)] p-2.5">
                      <img
                        src={logo}
                        alt=""
                        className="w-full h-full object-contain"
                        style={{
                          filter: "grayscale(1) brightness(0.7) invert(0.7)",
                        }}
                      />
                    </div>
                  )}
                  {/* Compact stack, the same height as the logo tile */}
                  <div className="min-w-0 flex flex-col justify-center">
                    <h3
                      id={titleId}
                      className="text-white text-base/6 md:text-lg/6 font-semibold"
                    >
                      {text_m}
                    </h3>
                    {text_s && (
                      <span className="text-[11px]/5 font-medium uppercase tracking-[0.14em] text-[var(--sec)]">
                        {text_s}
                      </span>
                    )}
                  </div>
                </m.header>

                <m.div
                  variants={mediaVariants}
                  className="flex-1 lg:min-h-0 flex flex-col items-center justify-center gap-4"
                >
                  {media && media.length > 0 ? (
                    media.map((item, i) => {
                      const mediaClass =
                        "w-full max-h-[45vh] lg:max-h-[62vh] object-contain rounded-xl bg-black";
                      if (item.type === "video") {
                        return (
                          <video
                            key={i}
                            src={item.url}
                            controls
                            autoPlay
                            muted
                            loop
                            playsInline
                            className={mediaClass}
                          />
                        );
                      }
                      if (item.type === "iframe") {
                        return (
                          <iframe
                            key={i}
                            src={item.url}
                            title={`${text_m} demo`}
                            className="w-full aspect-video rounded-xl bg-black"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        );
                      }
                      return (
                        <img
                          key={i}
                          src={item.url}
                          alt={`${text_m} media ${i + 1}`}
                          className={mediaClass}
                        />
                      );
                    })
                  ) : (
                    <div className="text-[var(--white-icon)] py-20 text-center flex flex-col items-center">
                      <svg
                        className="w-16 h-16 mb-4 opacity-50"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        ></path>
                      </svg>
                      <p className="text-lg">Media coming soon.</p>
                    </div>
                  )}
                </m.div>

                {techStack && techStack.length > 0 && (
                  <m.section variants={riseVariants}>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sec)] mb-3">
                      Tech stack
                    </h4>
                    <TechStackRow items={techStack} />
                  </m.section>
                )}
              </div>

              {/* Right: overview + actions. On desktop it is taken out of the flow
                  (absolute), so the left column alone sets the modal's height and
                  this column scrolls within it. */}
              <div className="lg:relative lg:min-h-0">
                <div className="flex flex-col lg:absolute lg:inset-0">
                  <div
                    className="flex-1 lg:min-h-0 lg:overflow-y-auto px-5 md:px-7 lg:px-8 pt-6 lg:pt-8 pb-8 lg:pb-5 text-left lg:[mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]"
                    style={{
                      scrollbarWidth: "thin",
                      scrollbarColor: "var(--surface-3) transparent",
                    }}
                  >
                    <div className="flex flex-col gap-5">
                      {overview && (
                        <section>
                          <m.h4
                            variants={riseVariants}
                            className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sec)] mb-4 lg:pr-12"
                          >
                            Overview
                          </m.h4>
                          <m.p
                            variants={riseVariants}
                            className="text-[var(--white)] text-[15px] leading-[1.7]"
                          >
                            {overview}
                          </m.p>
                        </section>
                      )}

                      {facts && facts.length > 0 && (
                        <m.dl
                          variants={listVariants}
                          className="flex flex-wrap gap-1.5 sm:gap-2 sm:grid sm:grid-cols-3"
                        >
                          {facts.map((fact) => (
                            <m.div
                              key={fact.label}
                              variants={chipVariants}
                              className="flex-auto sm:flex-none bg-[var(--surface-2)] rounded-xl px-[9px] sm:px-3.5 py-3 min-w-0"
                            >
                              <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--white-icon)]">
                                {fact.label}
                              </dt>
                              <dd className="mt-1 text-[13px] sm:text-sm font-medium leading-snug text-[var(--white)] whitespace-nowrap sm:whitespace-normal">
                                {fact.value}
                              </dd>
                            </m.div>
                          ))}
                        </m.dl>
                      )}

                      {highlights && highlights.length > 0 && (
                        <section>
                          <m.h4
                            variants={riseVariants}
                            className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sec)] mb-3"
                          >
                            Highlights
                          </m.h4>
                          <m.ul
                            variants={listVariants}
                            className="flex flex-col gap-2"
                          >
                            {highlights.map((item) => (
                              <m.li
                                key={item}
                                variants={listItemVariants}
                                className="flex items-start gap-3 text-sm leading-6 text-[var(--white)]"
                              >
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--sec)]">
                                  <svg
                                    className="h-3 w-3"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                </span>
                                {item}
                              </m.li>
                            ))}
                          </m.ul>
                        </section>
                      )}

                      {contributions && contributions.length > 0 && (
                        <section>
                          <m.h4
                            variants={riseVariants}
                            className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sec)] mb-3"
                          >
                            What I did
                          </m.h4>
                          <m.ul
                            variants={listVariants}
                            className="flex flex-col gap-2"
                          >
                            {contributions.map((item) => (
                              <m.li
                                key={item}
                                variants={listItemVariants}
                                className="flex items-start gap-3 text-sm leading-6 text-[var(--white)]"
                              >
                                <span className="flex h-6 w-5 shrink-0 items-center justify-center">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--sec)]" />
                                </span>
                                {item}
                              </m.li>
                            ))}
                          </m.ul>
                        </section>
                      )}
                    </div>
                  </div>

                  {(hasLiveLink || hasCodeLink) && (
                    <m.footer
                      variants={riseVariants}
                      className="sticky bottom-0 lg:static mt-auto flex gap-2 sm:gap-3 px-5 py-4 md:px-7 lg:px-8 lg:py-5 bg-[var(--surface-2)]"
                    >
                      {hasLiveLink && (
                        <a
                          href={externalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-[var(--sec)] text-[var(--background)] font-medium text-[13px] sm:text-sm whitespace-nowrap hover:brightness-110 transition"
                        >
                          View project
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M14 3h7v7h-2V6.414l-9.293 9.293a1 1 0 01-1.414-1.414L17.586 5H14V3z" />
                            <path d="M5 5h5V3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-5h-2v5H5V5z" />
                          </svg>
                        </a>
                      )}
                      {hasCodeLink && (
                        <a
                          href={codeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-[var(--surface-3)] text-[var(--white)] font-medium text-[13px] sm:text-sm whitespace-nowrap hover:bg-[var(--surface-4)] transition-colors"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M24 12L18.3431 17.6569L16.9289 16.2426L21.1716 12L16.9289 7.75736L18.3431 6.34315L24 12ZM2.82843 12L7.07107 16.2426L5.65685 17.6569L0 12L5.65685 6.34315L7.07107 7.75736L2.82843 12ZM9.78845 21H7.66009L14.2116 3H16.3399L9.78845 21Z" />
                          </svg>
                          Source code
                        </a>
                      )}
                    </m.footer>
                  )}
                </div>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </MotionProvider>
  );
};

export default ProjectCard;
