"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";

const IN_DURATION = 600;
const OUT_DURATION = 600;

interface TransitionContextType {
  trigger: (href: string) => void;
  phase: "idle" | "in" | "out";
}

const TransitionContext = createContext<TransitionContextType>({
  trigger: () => {},
  phase: "idle",
});

export const usePageTransition = () => useContext(TransitionContext);

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");
  const busy = useRef(false);

  useEffect(() => {
    if (phase === "in") {
      setPhase("out");

      const timer = setTimeout(() => {
        setPhase("idle");
        busy.current = false;
      }, OUT_DURATION);

      return () => clearTimeout(timer);
    }
  }, [pathname]);

  const trigger = useCallback(
    (href: string) => {
      if (busy.current || href === pathname) return;
      busy.current = true;

      setPhase("in");

      // Schimbăm ruta fix la finalul animației de intrare
      setTimeout(() => {
        router.push(href);
      }, IN_DURATION);
    },
    [router, pathname],
  );

  return (
    <TransitionContext.Provider value={{ trigger, phase }}>
      {children}
      <CurtainOverlay phase={phase} />
    </TransitionContext.Provider>
  );
}

function CurtainOverlay({ phase }: { phase: "idle" | "in" | "out" }) {
  const getTransform = () => {
    switch (phase) {
      case "in":
        return "translateY(0)";
      case "out":
        return "translateY(-100%)";
      default:
        return "translateY(100%)";
    }
  };

  const getTransition = () => {
    if (phase === "idle") return "none";

    if (phase === "in") {
      return `transform ${IN_DURATION}ms cubic-bezier(0.32, 0, 0.67, 0)`;
    }

    return `transform ${OUT_DURATION}ms cubic-bezier(0.33, 1, 0.68, 1)`;
  };

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        height: "150vh",
        top: "-25vh",
        zIndex: 9999,
        pointerEvents: phase === "idle" ? "none" : "all",
        transform: getTransform(),
        transition: getTransition(),
        willChange: "transform",
        background: `linear-gradient(180deg, 
          rgba(243, 227, 243, 0) 0%, 
          #F3E3F3 15%, 
          #F1FFE8 50%, 
          #C7CAEB 85%, 
          rgba(243, 227, 243, 0) 100%)`,
      }}
    />
  );
}

export function TransitionLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const { trigger } = usePageTransition();
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        trigger(href);
      }}
    >
      {children}
    </a>
  );
}
