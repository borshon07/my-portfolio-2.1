"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";

/* =====================================================================
   Settings
   ===================================================================== */
const BOLT = "#8fd8ff"; // bijlir rong (holud chaile #ffe14d)

const INTERACTIVE =
  "a, button, [role='button'], input, textarea, select, summary, [data-cursor]";

// Ei attribute thaka element e cursor choto thake (jemon flip card)
const IGNORE = "[data-cursor-ignore]";

const HAMMER_H = 38; // hammer er height (px)
const HAMMER_W = HAMMER_H / 2;

// Hammer er pichone spark trail
const TRAIL = [
  { size: 8, stiffness: 320, damping: 26 },
  { size: 6, stiffness: 240, damping: 25 },
  { size: 5, stiffness: 170, damping: 24 },
  { size: 3.5, stiffness: 120, damping: 23 },
];

/* =====================================================================
   Touch device e cursor off (media query bodlale auto update)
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

type Mode = "idle" | "hover" | "ignore";
type Burst = { id: number; x: number; y: number };

/* =====================================================================
   Spark trail
   ===================================================================== */
function Spark({
  x,
  y,
  size,
  stiffness,
  damping,
  visible,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  size: number;
  stiffness: number;
  damping: number;
  visible: boolean;
}) {
  const sx = useSpring(x, { stiffness, damping, mass: 0.5 });
  const sy = useSpring(y, { stiffness, damping, mass: 0.5 });
  const left = useTransform(sx, (v) => v - size / 2);
  const top = useTransform(sy, (v) => v - size / 2);

  // Window e dhukle spark gulo sorasori jump kore
  useEffect(() => {
    if (visible) {
      sx.jump(x.get());
      sy.jump(y.get());
    }
  }, [visible, sx, sy, x, y]);

  return (
    <motion.span
      className="absolute left-0 top-0 rounded-full"
      style={{
        width: size,
        height: size,
        x: left,
        y: top,
        background: BOLT,
        boxShadow: `0 0 ${size * 2.2}px ${BOLT}`,
      }}
    />
  );
}

/* =====================================================================
   Hammer (preloader er moto original design)
   ===================================================================== */
function HammerIcon() {
  return (
    <svg
      viewBox="0 0 120 240"
      style={{ width: HAMMER_W, height: HAMMER_H }}
      className="overflow-visible"
    >
      <defs>
        <linearGradient id="cursorHamHead" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f2f6f9" />
          <stop offset="50%" stopColor="#9aa7b1" />
          <stop offset="100%" stopColor="#47515a" />
        </linearGradient>
      </defs>
      <rect x="52" y="0" width="16" height="160" rx="6" fill="#2a2420" />
      <rect x="48" y="30" width="24" height="8" rx="3" fill="#6b5a45" />
      <rect
        x="8"
        y="150"
        width="104"
        height="80"
        rx="10"
        fill="url(#cursorHamHead)"
        stroke="#0d1115"
        strokeWidth="6"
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
      />
    </svg>
  );
}

/* =====================================================================
   Click e bijli + shockwave
   ===================================================================== */
function StrikeBurst({ x, y }: { x: number; y: number }) {
  return (
    <div className="absolute left-0 top-0" style={{ transform: `translate(${x}px, ${y}px)` }}>
      {/* Shockwave ring */}
      <motion.span
        className="absolute left-0 top-0 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
        style={{ borderColor: BOLT }}
        initial={{ opacity: 0.9, scale: 0.2 }}
        animate={{ opacity: 0, scale: 2.4 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      />

      {/* Upor theke bijli */}
      <svg
        viewBox="0 0 40 90"
        className="absolute h-[90px] w-10 -translate-x-1/2 -translate-y-full"
        style={{ filter: `drop-shadow(0 0 6px ${BOLT})` }}
      >
        <motion.path
          d="M24 0 L14 30 L26 32 L10 62 L20 64 L18 90"
          fill="none"
          stroke={BOLT}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: [1, 1, 0] }}
          transition={{ duration: 0.3, times: [0, 0.6, 1] }}
        />
      </svg>
    </div>
  );
}

/* =====================================================================
   Cursor
   ===================================================================== */
