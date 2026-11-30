"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { personalInfo } from "@/data/portfolioData";

/* =====================================================================
   Timing (ekhane bodlalei speed change hobe)
   ===================================================================== */
const START = 0.5; // prothom letter porar age koto sec wait
const STAGGER = 0.16; // letter theke letter gap (sec)
const FALL = 1.05; // ek letter porte koto sec lage
const SETTLE = 1.0; // hammer er por koto sec thakbe

/* 3D block er depth */
const LAYERS = 9; // beshi = motha block (mobile e slow hole 6 korun)
const STEP = 3; // beshi = gobhir block

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* =====================================================================
   Thor-style glowing eyes (shudhu chokh, blink kore)
   ===================================================================== */
const EYE_GLOW = "#4fb8ff"; // bahire glow (holud chaile #ffd54d)
const EYE_CORE = "#eaf8ff"; // bhitorer ujjol ongsho

function ThorEyes({ reduceMotion }: { reduceMotion: boolean | null }) {
  const eyeStyle = {
    transformBox: "fill-box",
    transformOrigin: "center",
  } as const;

  const blink = reduceMotion
    ? undefined
    : { scaleY: [1, 1, 0.05, 1, 1, 0.05, 1, 1] };

  const blinkTransition = {
    duration: 5,
    repeat: Infinity,
    times: [0, 0.38, 0.41, 0.44, 0.78, 0.81, 0.84, 1],
  };

  const flicker = reduceMotion
    ? undefined
    : { opacity: [0.75, 1, 0.65, 1, 0.85, 1] };

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-[12%] flex justify-center sm:top-[16%]"
    >
      <svg viewBox="0 0 400 120" className="w-[88%] max-w-[560px]">
        <defs>
          <linearGradient id="thorEyeCore" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor={EYE_CORE} />
          </linearGradient>
          <filter id="thorEyeBlur" x="-100%" y="-200%" width="300%" height="500%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>

        {/* Fade-in (outer) */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 1.2,
            delay: reduceMotion ? 0 : 0.4,
          }}
        >
          {/* Blink (inner) */}
          <motion.g
            style={eyeStyle}
            animate={blink}
            transition={blinkTransition}
          >
            {/* Glow (bijlir moto jhilik kore) */}
            <motion.g
              filter="url(#thorEyeBlur)"
              animate={flicker}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            >
              <path d="M70 66 Q105 40 152 54 Q118 82 70 66 Z" fill={EYE_GLOW} />
              <path d="M330 66 Q295 40 248 54 Q282 82 330 66 Z" fill={EYE_GLOW} />
            </motion.g>

            {/* Chokher core */}
            <path
              d="M76 65 Q106 46 146 56 Q116 76 76 65 Z"
              fill="url(#thorEyeCore)"
            />
            <path
              d="M324 65 Q294 46 254 56 Q284 76 324 65 Z"
              fill="url(#thorEyeCore)"
            />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}

/* =====================================================================
   Thunder hammer strike (original design)
   ===================================================================== */
const BOLT = "#8fd8ff"; // bijlir rong (holud chaile #ffe14d)

