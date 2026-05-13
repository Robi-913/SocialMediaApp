"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { FriendSuggestion, Notification } from "../types";

// ─── HELPERS ─────────────────────────────────────────────────────────────────

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "acum";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}z`;
}

function Avatar({
  src,
  name,
  size = 32,
}: {
  src: string;
  name: string;
  size?: number;
}) {
  return (
    <div
      className="rounded-full overflow-hidden glass-card flex-shrink-0 ring-1 ring-white/70"
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className="object-cover w-full h-full"
        unoptimized
      />
    </div>
  );
}

function notificationIcon(type: string, size: "sm" | "lg" = "sm") {
  const isLg = size === "lg";
  const containerClass = isLg ? "w-9 h-9" : "w-4 h-4";
  const iconClass = isLg ? "w-5 h-5" : "w-2.5 h-2.5";

  switch (type.toLowerCase()) {
    case "like":
      return (
        <div className={`${containerClass} rounded-full bg-pink-400/20 flex items-center justify-center flex-shrink-0`}>
          <svg viewBox="0 0 24 24" className={iconClass} fill="#f472b6">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
      );
    case "comment":
      return (
        <div className={`${containerClass} rounded-full bg-periwinkle/30 flex items-center justify-center flex-shrink-0`}>
          <svg
            viewBox="0 0 24 24"
            className={iconClass}
            fill="none"
            stroke="#7c7fbb"
            strokeWidth={2}
          >
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        </div>
      );
    case "friend_request":
    case "friend_accepted":
      return (
        <div className={`${containerClass} rounded-full bg-violet-200/40 flex items-center justify-center flex-shrink-0`}>
          <svg
            viewBox="0 0 24 24"
            className={iconClass}
            fill="none"
            stroke="#a78bfa"
            strokeWidth={2}
          >
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
          </svg>
        </div>
      );
  }
}

// ─── SECTION WRAPPER ─────────────────────────────────────────────────────────

function SidebarCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl px-4 py-4 ${className}`}
      style={{
        background: "rgba(255,255,255,0.55)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.7)",
        boxShadow:
          "0 2px 24px rgba(180,160,210,0.10), 0 1px 2px rgba(0,0,0,0.04)",
      }}
    >
      {children}
    </div>
  );
}




function FriendSuggestions({
  suggestions,
}: {
  suggestions: FriendSuggestion[];
}) {
  const [added, setAdded] = useState<Set<number>>(new Set());



  const handleAdd = async (id: number) => {
    setAdded((prev) => new Set([...prev, id]));

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/friends/request/${id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setAdded((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    } catch (err) {
      console.error("Friend request error:", err);
      setAdded((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };


  const handleRemove = async (id: number) => {
    setAdded((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`/api/friends/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setAdded((prev) => new Set([...prev, id]));
      }
    } catch (err) {
      console.error("Remove request error: ", err);
      setAdded((prev) => new Set([...prev, id]));
    }
  }



  return (
    <SidebarCard>
      <h3 className="text-sm font-semibold text-[#232323] mb-3 px-1">
        Friend Suggestions
      </h3>
      <div className="flex flex-col gap-0.5">
        {suggestions.map((s, i) => (
          <motion.div
            key={s.user.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.3 }}
            className="flex items-center gap-2.5 px-1 py-2 rounded-xl hover:bg-white/50 transition-colors"
          >
            <Link href={`/profile/${s.user.id}`} className="flex items-center gap-2.5 flex-1 min-w-0 hover:opacity-80 transition-opacity">
              <Avatar
                src={
                  s.user.avatarUrl ||
                  `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.user.username}`
                }
                name={s.user.displayName}
                size={34}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#232323] truncate leading-tight">
                  {s.user.displayName}
                </p>
                <p className="text-[10px] text-[#232323]/45 truncate">
                  {s.mutualFriendsCount} mutual friends
                </p>
              </div>
            </Link>
            <AnimatePresence mode="wait">
              {added.has(s.user.id) || s.user.friendStatus === "PENDING" ? (
                <motion.button
                  key="added"
                  onClick={() => { handleRemove(s.user.id) }}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium text-[#232323]/50"
                  style={{ background: "rgba(0,0,0,0.06)" }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Sent
                </motion.button>
              ) : (
                <motion.button
                  key="add"
                  onClick={() => handleAdd(s.user.id)}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold text-white"
                  style={{ background: "#232323" }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3 h-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 5v14M5 12h14"
                    />
                  </svg>
                  Adaugă
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </SidebarCard >
  );
}

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────

function NotificationsList() {
  const [items, setItems] = useState<Notification[]>([]);
  useEffect(() => {
    const fetchNotifications = async () => {
      const token = localStorage.getItem("token")
      if (!token) return

      try {
        const res = await fetch("/api/notifications", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setItems(data.data)
        }
      } catch (err) {
        console.error("Error fetching notifications: ", err)
      }
    }
    fetchNotifications();
  }, []);

  const markRead = async (id: number) => {
    const token = localStorage.getItem("token");
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
    try {
      await fetch(`/api/notifications/${id}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      })
    } catch (err) {
      console.error("Failed to mark read :", err)
    }
  };

  const markAllRead = async () => {
    const token = localStorage.getItem("token");
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await fetch("/api/notifications/read", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      })
    } catch (err) { console.error("Failed to mark read all: ", err) }
  };

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <SidebarCard>
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-[#232323]">Notifications</h3>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded-full"
              style={{
                background: "linear-gradient(135deg, #f472b6, #a78bfa)",
              }}
            >
              {unreadCount}
            </motion.span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-[10px] text-[#232323]/50 hover:text-[#232323] transition-colors"
          >
            Marchează tot
          </button>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        {items.map((n, i) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            onClick={() => markRead(n.id)}
            className={`flex items-start gap-2.5 px-1 py-2 rounded-xl transition-colors cursor-pointer ${!n.isRead ? "bg-white/60 hover:bg-white/70" : "hover:bg-white/40"
              }`}
          >
            <div className="relative flex-shrink-0 mt-0.5">
              {notificationIcon(n.type, "lg")}
            </div>
            <div className="flex-1 min-w-0 flex flex-col justify-center">
              <p className="text-xs text-[#232323] leading-snug">
                {n.message}
              </p>
              <p className="text-[10px] text-[#232323]/40 mt-0.5">
                {timeAgo(n.createdAt)}
              </p>
            </div>
            {!n.isRead && (
              <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-br from-pink-400 to-violet-400 flex-shrink-0 mt-1.5" />
            )}
          </motion.div>
        ))}
      </div>
    </SidebarCard>
  );
}

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────

interface RightSidebarProps {
  suggestions: FriendSuggestion[];
  notifications: Notification[];
}

export default function RightSidebar({
  suggestions,
  notifications,
}: RightSidebarProps) {
  return (
    <aside className="flex flex-col gap-4">
      <FriendSuggestions suggestions={suggestions} />
      <NotificationsList notifications={notifications} />
    </aside>
  );
}