export default function CustomCursor() {
  const isFinePointer = useSyncExternalStore(
    subscribeMedia,
    getFinePointer,
    () => false
  );

  const [isVisible, setIsVisible] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [pressed, setPressed] = useState(false);
  const [bursts, setBursts] = useState<Burst[]>([]);

  const modeRef = useRef<Mode>("idle");
  const burstId = useRef(0);

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  // Hammer position
  const sx = useSpring(mouseX, { stiffness: 650, damping: 42, mass: 0.5 });
  const sy = useSpring(mouseY, { stiffness: 650, damping: 42, mass: 0.5 });

  // Mouse speed onujayi hammer tilt kore
  const vx = useVelocity(sx);
  const tiltRaw = useTransform(vx, [-1800, 1800], [-28, 28]);
  const tilt = useSpring(tiltRaw, { stiffness: 260, damping: 20 });
  const rotate = useTransform(tilt, (v) => v - 32);

  // Native cursor hide
  useEffect(() => {
    if (!isFinePointer) return;
    const style = document.createElement("style");
    style.setAttribute("data-thor-cursor", "");
    style.textContent = "*, *::before, *::after { cursor: none !important; }";
    document.head.appendChild(style);
    return () => style.remove();
  }, [isFinePointer]);

  // Window e dhukle hammer sorasori jump kore
  useEffect(() => {
    if (isVisible) {
      sx.jump(mouseX.get());
      sy.jump(mouseY.get());
    }
  }, [isVisible, sx, sy, mouseX, mouseY]);

  const addBurst = useCallback((x: number, y: number) => {
    const id = ++burstId.current;
    setBursts((b) => [...b.slice(-3), { id, x, y }]);
    setTimeout(() => setBursts((b) => b.filter((i) => i.id !== id)), 650);
  }, []);

  useEffect(() => {
    if (!isFinePointer) return;

    const applyMode = (next: Mode) => {
      if (modeRef.current !== next) {
        modeRef.current = next;
        setMode(next);
      }
    };

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);
    };

    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>(INTERACTIVE) ?? null;

      if (target?.closest(IGNORE)) return applyMode("ignore");
      applyMode(el ? "hover" : "idle");
    };

    const handleDown = (e: MouseEvent) => {
      setPressed(true);
      addBurst(e.clientX, e.clientY);
    };
    const handleUp = () => setPressed(false);
    const handleLeave = () => setIsVisible(false);
    const handleEnter = () => setIsVisible(true);

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mouseover", handleOver, { passive: true });
    window.addEventListener("mousedown", handleDown);
    window.addEventListener("mouseup", handleUp);
    document.addEventListener("mouseleave", handleLeave);
    document.addEventListener("mouseenter", handleEnter);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseover", handleOver);
      window.removeEventListener("mousedown", handleDown);
      window.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
      document.removeEventListener("mouseenter", handleEnter);
    };
  }, [isFinePointer, mouseX, mouseY, addBurst]);

  if (!isFinePointer) return null;

  const hammerScale = pressed
    ? 0.82
    : mode === "hover"
      ? 1.3
      : mode === "ignore"
        ? 0.75
        : 1;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[200] transition-opacity duration-200"
      style={{ opacity: isVisible ? 1 : 0 }}
    >
      {/* Spark trail */}
      {mode !== "ignore" &&
        TRAIL.map((t, i) => (
          <Spark
            key={i}
            x={mouseX}
            y={mouseY}
            size={t.size}
            stiffness={t.stiffness}
            damping={t.damping}
            visible={isVisible}
          />
        ))}

      {/* Link/button e hover: bijli ring */}
      <motion.div
        className="absolute left-0 top-0"
        style={{ x: sx, y: sy }}
      >
        <motion.span
          className="absolute -left-6 -top-6 h-12 w-12 rounded-full border border-dashed"
          style={{
            borderColor: BOLT,
            boxShadow: `0 0 14px ${BOLT}66, inset 0 0 10px ${BOLT}33`,
          }}
          initial={false}
          animate={{
            opacity: mode === "hover" ? 1 : 0,
            scale: mode === "hover" ? 1 : 0.4,
            rotate: mode === "hover" ? 360 : 0,
          }}
          transition={{
            opacity: { duration: 0.2 },
            scale: { duration: 0.2 },
            rotate: {
              duration: 4,
              repeat: mode === "hover" ? Infinity : 0,
              ease: "linear",
            },
          }}
        />
      </motion.div>

      {/* Hammer */}
      <motion.div className="absolute left-0 top-0" style={{ x: sx, y: sy }}>
        <div
          style={{
            marginLeft: -HAMMER_W / 2,
            marginTop: -HAMMER_H * 0.79,
            filter: `drop-shadow(0 0 7px ${BOLT}) drop-shadow(0 2px 3px rgba(0,0,0,0.6))`,
          }}
        >
          <motion.div
            style={{ rotate, transformOrigin: "50% 79%" }}
            animate={{ scale: hammerScale }}
            transition={{ type: "spring", stiffness: 500, damping: 26 }}
          >
            <HammerIcon />
          </motion.div>
        </div>
      </motion.div>

      {/* Click e bijli */}
      <AnimatePresence>
        {bursts.map((b) => (
          <StrikeBurst key={b.id} x={b.x} y={b.y} />
        ))}
      </AnimatePresence>
    </div>
  );
}