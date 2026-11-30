"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* =====================================================================
   Sprocket strip (film er duo pashe chhidro, hover e scroll kore)
   ===================================================================== */
function Sprockets({ reverse = false }: { reverse?: boolean }) {
  const row = (
    <div className="flex shrink-0 items-center gap-3 pr-3">
      {Array.from({ length: 30 }, (_, i) => (
        <span
          key={i}
          className="h-2.5 w-3.5 rounded-[3px] bg-canvas shadow-[inset_0_1px_2px_rgba(0,0,0,0.55)]"
        />
      ))}
    </div>
  );

  return (
    <div
      aria-hidden
      className="relative overflow-hidden py-2.5 [mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,#000_7%,#000_93%,transparent)]"
    >
      <div
        className={`sprocket-track flex w-max ${reverse ? "sprocket-track-rev" : ""}`}
      >
        {row}
        {row}
      </div>
    </div>
  );
}

/* =====================================================================
   Live timecode (shudhu screen e dekha gele chole)
   ===================================================================== */
function Timecode() {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { margin: "100px" });
  const reduceMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const id = setInterval(() => setFrame((f) => f + 1), 1000 / 24);
    return () => clearInterval(id);
  }, [inView, reduceMotion]);

  const pad = (n: number) => String(n).padStart(2, "0");
  const ff = frame % 24;
  const ss = Math.floor(frame / 24) % 60;
  const mm = Math.floor(frame / 1440) % 60;
  const hh = Math.floor(frame / 86400) % 100;

  return (
    <span ref={ref} className="tabular-nums">
      TC {pad(hh)}:{pad(mm)}:{pad(ss)}:{pad(ff)}
    </span>
  );
}

/* =====================================================================
   Viewfinder corner bracket
   ===================================================================== */
function Corner({ pos }: { pos: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-20 h-4 w-4 border-accent transition-all duration-500 ease-out sm:h-5 sm:w-5 ${pos} opacity-70 [@media(hover:hover)]:scale-125 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:scale-100 [@media(hover:hover)]:group-hover:opacity-100`}
    />
  );
}

/* =====================================================================
   FilmFrame
   Hover effect er jonno parent e `group` class thaka lagbe.
   ===================================================================== */
export default function FilmFrame({
  children,
  label,
  caption,
}: {
  children: React.ReactNode;
  label: string;
  caption?: string;
}) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });

  return (
    <div
      ref={ref}
      className="relative rounded-xl border border-white/10 bg-[#0a0a0a] shadow-2xl shadow-black/40 transition-colors duration-300 group-hover:border-accent/60"
    >
      {/* Top edge code */}
      <div
        aria-hidden
        className="flex items-center justify-between px-4 pt-2 font-mono text-[8px] uppercase tracking-[0.3em] text-white/30 sm:text-[9px]"
      >
        <span>Safety film</span>
        <span>▸ 24 fps</span>
      </div>

      <Sprockets />

      {/* Frame window */}
      <div className="px-3 sm:px-4">
        <div className="relative overflow-hidden rounded-md ring-1 ring-white/10">
          {/* Focus pull: blur theke sharp */}
          <motion.div
            initial={
              reduceMotion
                ? false
                : { filter: "blur(10px)", scale: 1.04, opacity: 0.4 }
            }
            animate={
              inView || reduceMotion
                ? { filter: "blur(0px)", scale: 1, opacity: 1 }
                : undefined
            }
            transition={{ duration: 1.1, ease: EASE }}
          >
            {children}
          </motion.div>

          {/* Vignette */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "radial-gradient(ellipse 85% 85% at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)",
            }}
          />

          {/* Scanlines */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 opacity-[0.08] transition-opacity duration-500 group-hover:opacity-[0.16]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, rgba(255,255,255,0.9) 0, rgba(255,255,255,0.9) 1px, transparent 1px, transparent 3px)",
            }}
          />

          {/* Light sweep (hover e) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          >
            <div className="absolute -left-1/2 top-0 h-full w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-transform duration-[900ms] ease-out [@media(hover:hover)]:-translate-x-full [@media(hover:hover)]:group-hover:translate-x-[450%] [@media(hover:hover)]:group-hover:opacity-100" />
          </div>

          {/* Viewfinder */}
          <Corner pos="left-2 top-2 border-l-2 border-t-2" />
          <Corner pos="right-2 top-2 border-r-2 border-t-2" />
          <Corner pos="bottom-2 left-2 border-b-2 border-l-2" />
          <Corner pos="bottom-2 right-2 border-b-2 border-r-2" />

          {/* Center crosshair */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-5 w-5 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-500 group-hover:opacity-80"
          >
            <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-accent" />
            <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-accent" />
          </span>
        </div>
      </div>

      {/* Info bar */}
      <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-2.5 font-mono text-[10px] uppercase tracking-widest text-white/55">
        <span className="inline-flex min-w-0 items-center gap-2">
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          <span className="truncate">Rec · {label}</span>
        </span>

        <span className="flex shrink-0 items-center gap-3">
          {caption && (
            <span className="hidden max-w-[16rem] truncate normal-case tracking-normal md:inline">
              {caption}
            </span>
          )}
          <span className="hidden text-white/40 min-[420px]:inline">
            <Timecode />
          </span>
        </span>
      </div>

      <Sprockets reverse />

      {/* Bottom edge code */}
      <div
        aria-hidden
        className="px-4 pb-2 font-mono text-[8px] uppercase tracking-[0.3em] text-white/25 sm:text-[9px]"
      >
        ▸ 35mm · 5063 · 12A
      </div>
    </div>
  );
}