"use client";

import { useEffect, useRef } from "react";

// Colors palette
// #F1FFE8 mint, #F3E3F3 lavender, #C7CAEB periwinkle, #F6C7FF violet

const ELLIPSES = [
  {
    id: 1,
    color: "243, 227, 243",
    width: 750,
    height: 550,
    left: -80,
    top: 50,
    speed: 0.12,
    opacity: 0.85,
    blur: 80,
  },
  {
    id: 2,
    color: "199, 202, 235",
    width: 650,
    height: 480,
    left: 520,
    top: -60,
    speed: 0.2,
    opacity: 0.75,
    blur: 100,
  },
  {
    id: 3,
    color: "246, 199, 255",
    width: 560,
    height: 420,
    left: 300,
    top: 380,
    speed: 0.08,
    opacity: 0.65,
    blur: 90,
  },
  {
    id: 4,
    color: "241, 255, 232",
    width: 600,
    height: 440,
    left: -60,
    top: 500,
    speed: 0.16,
    opacity: 0.8,
    blur: 85,
  },
  {
    id: 5,
    color: "199, 202, 235",
    width: 500,
    height: 360,
    left: 680,
    top: 480,
    speed: 0.22,
    opacity: 0.6,
    blur: 110,
  },
  {
    id: 6,
    color: "241, 255, 232",
    width: 440,
    height: 320,
    left: 750,
    top: 120,
    speed: 0.07,
    opacity: 0.7,
    blur: 75,
  },
  {
    id: 7,
    color: "243, 227, 243",
    width: 420,
    height: 300,
    left: 380,
    top: 700,
    speed: 0.18,
    opacity: 0.6,
    blur: 95,
  },
];

const GRADIENT_STOPS = [
  {
    angle: 135,
    c1: "rgba(241,255,232,1)",
    c2: "rgba(243,227,243,0.9)",
    c3: "rgba(199,202,235,0.8)",
  },
  {
    angle: 160,
    c1: "rgba(243,227,243,1)",
    c2: "rgba(246,199,255,0.85)",
    c3: "rgba(241,255,232,0.7)",
  },
  {
    angle: 115,
    c1: "rgba(199,202,235,1)",
    c2: "rgba(241,255,232,0.9)",
    c3: "rgba(246,199,255,0.75)",
  },
  {
    angle: 145,
    c1: "rgba(246,199,255,0.95)",
    c2: "rgba(199,202,235,0.85)",
    c3: "rgba(243,227,243,0.8)",
  },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpColor(
  c1: [number, number, number, number],
  c2: [number, number, number, number],
  t: number,
): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  const a = lerp(c1[3], c2[3], t).toFixed(2);
  return `rgba(${r},${g},${b},${a})`;
}

// Parse rgba string to [r,g,b,a]
function parseRgba(s: string): [number, number, number, number] {
  const m = s.match(/[\d.]+/g)!;
  return [+m[0], +m[1], +m[2], +m[3]];
}

export default function GradientBackground() {
  const ellipseRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const scrollYRef = useRef(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const getMaxScroll = () =>
      document.documentElement.scrollHeight - window.innerHeight;

    const handleScroll = () => {
      scrollYRef.current = window.scrollY;

      if (rafId.current) return;

      rafId.current = requestAnimationFrame(() => {
        const scroll = scrollYRef.current;
        const maxScroll = Math.max(getMaxScroll(), 1);

        ellipseRefs.current.forEach((el, i) => {
          if (!el) return;
          const offset = scroll * ELLIPSES[i].speed * -1;
          el.style.transform = `translateY(${offset}px)`;
        });

        const progress = Math.min(scroll / maxScroll, 1);

        const totalStops = GRADIENT_STOPS.length;
        const safeProgress =
          isNaN(progress) || !isFinite(progress)
            ? 0
            : Math.max(0, Math.min(progress, 0.9999));
        const scaled = safeProgress * (totalStops - 1);
        const idx = Math.max(0, Math.min(Math.floor(scaled), totalStops - 2));
        const t = Math.max(0, Math.min(scaled - idx, 1));

        const from = GRADIENT_STOPS[idx];
        const to = GRADIENT_STOPS[idx + 1];

        if (!from || !to) {
          rafId.current = null;
          return;
        }

        const angle = Math.round(lerp(from.angle, to.angle, t));
        const c1 = lerpColor(parseRgba(from.c1), parseRgba(to.c1), t);
        const c2 = lerpColor(parseRgba(from.c2), parseRgba(to.c2), t);
        const c3 = lerpColor(parseRgba(from.c3), parseRgba(to.c3), t);

        if (bgRef.current) {
          bgRef.current.style.background = `linear-gradient(${angle}deg, ${c1} 0%, ${c2} 50%, ${c3} 100%)`;
        }

        rafId.current = null;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div
        ref={bgRef}
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, rgba(241,255,232,1) 0%, rgba(243,227,243,0.9) 50%, rgba(199,202,235,0.8) 100%)`,
          transition: "background 0.05s linear",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 80% 60% at 15% 8%, rgba(243,227,243,0.6) 0%, transparent 55%),
            radial-gradient(ellipse 65% 50% at 85% 92%, rgba(241,255,232,0.65) 0%, transparent 50%),
            radial-gradient(ellipse 70% 50% at 75% 3%, rgba(199,202,235,0.5) 0%, transparent 48%)
          `,
        }}
      />

      {ELLIPSES.map((e, i) => (
        <div
          key={e.id}
          ref={(el) => {
            ellipseRefs.current[i] = el;
          }}
          style={{
            position: "absolute",
            left: e.left,
            top: e.top,
            width: e.width,
            height: e.height,
            borderRadius: "50%",
            background: `radial-gradient(ellipse at center, rgba(${e.color}, ${e.opacity}) 0%, transparent 68%)`,
            filter: `blur(${e.blur}px)`,
            willChange: "transform",
            pointerEvents: "none",
          }}
        />
      ))}
    </div>
  );
}
