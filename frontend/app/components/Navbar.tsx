"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TransitionLink } from "./PageTransition";
import { AnimatePresence, motion } from "framer-motion";

interface AppNavbarProps {
  user?: {
    username: string;
    avatar?: string;
  };
}

const NAV_ITEMS = [
  {
    key: "home",
    href: "/home",
    label: "Home",
    icon: (active: boolean) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
        <path d="M9 21V12h6v9" />
      </svg>
    ),
  },
  {
    key: "messages",
    href: "/messages",
    label: "Messages",
    icon: (active: boolean) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    key: "search",
    href: "/search",
    label: "Search",
    icon: (active: boolean) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={active ? "2.5" : "2"}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    key: "notifications",
    href: "/notifications",
    label: "Notifications",
    icon: (active: boolean) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    ),
  },
];

export default function AppNavbar({
  user = { username: "Guest" },
}: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [isProfileHovered, setIsProfileHovered] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!hoveredKey) {
      setPillStyle((s) => ({ ...s, opacity: 0 }));
      return;
    }
    const el = itemRefs.current[hoveredKey];
    const container = el?.closest(".nav-icons-container") as HTMLElement | null;
    if (!el || !container) return;

    const elRect = el.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    setPillStyle({
      left: elRect.left - containerRect.left,
      width: elRect.width,
      opacity: 1,
    });
  }, [hoveredKey]);

  const initials = user.username.slice(0, 2).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-10 pt-5">
      <nav className="glass-nav flex items-center justify-between px-6 py-3 rounded-2xl ">
        {/* Left Section - Logo */}
        <div className="flex flex-1 justify-start">
          <Link href="/home" className="flex-shrink-0">
            <img src="/assets/Logo.svg" alt="Bubble" className="h-7" />
          </Link>
        </div>

        {/* Center Section - Icons */}
        <div className="flex-[2] flex justify-center">
          <div
            className="nav-icons-container relative flex items-center gap-4 px-2 py-1"
            onMouseLeave={() => setHoveredKey(null)}
          >
            {/* Sliding hover pill */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: "50%",
                transform: "translateY(-50%)",
                left: pillStyle.left,
                width: pillStyle.width,
                height: "85%",
                borderRadius: "9999px",
                background: "rgba(35, 35, 35, 0.05)",
                opacity: pillStyle.opacity,
                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                pointerEvents: "none",
                zIndex: 0,
              }}
            />

            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <TransitionLink
                  key={item.key}
                  href={item.href}
                  className="relative z-10"
                >
                  <span
                    ref={(el) => {
                      itemRefs.current[item.key] = el;
                    }}
                    onMouseEnter={() => setHoveredKey(item.key)}
                    className="flex items-center justify-center transition-all duration-200"
                    style={{
                      width: 48,
                      height: 44,
                      // Culoarea ceruta: #232323 (cu opacitate la cele inactive pentru contrast)
                      color: isActive ? "#232323" : "rgba(35, 35, 35, 0.8)",
                    }}
                    title={item.label}
                  >
                    {item.icon(isActive)}

                    {isActive && (
                      <span
                        style={{
                          position: "absolute",
                          bottom: 2,
                          left: "50%",
                          transform: "translateX(-50%)",
                          width: 4,
                          height: 4,
                          borderRadius: "50%",
                          background: "#232323",
                        }}
                      />
                    )}
                  </span>
                </TransitionLink>
              );
            })}
          </div>
        </div>

        {/* Profile */}
        <div className="flex flex-1 justify-end">
          <div
            className="relative"
            onMouseEnter={() => setIsProfileHovered(true)}
            onMouseLeave={() => setIsProfileHovered(false)}
          >
            <TransitionLink href="/profile">
              <div
                className="relative flex items-center justify-center rounded-full overflow-hidden cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
                style={{
                  width: 40,
                  height: 40,
                  background: "var(--gradient-linear, #f0f0f0)",
                  border: "1.5px solid rgba(35, 35, 35, 0.1)",
                }}
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span
                    style={{ fontWeight: 700, fontSize: 13, color: "#232323" }}
                  >
                    {initials}
                  </span>
                )}
              </div>
            </TransitionLink>

            {/* Logout Dropdown */}
            <AnimatePresence>
              {isProfileHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95, x: "-50%" }}
                  animate={{ opacity: 1, y: 0, scale: 1, x: "-50%" }}
                  exit={{ opacity: 0, y: 10, scale: 0.95, x: "-50%" }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-1/2 top-full mt-3 w-auto min-w-[120px] glass-card overflow-hidden shadow-xl"
                  style={{ borderRadius: "12px", border: "1px solid rgba(35, 35, 35, 0.08)" }}
                >
                  <button
                    onClick={handleLogout}
                    className="w-full px-5 py-3 text-sm font-semibold text-red-500 hover:bg-[rgba(35,35,35,0.05)] transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                    style={{ fontFamily: "var(--font-body)" }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Log out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>
    </div>
  );
}
