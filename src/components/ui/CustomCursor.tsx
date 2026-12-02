"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";

/* =====================================================================
   Settings (ekhane bodlalei speed/feel change hobe)
   ===================================================================== */
const WORDS = ["</>", "{}", "=>", "const", "01", "function()", "React"];

const COUNT_MIN = 5; // ek burst e minimum particle
const COUNT_MAX = 8; // ek burst e maximum particle
const MAX_PARTICLES = 70; // ek shathe screen e maximum koto ta thakbe
const MIN_DIST = 36; // koto px mouse chalale notun burst hobe
const MIN_GAP_MS = 80; // duto burst er majhe minimum gap

const SIZE_MIN = 10; // particle font size (px)
const SIZE_MAX = 14;
const LIFE_MIN = 600; // kototuku somoy thakbe (ms)
const LIFE_MAX = 900;
const GRAVITY = 380; // beshi = druto niche pore
const MAX_ALPHA = 0.8; // beshi = beshi spasto

const MONO =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

/* Ei element gulo te cursor "hover" mode e jay */
const INTERACTIVE =
  "a, button, [role='button'], summary, select, label[for], [data-cursor]";

/* Ei attribute thaka element e cursor choto thake, particle off (jemon flip card) */
const IGNORE = "[data-cursor-ignore]";

/* Text likhar jaygay normal text cursor thakbe */
const TEXT_FIELD =
  "textarea, input[type='text'], input[type='email'], input[type='search'], input[type='url'], input[type='tel'], input[type='password'], input[type='number'], input:not([type]), [contenteditable]:not([contenteditable='false'])";

/* =====================================================================
   Touch device / reduced motion e cursor off
   ===================================================================== */
const FINE_QUERY = "(hover: hover) and (pointer: fine)";
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const subscribeMedia = (cb: () => void) => {
  const queries = [
    window.matchMedia(FINE_QUERY),
    window.matchMedia(MOTION_QUERY),
  ];
  queries.forEach((q) => q.addEventListener("change", cb));
  return () => queries.forEach((q) => q.removeEventListener("change", cb));
};

const getFinePointer = () =>
  window.matchMedia(FINE_QUERY).matches &&
  !window.matchMedia(MOTION_QUERY).matches;

type Mode = "idle" | "hover" | "label" | "text" | "ignore";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  text: string;
  accent: boolean;
  rot: number;
};

/* =====================================================================
   Cursor
   ===================================================================== */
