"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { personalInfo } from "@/data/portfolioData";

/* =====================================================================
   Settings (ekhane bodlalei speed/copy change hobe)
   ===================================================================== */
const TOTAL = 3400; // counter 0 -> 100 koto ms e hobe
const HOLD = 350; // 100% hoye koto ms thakbe, tarpor exit

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const HEADER_LEFT = "PORTFOLIO / 2026";
const HEADER_RIGHT = "BUILDING FOR THE WEB";
const SUBTITLE = "FULL-STACK WEB DEVELOPER";
const FOOTER_LEFT = "DESIGN · DEVELOP · BUILD";

/* BR er bhitore ei code gulo likha hobe (space dewa jabe na, hole ফাঁক hoye jay) */
const SNIPPET =
  'import{useState,useEffect}from"react";const[dev,setDev]=useState(null);' +
  "export default function Portfolio(){return(<main><Hero/><Projects/></main>);}" +
  "const build=async()=>{await design();await develop();return ship();};" +
  "app.get(\"/api\",(req,res)=>{res.json({ok:true,stack:[\"Next\",\"Node\",\"SQL\"]});});";

/* Decode hobar somoy ei character gulo ghure ghure dekha jay */
const SCRAMBLE = "{}[]()<>/\\;:=+-*&|!?01#$%_~^";

/* BR er width:height ratio (shob screen e ei ratio thake, tai shape kokhono bhenge jay na) */
const ASPECT = 1.55;

/* Monogram er width onujayi ek line e koto character (beshi = chhoto character, shape bhalo) */
const colsFor = (w: number) => (w < 360 ? 34 : w < 560 ? 40 : w < 900 ? 52 : 64);

const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

/* =====================================================================
   Small helpers
   ===================================================================== */
function ArrowUpRight() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 12 12"
      className="h-3 w-3 text-accent-fg sm:h-3.5 sm:w-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M2 10 L10 2 M3.5 2 H10 V8.5" />
    </svg>
  );
}

/* Thin grid lines (right side), rong shob theme theke ashe */
function GridLines() {
  const line = "color-mix(in srgb, var(--fg) 6%, transparent)";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-y-0 right-0 w-full md:w-[62%]"
        style={{
          backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
          backgroundSize: "88px 88px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 65% 50%, black 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 65% 50%, black 20%, transparent 75%)",
        }}
      />
      <div className="absolute bottom-[14%] right-[8%] top-[22%] hidden w-px bg-line md:block" />
      <div className="absolute left-[52%] right-0 top-[54%] hidden h-px bg-line md:block" />
    </div>
  );
}

/* =====================================================================
   Code-character "BR" monogram (canvas)
   - Slot (parent area) er size dekhe canvas ta ASPECT ratio te fit kore
   - Mobile e nijer alada jayga pay, text er pichone jay na
   - Initials ke grid e bhag kore, protita cell e ekta code character
   - Loading % barar sathe upor theke niche "type" hoye ashe (decode effect)
   ===================================================================== */
type Cell = {
  x: number;
  y: number;
  edge: boolean;
  seed: number;
  sid: number;
  order: number;
  ch: string;
};

const hash = (a: number, b: number) => {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};

