"use client";

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import AppNavbar from "../components/Navbar";
import type { MinimalUserDto, Notification } from "../types";

export interface PendingFriendRequestDto {
  requestId: number;
  fromUser: MinimalUserDto;
  createdAt: string;
}

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function Avatar({
  user,
  size = 44,
}: {
  user: MinimalUserDto;
  size?: number;
}) {
  const avatar = user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`;
  return (
    <div
      className="rounded-full overflow-hidden flex-shrink-0 ring-2 ring-white/70"
      style={{ width: size, height: size }}
    >
      <Image
        src={avatar}
        alt={user.displayName}
        width={size}
        height={size}
        className="h-full w-full object-cover"
        unoptimized
      />
    </div>
  );
}

function BellIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function notificationIcon(type: string) {
  const baseClass =
    "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-white/80 ring-2 ring-white/70";

  const t = type.toLowerCase();
  if (t === "like") {
    return (
      <div className={`${baseClass} bg-pink-100 text-pink-400`}>
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
    );
  }

  if (t === "comment") {
    return (
      <div className={`${baseClass} bg-[var(--color-periwinkle)]/30 text-[#7c7fbb]`}>
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </div>
    );
  }

  if (t === "friend_accepted" || t === "friend_request") {
    return (
      <div className={`${baseClass} bg-[var(--color-mint-soft)] text-[#5a8f50]`}>
        <CheckIcon />
      </div>
    );
  }

  return (
    <div className={`${baseClass} bg-white text-[var(--color-text-muted)]`}>
      <BellIcon />
    </div>
  );
}

import Link from "next/link";

function FriendRequestCard({
  request,
  status,
  onAccept,
  onDelete,
}: {
  request: PendingFriendRequestDto;
  status?: "accepted";
  onAccept: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="glass-card p-4"
    >
      <Link href={`/profile/${request.fromUser.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
        <Avatar user={request.fromUser} size={48} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">
            {request.fromUser.displayName}
          </p>
          <p className="truncate text-xs text-[var(--color-text-faint)]">
            @{request.fromUser.username}
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-faint)]">
            {timeAgo(request.createdAt)} ago
          </p>
        </div>
      </Link>

      <div className="mt-4 flex items-center gap-2">
        {status === "accepted" ? (
          <div className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-white/65 bg-white/50 px-3 py-2 text-sm font-semibold text-[var(--color-text-muted)]">
            <CheckIcon />
            Accepted
          </div>
        ) : (
          <>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onAccept}
              className="flex flex-1 items-center justify-center gap-2 rounded-[8px] bg-[var(--color-black)] px-3 py-2 text-sm font-semibold text-white"
            >
              <CheckIcon />
              Accept
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onDelete}
              className="flex flex-1 items-center justify-center gap-2 rounded-[8px] border border-[rgba(35,35,35,0.12)] bg-white/45 px-3 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:bg-white/65"
            >
              <XIcon />
              Delete
            </motion.button>
          </>
        )}
      </div>
    </motion.article>
  );
}

function ActivityRow({
  item,
  onMarkRead,
}: {
  item: Notification;
  onMarkRead: () => void;
}) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-card cursor-pointer p-4 transition-transform hover:-translate-y-0.5 ${item.isRead ? "opacity-80" : ""
        }`}
      onClick={onMarkRead}
    >
      <div className="flex items-start gap-3">
        {notificationIcon(item.type)}
        <div className="min-w-0 flex-1 flex flex-col justify-center min-h-[44px]">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm leading-relaxed text-[var(--color-text)]">
              {item.message}
            </p>
            {!item.isRead && (
              <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-gradient-to-br from-pink-400 to-violet-400" />
            )}
          </div>
          <p className="mt-1 text-xs text-[var(--color-text-faint)]">
            {timeAgo(item.createdAt)} ago
          </p>
        </div>
      </div>
    </motion.article>
  );
}

function SummaryCard({
  unreadCount,
  requestCount,
  totalCount,
}: {
  unreadCount: number;
  requestCount: number;
  totalCount: number;
}) {
  return (
    <aside className="glass-card h-fit p-5 lg:sticky lg:top-36">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/55 text-[var(--color-text)] ring-1 ring-white/70">
          <BellIcon />
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--color-text)]">
            Activity
          </p>
          <p className="text-xs text-[var(--color-text-faint)]">
            {unreadCount} unread
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
        <div className="rounded-[8px] border border-white/65 bg-white/35 px-3 py-3">
          <p className="text-xl font-bold text-[var(--color-text)]">
            {requestCount}
          </p>
          <p className="text-xs text-[var(--color-text-faint)]">Requests</p>
        </div>
        <div className="rounded-[8px] border border-white/65 bg-white/35 px-3 py-3">
          <p className="text-xl font-bold text-[var(--color-text)]">
            {unreadCount}
          </p>
          <p className="text-xs text-[var(--color-text-faint)]">Unread</p>
        </div>
        <div className="rounded-[8px] border border-white/65 bg-white/35 px-3 py-3">
          <p className="text-xl font-bold text-[var(--color-text)]">
            {totalCount}
          </p>
          <p className="text-xs text-[var(--color-text-faint)]">Total</p>
        </div>
      </div>
    </aside>
  );
}