export default function CustomCursor() {
  const isFinePointer = useSyncExternalStore(
    subscribeMedia,
    getFinePointer,
    () => false
  );

  // Shudhu mode/label/pressed bodlale re-render hoy, mouse move e na
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [label, setLabel] = useState("");
  const [pressed, setPressed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  // Native cursor hide (text field chara)
  useEffect(() => {
    if (!isFinePointer) return;
    const style = document.createElement("style");
    style.setAttribute("data-dev-cursor", "");
    style.textContent = `
      *, *::before, *::after { cursor: none !important; }
      ${TEXT_FIELD} { cursor: text !important; }
    `;
    document.head.appendChild(style);
    return () => style.remove();
  }, [isFinePointer]);

  // Main engine: mouse + particles + rAF loop
  useEffect(() => {
    if (!isFinePointer) return;

    const canvas = canvasRef.current;
    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    const labelEl = labelRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !dotEl || !ringEl || !labelEl || !ctx) return;

    const mouse = { x: -200, y: -200 };
    const ring = { x: -200, y: -200 };
    const last = { x: 0, y: 0 };
    const particles: Particle[] = [];

    let raf = 0;
    let lastFrame = 0;
    let lastEmit = 0;
    let shown = false;
    let curMode: Mode = "idle";
    let curLabel = "";
    let dpr = 1;
    let colors = { accent: "#ffffff", fg: "#ffffff" };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      colors = {
        accent: cs.getPropertyValue("--accent").trim() || "#ffffff",
        fg: cs.getPropertyValue("--fg").trim() || "#ffffff",
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };

    /* ---------- Particle burst ---------- */
    const spawn = (sx: number, sy: number, ex: number, ey: number) => {
      const dx = ex - sx;
      const dy = ey - sy;
      const len = Math.hypot(dx, dy) || 1;
      const dirX = dx / len;
      const dirY = dy / len;

      // Shudhu shesh 60px er path e particle ashe, jate trail cursor er pichone thake
      const seg = Math.min(len, 60);
      const bx = ex - dirX * seg;
      const by = ey - dirY * seg;

      const count =
        COUNT_MIN + Math.floor(Math.random() * (COUNT_MAX - COUNT_MIN + 1));

      for (let i = 0; i < count; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        const t = Math.random();
        particles.push({
          x: bx + (ex - bx) * t + (Math.random() - 0.5) * 10,
          y: by + (ey - by) * t + (Math.random() - 0.5) * 10 + 6,
          vx: (Math.random() - 0.5) * 55 - dirX * 22,
          vy: -26 + Math.random() * 36 - dirY * 12,
          age: 0,
          life: LIFE_MIN + Math.random() * (LIFE_MAX - LIFE_MIN),
          size: SIZE_MIN + Math.random() * (SIZE_MAX - SIZE_MIN),
          text: WORDS[Math.floor(Math.random() * WORDS.length)],
          accent: Math.random() < 0.5,
          rot: (Math.random() - 0.5) * 0.4,
        });
      }
    };

    /* ---------- rAF loop (shudhu dorkar hole chole) ---------- */
    const loop = (now: number) => {
      raf = 0;
      const dt = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      // Dot = mouse er sathe sathe, label o tai
      dotEl.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      labelEl.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;

      // Ring = halka lag kore pichone ashe
      const k = 1 - Math.exp(-dt * 20);
      ring.x += (mouse.x - ring.x) * k;
      ring.y += (mouse.y - ring.y) * k;
      ringEl.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;

      // Particles
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt * 1000;
        if (p.age >= p.life) {
          particles.splice(i, 1);
          continue;
        }
        p.vy += GRAVITY * dt;
        p.vx *= 1 - 0.8 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const prog = p.age / p.life;
        const alpha = Math.min(1, prog * 10) * (1 - prog) * MAX_ALPHA;

        const c = Math.cos(p.rot) * dpr;
        const s = Math.sin(p.rot) * dpr;
        ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.accent ? colors.accent : colors.fg;
        ctx.font = `600 ${p.size}px ${MONO}`;
        ctx.fillText(p.text, 0, 0);
      }
      ctx.globalAlpha = 1;

      const settled =
        Math.abs(mouse.x - ring.x) < 0.1 && Math.abs(mouse.y - ring.y) < 0.1;
      if (particles.length > 0 || !settled) {
        raf = requestAnimationFrame(loop);
      }
    };

    const ensureLoop = () => {
      if (!raf) {
        lastFrame = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    /* ---------- Mode detect ---------- */
    const applyMode = (next: Mode, nextLabel = "") => {
      if (curMode !== next) {
        curMode = next;
        setMode(next);
      }
      if (curLabel !== nextLabel) {
        curLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const detect = (target: HTMLElement | null) => {
      if (!target) return applyMode("idle");
      if (target.closest(IGNORE)) return applyMode("ignore");
      if (target.closest(TEXT_FIELD)) return applyMode("text");
      const labelHost = target.closest<HTMLElement>("[data-cursor-label]");
      if (labelHost) {
        return applyMode("label", labelHost.dataset.cursorLabel || "VIEW");
      }
      if (target.closest(INTERACTIVE)) return applyMode("hover");
      applyMode("idle");
    };

    /* ---------- Events ---------- */
    const handleMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!shown) {
        shown = true;
        ring.x = mouse.x;
        ring.y = mouse.y;
        last.x = mouse.x;
        last.y = mouse.y;
        setVisible(true);
      }

      // Particle shudhu normal/hover e, text/label/ignore e na
      if (curMode === "idle" || curMode === "hover") {
        const dist = Math.hypot(mouse.x - last.x, mouse.y - last.y);
        if (dist >= MIN_DIST && e.timeStamp - lastEmit >= MIN_GAP_MS) {
          spawn(last.x, last.y, mouse.x, mouse.y);
          last.x = mouse.x;
          last.y = mouse.y;
          lastEmit = e.timeStamp;
        }
      } else {
        last.x = mouse.x;
        last.y = mouse.y;
      }

      ensureLoop();
    };

    const handleOver = (e: MouseEvent) =>
      detect(e.target as HTMLElement | null);
    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => {
      shown = false;
      setVisible(false);
    };

    resize();
    readColors();

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mouseover", handleOver, { passive: true });
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("mouseleave", handleLeave);

    // Light/dark toggle korle rong update
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseover", handleOver);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      particles.length = 0;
    };
  }, [isFinePointer]);

  if (!isFinePointer) return null;

  const showDot = mode === "idle" || mode === "hover" || mode === "ignore";
  const dotScale = pressed
    ? 0.7
    : mode === "hover"
      ? 0.55
      : mode === "ignore"
        ? 0.8
        : 1;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[200] transition-opacity duration-200"
      style={{ opacity: visible ? 1 : 0 }}
    >
      {/* Code particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Ring: link/button e hover korle ashe */}
      <div ref={ringRef} className="absolute left-0 top-0 will-change-transform">
        <motion.div
          className="-ml-5 -mt-5 h-10 w-10 rounded-full border border-accent bg-accent/10"
          initial={false}
          animate={{
            opacity: mode === "hover" ? 1 : 0,
            scale: mode === "hover" ? (pressed ? 0.85 : 1) : 0.5,
          }}
          transition={{ type: "spring", stiffness: 380, damping: 28 }}
        />
      </div>

      {/* "VIEW" pill: data-cursor-label thaka element e */}
      <div ref={labelRef} className="absolute left-0 top-0 will-change-transform">
        <motion.div
          className="whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-[10px] font-bold uppercase leading-none tracking-[0.2em] text-on-accent"
          style={{ x: "-50%", y: "-50%" }}
          initial={false}
          animate={{
            opacity: mode === "label" ? 1 : 0,
            scale: mode === "label" ? (pressed ? 0.92 : 1) : 0.6,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
        >
          {label || "VIEW"}
        </motion.div>
      </div>

      {/* Main dot */}
      <div ref={dotRef} className="absolute left-0 top-0 will-change-transform">
        <motion.div
          className="-ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-accent"
          style={{ boxShadow: "0 0 6px rgb(var(--accent-rgb) / 0.55)" }}
          initial={false}
          animate={{
            opacity: showDot ? (mode === "ignore" ? 0.6 : 1) : 0,
            scale: dotScale,
          }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </div>
    </div>
  );
}