function ThunderStrike({ hit }: { hit: number }) {
  const boltPositions = [
    "left-[14%]",
    "left-1/2 -translate-x-1/2",
    "right-[14%]",
  ];

  return (
    <>
      {/* Bijli (3 ta) */}
      {boltPositions.map((pos, i) => (
        <svg
          key={i}
          aria-hidden
          viewBox="0 0 100 240"
          preserveAspectRatio="none"
          className={`pointer-events-none absolute top-0 z-20 h-[55vh] w-16 sm:w-24 ${pos}`}
          style={{ filter: `drop-shadow(0 0 10px ${BOLT})` }}
        >
          <motion.path
            d="M50 0 L36 62 L60 64 L28 142 L54 144 L20 240"
            fill="none"
            stroke={BOLT}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{
              pathLength: [0, 1, 1, 1, 1],
              opacity: [0, 1, 0.2, 1, 0],
            }}
            transition={{
              duration: 0.55,
              delay: hit - 0.12 + i * 0.05,
              times: [0, 0.25, 0.45, 0.6, 1],
            }}
          />
        </svg>
      ))}

      {/* Hammer */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <motion.div
          initial={{ y: "-95vh", rotate: -30, opacity: 0 }}
          animate={{
            y: ["-95vh", "-4vh", "-4vh", "-4vh"],
            rotate: [-30, 0, 0, 0],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 0.9,
            delay: hit - 0.45,
            times: [0, 0.5, 0.75, 1],
            ease: "easeIn",
          }}
          style={{ filter: `drop-shadow(0 0 18px ${BOLT})` }}
        >
          <svg viewBox="0 0 120 240" className="h-40 w-auto sm:h-60">
            <defs>
              <linearGradient id="hamHead" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e9eef2" />
                <stop offset="50%" stopColor="#8d99a3" />
                <stop offset="100%" stopColor="#3b434a" />
              </linearGradient>
            </defs>
            {/* Handle */}
            <rect x="52" y="0" width="16" height="160" rx="6" fill="#2a2420" />
            <rect x="48" y="30" width="24" height="8" rx="3" fill="#6b5a45" />
            <rect x="48" y="52" width="24" height="8" rx="3" fill="#6b5a45" />
            {/* Head */}
            <rect
              x="8"
              y="150"
              width="104"
              height="80"
              rx="10"
              fill="url(#hamHead)"
              stroke="#1d2328"
              strokeWidth="3"
            />
            <rect
              x="20"
              y="162"
              width="80"
              height="10"
              rx="4"
              fill="#ffffff"
              opacity="0.35"
            />
            <path
              d="M60 178 L48 200 L62 200 L56 222 L76 192 L62 192 Z"
              fill={BOLT}
              opacity="0.9"
            />
          </svg>
        </motion.div>
      </div>

      {/* Shockwave ring */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
        style={{ borderColor: BOLT }}
        initial={{ opacity: 0, scale: 0.2 }}
        animate={{ opacity: [0, 0.9, 0], scale: [0.2, 3, 6] }}
        transition={{ duration: 0.8, delay: hit, times: [0, 0.2, 1] }}
      />

      {/* Screen flash (tez lage hole 0.6 ke 0.35 korun) */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 bg-[#cfeeff]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.6, 0, 0.25, 0] }}
        transition={{
          duration: 0.7,
          delay: hit,
          times: [0, 0.08, 0.25, 0.4, 1],
        }}
      />
    </>
  );
}

/* =====================================================================
   Ek ta 3D block letter
   ===================================================================== */
function BlockLetter({
  char,
  delay,
  index,
}: {
  char: string;
  delay: number;
  index: number;
}) {
  const land = delay + FALL * 0.6; // jokhon mati te lage

  // Prottek letter er alada tilt (random na, tai hydration safe)
  const tilt = (((index * 37) % 9) - 4) * 7;
  const spin = index % 2 === 0 ? 540 : -540;

  return (
    <span className="relative inline-block" style={{ perspective: 700 }}>
      {/* Impact glow */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[85%] h-[0.9em] w-[0.9em] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent blur-2xl"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: [0, 0.9, 0], scale: [0.4, 1.6, 2.4] }}
        transition={{ duration: 0.75, delay: land, times: [0, 0.2, 1] }}
      />

      {/* Shockwave line */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[96%] h-px w-[1.4em] -translate-x-1/2 bg-accent"
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={{ opacity: [0, 1, 0], scaleX: [0.2, 1.8, 2.6] }}
        transition={{ duration: 0.6, delay: land, times: [0, 0.25, 1] }}
      />

      {/* Falling + tumbling block */}
      <motion.span
        className="relative inline-block"
        style={{ transformStyle: "preserve-3d" }}
        initial={{
          y: "-120vh",
          rotateX: spin,
          rotateY: tilt,
          opacity: 0,
        }}
        animate={{
          y: ["-120vh", "0vh", "-3vh", "0vh"],
          rotateX: [spin, 0, 10, 0],
          rotateY: [tilt, 0, -3, 0],
          opacity: 1,
        }}
        transition={{
          y: {
            duration: FALL,
            delay,
            times: [0, 0.6, 0.8, 1],
            ease: ["easeIn", "easeOut", "easeIn"],
          },
          rotateX: {
            duration: FALL,
            delay,
            times: [0, 0.6, 0.8, 1],
            ease: ["easeIn", "easeOut", "easeIn"],
          },
          rotateY: {
            duration: FALL,
            delay,
            times: [0, 0.6, 0.8, 1],
            ease: "easeOut",
          },
          opacity: { duration: 0.15, delay },
        }}
      >
        {/* Back layers = block er depth */}
        {Array.from({ length: LAYERS }, (_, i) => {
          const depth = LAYERS - i;
          const shade = Math.round((depth / LAYERS) * 70);
          return (
            <span
              key={i}
              aria-hidden
              className="absolute inset-0 select-none"
              style={{
                transform: `translateZ(${-depth * STEP}px)`,
                color: `color-mix(in srgb, var(--accent) ${shade}%, #0a0a0a)`,
              }}
            >
              {char}
            </span>
          );
        })}

        {/* Front face (metallic) */}
        <span
          className="relative block bg-gradient-to-b from-[#ffffff] via-[#e8e2d4] to-[#8d8678] bg-clip-text text-transparent"
          style={{ WebkitBackgroundClip: "text" }}
        >
          {char}
        </span>
      </motion.span>
    </span>
  );
}

/* =====================================================================
   Preloader
   ===================================================================== */
export default function Preloader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  const rafRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---------- Name ke word + letter e bhagh kora ---------- */
  const { words, letterCount } = useMemo(() => {
    const parts = personalInfo.name.trim().split(/\s+/);
    return {
      words: parts,
      letterCount: parts.reduce((sum, w) => sum + w.length, 0),
    };
  }, []);

  const lastLand = START + (letterCount - 1) * STAGGER + FALL;
  const hit = lastLand + 0.5; // hammer ja shomoy naam e lagbe
  const subtitleDelay = hit + 0.2;
  const TOTAL = Math.round((hit + SETTLE) * 1000); // ms

  const finish = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearTimeout(timerRef.current);
    setVisible(false);
    (window as Window & { __preloaderDone?: boolean }).__preloaderDone = true;
    window.dispatchEvent(new Event("preloader:done"));
  }, []);

  /* ---------- Timeline ---------- */
  useEffect(() => {
    if (reduceMotion) {
      const t1 = setTimeout(() => setProgress(100), 50);
      const t2 = setTimeout(finish, 900);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    const start = performance.now();
    let last = -1;

    const tick = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / TOTAL, 1);
      const eased = 1 - Math.pow(1 - raw, 1.8);
      const pct = Math.round(eased * 100);
      if (pct !== last) {
        last = pct;
        setProgress(pct);
      }
      if (elapsed < TOTAL) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        timerRef.current = setTimeout(finish, 250);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reduceMotion, finish, TOTAL]);

  /* ---------- Scroll lock ---------- */
  useEffect(() => {
    document.body.style.overflow = visible ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  /* ---------- Letter index (word gulo jure continuous) ---------- */
  let runningIndex = 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Loading portfolio"
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050505] px-5 text-[#f3efe6]"
        >
          {/* Dark cinematic backdrop */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 55% at 50% 55%, rgb(var(--accent-rgb) / 0.18), transparent 70%), radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, rgba(0,0,0,0.9) 100%)",
            }}
          />

          {/* Floor line */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-0 right-0 top-1/2 mt-[3.4rem] h-px bg-gradient-to-r from-transparent via-white/15 to-transparent min-[400px]:mt-[4.2rem] sm:mt-[6rem] md:mt-[7.4rem]"
          />

          {/* Slow breathing glow */}
          {!reduceMotion && (
            <motion.div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
          )}

          {/* Thor-style glowing eyes (lagbe na hole ei line delete korun) */}
          <ThorEyes reduceMotion={reduceMotion} />

          {/* Thor-style hammer strike (lagbe na hole ei line delete korun) */}
          {!reduceMotion && <ThunderStrike hit={hit} />}

          {/* Text group (hammer lagle impact shake) */}
          <motion.div
            className="relative z-[5] flex flex-col items-center text-center"
            animate={
              reduceMotion
                ? undefined
                : {
                    x: [0, -9, 8, -5, 3, 0],
                    y: [0, 5, -4, 3, 0, 0],
                  }
            }
            transition={{ duration: 0.6, delay: hit - 0.02 }}
          >
            {/* Name */}
            <p
              aria-label={personalInfo.name}
              className="flex flex-wrap items-center justify-center gap-x-[0.4em] gap-y-2 text-[2.5rem] font-black uppercase leading-[1.05] tracking-[0.02em] drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)] min-[400px]:text-6xl sm:text-8xl md:text-9xl"
            >
              {words.map((word, wi) => (
                <span key={`${word}-${wi}`} aria-hidden className="inline-flex">
                  {word.split("").map((char, ci) => {
                    const idx = runningIndex++;
                    return reduceMotion ? (
                      <span key={ci} className="inline-block">
                        {char}
                      </span>
                    ) : (
                      <BlockLetter
                        key={ci}
                        char={char}
                        index={idx}
                        delay={START + idx * STAGGER}
                      />
                    );
                  })}
                </span>
              ))}
            </p>

            {/* Light line */}
            <motion.span
              aria-hidden
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.9,
                delay: reduceMotion ? 0 : subtitleDelay,
                ease: EASE,
              }}
              className="mt-7 h-px w-40 origin-center bg-gradient-to-r from-transparent via-accent to-transparent sm:mt-9 sm:w-72"
            />

            {/* Title */}
            <motion.span
              initial={{ opacity: 0, letterSpacing: "0.1em" }}
              animate={{ opacity: 1, letterSpacing: "0.35em" }}
              transition={{
                duration: reduceMotion ? 0 : 1.1,
                delay: reduceMotion ? 0 : subtitleDelay + 0.1,
                ease: EASE,
              }}
              className="mt-4 text-[10px] font-mono uppercase text-accent-fg sm:mt-5 sm:text-xs"
            >
              {personalInfo.title}
            </motion.span>
          </motion.div>

          {/* Progress */}
          <div className="absolute inset-x-0 bottom-[max(6%,env(safe-area-inset-bottom))] z-[40] flex flex-col items-center gap-2 px-6">
            <div className="h-[2px] w-40 overflow-hidden rounded-full bg-white/10 min-[400px]:w-56">
              <div
                className="h-full bg-accent"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-white/50">
              {String(progress).padStart(3, "0")}%
            </span>
          </div>

          {/* Skip */}
          <button
            type="button"
            onClick={finish}
            className="absolute right-5 top-[max(1.25rem,env(safe-area-inset-top))] z-[40] px-3 py-2 text-[11px] font-mono uppercase tracking-widest text-white/50 transition-colors hover:text-white sm:right-8"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}