export default function NotificationsPage() {
  const [mounted, setMounted] = useState(false);
  const [navUser, setNavUser] = useState({
    username: "User",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
  });
  const [requests, setRequests] = useState<PendingFriendRequestDto[]>([]);
  const [acceptedRequests, setAcceptedRequests] = useState<Set<number>>(
    () => new Set(),
  );
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    setMounted(true);

    const stored = localStorage.getItem("user");
    if (stored) {
      try {
        const u = JSON.parse(stored);
        setNavUser({
          username: u.username ?? "User",
          avatar:
            u.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username ?? "user"}`,
        });
      } catch {}
    }
    const token = localStorage.getItem("token");
    if (!token) return;

    fetch("/api/friends/requests?limit=50", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setRequests(data.data ?? []);
      })
      .catch((err) => console.error("Failed to fetch friend requests", err));

    fetch("/api/notifications", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setItems(data.data ?? []);
      })
      .catch((err) => console.error("Failed to fetch notifications", err));
  }, []);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.isRead).length,
    [items],
  );

  const markRead = (id: number) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isRead: true } : item,
      ),
    );
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`/api/notifications/${id}/read`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    }).catch((err) => console.error("Error marking read", err));
  };

  const markAllRead = () => {
    setItems((current) => current.map((item) => ({ ...item, isRead: true })));
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`/api/notifications/read`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
    }).catch((err) => console.error("Error marking all read", err));
  };

  const acceptRequest = async (id: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Optimistic UI update: show "Accepted" state instantly
    setAcceptedRequests((current) => new Set(current).add(id));

    // Remove the card visually after 1.2s so the user has time to see the feedback
    setTimeout(() => {
      setRequests((current) => current.filter((request) => request.requestId !== id));
    }, 1200);

    try {
      const res = await fetch(`/api/friends/request/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "ACCEPT" }),
      });
      if (!res.ok) {
        // Revert if error
        setAcceptedRequests((current) => {
          const next = new Set(current);
          next.delete(id);
          return next;
        });
      }
    } catch (err) {
      console.error("Error accepting request", err);
      setAcceptedRequests((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };

  const deleteRequest = async (id: number) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Optimistic UI update: delete instantly
    setRequests((current) => current.filter((request) => request.requestId !== id));

    try {
      await fetch(`/api/friends/request/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "REJECT" }),
      });
    } catch (err) {
      console.error("Error rejecting request", err);
    }
  };

  if (!mounted) return null;

  return (
    <div>
      <AppNavbar user={navUser} />

      <main className="mx-auto w-full max-w-[1120px] px-6 pb-20 pt-36 sm:px-8 lg:px-10">
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <h1
              className="text-5xl font-bold leading-none text-[var(--color-text)] md:text-7xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              notifications
            </h1>
            <p
              className="mt-2 text-3xl font-bold leading-none text-[var(--color-text-muted)] md:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              friend requests & activity
            </p>
          </div>

          {unreadCount > 0 && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={markAllRead}
              className="w-fit rounded-full border border-[rgba(35,35,35,0.12)] bg-white/45 px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:bg-white/65"
            >
              Mark all read
            </motion.button>
          )}
        </motion.header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="flex flex-col gap-10">
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase text-[var(--color-text-faint)]">
                  Friend requests
                </h2>
                <span className="text-xs font-semibold text-[var(--color-text-faint)]">
                  {requests.length}
                </span>
              </div>

              <AnimatePresence mode="popLayout">
                {requests.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {requests.map((request) => (
                      <FriendRequestCard
                        key={request.requestId}
                        request={request}
                        status={
                          acceptedRequests.has(request.requestId)
                            ? "accepted"
                            : undefined
                        }
                        onAccept={() => acceptRequest(request.requestId)}
                        onDelete={() => deleteRequest(request.requestId)}
                      />
                    ))}
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-[8px] border border-white/65 bg-white/35 px-4 py-5 text-sm text-[var(--color-text-faint)]"
                  >
                    No pending requests.
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase text-[var(--color-text-faint)]">
                  Latest activity
                </h2>
                <span className="text-xs font-semibold text-[var(--color-text-faint)]">
                  {unreadCount} unread
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {items.map((item) => (
                  <ActivityRow
                    key={item.id}
                    item={item}
                    onMarkRead={() => markRead(item.id)}
                  />
                ))}
              </div>
            </section>
          </div>

          <SummaryCard
            unreadCount={unreadCount}
            requestCount={requests.length}
            totalCount={items.length + requests.length}
          />
        </div>
      </main>
    </div>
  );
}