function CodeMonogram({
  initials,
  progressRef,
  reduceMotion,
}: {
  initials: string;
  progressRef: { current: number };
  reduceMotion: boolean | null;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    const canvas = canvasRef.current;
    if (!slot || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let cancelled = false;
    let cells: Cell[] = [];
    let cw = 8; // cell width
    let ch = 13; // cell height
    let fontSize = 12;
    let w = 1;
    let h = 1;
    let dpr = 1;
    let colors = { accent: "#ffffff", fg: "#ffffff" };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      colors = {
        accent: cs.getPropertyValue("--accent").trim() || "#ffffff",
        fg: cs.getPropertyValue("--fg").trim() || "#ffffff",
      };
    };

    const build = () => {
      /* Slot koto boro, tar moddhe ASPECT ratio te sobcheye boro canvas */
      const rect = slot.getBoundingClientRect();
      const availW = Math.max(1, rect.width);
      const availH = Math.max(1, rect.height);
      w = Math.max(1, Math.floor(Math.min(availW, availH * ASPECT)));
      h = Math.max(1, Math.floor(w / ASPECT));

      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const target = colsFor(w);
      cw = w / target;
      ch = cw / 0.6; // monospace character er aspect
      fontSize = ch * 0.92;
      const cols = Math.floor(w / cw);
      const rows = Math.floor(h / ch);

      /* 1) Initials ke offscreen canvas e boro, bold, italic kore ankha */
      const m = document.createElement("canvas");
      m.width = w;
      m.height = h;
      const mc = m.getContext("2d", { willReadFrequently: true });
      if (!mc) return;

      const family = getComputedStyle(document.body).fontFamily;
      let size = h * 0.96;
      mc.font = `800 ${size}px ${family}`;
      const tw = mc.measureText(initials).width;
      if (tw > w * 0.92) {
        size *= (w * 0.92) / tw;
        mc.font = `800 ${size}px ${family}`;
      }
      mc.textAlign = "center";
      mc.textBaseline = "middle";
      mc.fillStyle = "#000";
      mc.setTransform(1, 0, -0.17, 1, w / 2, h / 2); // halka italic slant
      mc.fillText(initials, 0, 0);
      mc.strokeStyle = "#000";
      mc.lineWidth = Math.max(2, size * 0.035);
      mc.strokeText(initials, 0, 0); // ektu motha, jano shape spasto thake

      const data = mc.getImageData(0, 0, w, h).data;

      /* 2) Prottek cell e letter ache kina check */
      const filled = new Array<boolean>(cols * rows).fill(false);
      const pts = [0.2, 0.5, 0.8];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let a = 0;
          for (const py of pts) {
            for (const px of pts) {
              const ix = Math.min(w - 1, Math.floor((x + px) * cw));
              const iy = Math.min(h - 1, Math.floor((y + py) * ch));
              a += data[(iy * w + ix) * 4 + 3];
            }
          }
          filled[y * cols + x] = a / 9 > 110;
        }
      }

      const isFilled = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < cols && y < rows && filled[y * cols + x];

      /* 3) Cell list: protita row te code snippet porer por por boshano */
      const list: Cell[] = [];
      for (let y = 0; y < rows; y++) {
        let n = 0;
        const start = (y * 7) % SNIPPET.length;
        for (let x = 0; x < cols; x++) {
          if (!filled[y * cols + x]) continue;
          const edge =
            !isFilled(x - 1, y) ||
            !isFilled(x + 1, y) ||
            !isFilled(x, y - 1) ||
            !isFilled(x, y + 1);
          const sid = hash(x + 1, y + 1);
          const seed = (sid % 1000) / 1000;
          // upor theke niche type hoy, ek line e bam theke dan
          const order = (y / rows) * 0.78 + (x / cols) * 0.14 + seed * 0.08;
          list.push({
            x,
            y,
            edge,
            seed,
            sid,
            order,
            ch: SNIPPET[(start + n++) % SNIPPET.length],
          });
        }
      }
      cells = list;
    };

    const draw = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.font = `700 ${fontSize}px ${MONO}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const p = reduceMotion ? 1 : progressRef.current / 100;
      const reveal = p * 1.15;
      const tick = Math.floor(t / 70);
      const glitchTick = Math.floor(t / 160);

      for (const c of cells) {
        const k = reduceMotion
          ? 1
          : Math.min(1, Math.max(0, (reveal - c.order) / 0.12));
        const cx = c.x * cw + cw / 2;
        const cy = c.y * ch + ch / 2;

        /* Ekhono na ashha cell: halka dot (shape bujha jay) */
        if (k <= 0) {
          ctx.globalAlpha = 0.14;
          ctx.fillStyle = colors.fg;
          ctx.fillText("·", cx, cy);
          continue;
        }

        /* Decode hocche: random code character, accent flash */
        if (k < 1) {
          const sc = SCRAMBLE[hash(c.sid, tick) % SCRAMBLE.length];
          ctx.globalAlpha = 1;
          ctx.fillStyle = colors.accent;
          ctx.fillText(sc, cx, cy);
          continue;
        }

        /* Thame geche: final code character */
        let char = c.ch;
        let glitch = false;
        if (!reduceMotion && hash(c.sid, glitchTick + 977) % 90 === 0) {
          char = SCRAMBLE[hash(c.sid, glitchTick) % SCRAMBLE.length];
          glitch = true;
        }
        const twinkle = reduceMotion
          ? 1
          : 0.75 + 0.25 * Math.sin(t / 480 + c.seed * 12);

        if (c.edge || glitch) {
          ctx.fillStyle = colors.accent;
          ctx.globalAlpha = glitch ? 1 : 0.95 * twinkle;
        } else {
          ctx.fillStyle = colors.fg;
          ctx.globalAlpha = 0.3 + 0.1 * twinkle;
        }
        ctx.fillText(char, cx, cy);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (cancelled) return;
      cancelAnimationFrame(raf);
      build();
      if (reduceMotion) draw(0);
      else raf = requestAnimationFrame(loop);
    };

    readColors();
    /* Font load hoye gele tarpor mask banano, noile letter er shape vul hote pare */
    if (document.fonts?.ready) document.fonts.ready.then(start);
    else start();

    const ro = new ResizeObserver(() => {
      build();
      if (reduceMotion) draw(0);
    });
    ro.observe(slot);

    /* Theme (light/dark) toggle korle rong update */
    const mo = new MutationObserver(() => {
      readColors();
      if (reduceMotion) draw(0);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
    };
  }, [initials, progressRef, reduceMotion]);

  /* Slot:
     - mobile/tablet (< md): header ar hero er majhkhane, nijer alada jayga (flex-1)
     - desktop (md+): right side e absolute, text er pichone
     - ekdom chhoto height (landscape phone) e hide, jate text na chape */
  return (
    <motion.div
      ref={slotRef}
      aria-hidden
      className="pointer-events-none relative flex min-h-0 flex-1 basis-0 items-center justify-center overflow-hidden [@media(max-height:560px)]:hidden md:absolute md:inset-y-0 md:right-0 md:w-[56%] md:flex-none md:justify-end md:px-[3vw] md:py-28"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 1, delay: 0.3 }}
    >
      <canvas ref={canvasRef} className="block" />
    </motion.div>
  );
}

/* Ek ta word, niche theke slide-up hoye ashe (mask reveal) */
function RevealWord({
  children,
  delay,
  reduceMotion,
}: {
  children: React.ReactNode;
  delay: number;
  reduceMotion: boolean | null;
}) {
  return (
    <span className="-mb-[0.1em] block overflow-hidden pb-[0.1em]">
      <motion.span
        className="block"
        initial={reduceMotion ? false : { y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: reduceMotion ? 0 : 1, delay, ease: EASE }}
      >
        {children}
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

  const progressRef = useRef(0); // code monogram ei value pore
  const rafRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---------- Name -> words + initials ---------- */
  const { words, initials } = useMemo(() => {
    const parts = personalInfo.name.trim().split(/\s+/);
    return {
      words: parts,
      initials: parts
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join(""),
    };
  }, []);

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
      const t1 = setTimeout(() => {
        progressRef.current = 100;
        setProgress(100);
      }, 50);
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
      // easeInOut: shuru ar shesh e ektu slow, majhkhane druto
      const eased =
        raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      const pct = Math.round(eased * 100);
      progressRef.current = eased * 100;
      if (pct !== last) {
        last = pct;
        setProgress(pct);
      }
      if (elapsed < TOTAL) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        progressRef.current = 100;
        timerRef.current = setTimeout(finish, HOLD);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [reduceMotion, finish]);

  /* ---------- Scroll lock ---------- */
  useEffect(() => {
    document.body.style.overflow = visible ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  const done = progress >= 100;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Loading portfolio"
          /* Cinematic exit: pura screen upore gutiye homepage dekha jay */
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: reduceMotion ? 0.2 : 0.95, ease: EASE }}
          className="fixed inset-0 z-[100] overflow-hidden bg-canvas font-sans text-fg"
        >
          <GridLines />

          {/* Content layer */}
          <motion.div
            className="relative z-10 flex h-full flex-col gap-4 px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(1.75rem,env(safe-area-inset-top))] sm:px-10 md:justify-between md:gap-0 md:px-[6vw] md:pb-10 md:pt-10"
            exit={reduceMotion ? undefined : { y: -40, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {/* ---------- Top header ---------- */}
            <header className="relative z-10 flex items-center gap-4 text-[10px] font-semibold tracking-[0.28em] sm:gap-6 sm:text-xs">
              <motion.span
                className="shrink-0"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.1 }}
              >
                {HEADER_LEFT}
              </motion.span>

              <motion.span
                aria-hidden
                className="h-px flex-1 origin-left bg-line-strong"
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: reduceMotion ? 0 : 1.2,
                  delay: 0.2,
                  ease: EASE,
                }}
              />

              <motion.span
                className="hidden shrink-0 items-center gap-3 text-muted sm:flex"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: reduceMotion ? 0 : 0.8, delay: 0.3 }}
              >
                {HEADER_RIGHT}
                <ArrowUpRight />
              </motion.span>
              <span className="shrink-0 sm:hidden">
                <ArrowUpRight />
              </span>
            </header>

            {/* ---------- BR monogram (mobile e majhkhane, desktop e right e) ---------- */}
            <CodeMonogram
              initials={initials}
              progressRef={progressRef}
              reduceMotion={reduceMotion}
            />

            {/* ---------- Hero ---------- */}
            <div className="relative z-10 flex flex-col">
              <h1
                aria-label={personalInfo.name}
                className="font-sans font-extrabold leading-[0.88] tracking-[-0.045em]"
                style={{ fontSize: "clamp(2.75rem, 12.5vw, 10rem)" }}
              >
                {words.map((word, wi) => {
                  const isLast = wi === words.length - 1;
                  return (
                    <RevealWord
                      key={`${word}-${wi}`}
                      delay={0.35 + wi * 0.14}
                      reduceMotion={reduceMotion}
                    >
                      <span aria-hidden>
                        {word}
                        {isLast && (
                          <motion.span
                            className="ml-[0.06em] inline-block h-[0.17em] w-[0.17em] rounded-full bg-accent align-baseline"
                            initial={reduceMotion ? false : { scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{
                              duration: reduceMotion ? 0 : 0.5,
                              delay: 0.35 + wi * 0.14 + 0.7,
                              ease: EASE,
                            }}
                          />
                        )}
                      </span>
                    </RevealWord>
                  );
                })}
              </h1>

              <motion.p
                className="mt-4 text-xs font-semibold tracking-[0.3em] text-muted sm:mt-6 sm:text-xl md:text-2xl"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.9,
                  delay: 1,
                  ease: EASE,
                }}
              >
                {SUBTITLE}
              </motion.p>

              <motion.p
                className="mt-4 border-l border-line-strong pl-4 text-sm leading-relaxed text-muted sm:mt-8 sm:pl-6 sm:text-lg"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.9,
                  delay: 1.15,
                  ease: EASE,
                }}
              >
                Crafting Digital Experiences
                <br />
                with <span className="text-accent-fg">Code &amp; Creativity</span>.
              </motion.p>

              {/* ---------- Progress ---------- */}
              <motion.div
                className="mt-6 flex max-w-[44rem] items-center gap-4 sm:mt-10 sm:gap-6"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.9,
                  delay: 1.3,
                  ease: EASE,
                }}
              >
                <span className="min-w-[3.6ch] text-3xl font-extrabold tabular-nums tracking-tight sm:text-5xl">
                  {progress}%
                </span>

                <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full w-full origin-left rounded-full bg-accent"
                    style={{ transform: `scaleX(${progress / 100})` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={finish}
                  className="px-1 py-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted transition-colors hover:text-fg sm:text-xs"
                >
                  Skip
                </button>
              </motion.div>
            </div>

            {/* ---------- Footer ---------- */}
            <footer className="relative z-10 flex items-center justify-between gap-4 text-[10px] font-semibold tracking-[0.28em] text-muted sm:text-xs">
              <span>{FOOTER_LEFT}</span>

              <span className="flex items-center gap-3">
                <span aria-hidden className="flex items-end gap-[3px]">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="block h-3 w-[3px] bg-accent"
                      animate={
                        reduceMotion || done
                          ? { opacity: 1 }
                          : { opacity: [0.2, 1, 0.2] }
                      }
                      transition={{
                        duration: 1.1,
                        repeat: reduceMotion || done ? 0 : Infinity,
                        delay: i * 0.18,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </span>
                {done ? "READY" : "LOADING..."}
              </span>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}