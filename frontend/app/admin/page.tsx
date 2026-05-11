"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { apiFetch, getStoredUser } from "../lib/api";
import type { ModerationStatus, PagedResponse, Post } from "../types";

// Status pill colors track the design tokens in app/globals.css
const STATUS_META: Record<
  ModerationStatus,
  { label: string; bg: string; fg: string }
> = {
  NOT_PROCESSED: {
    label: "Awaiting",
    bg: "rgba(199, 202, 235, 0.35)",
    fg: "#5a5f99",
  },
  VALIDATED: {
    label: "Validated",
    bg: "rgba(223, 252, 217, 0.6)",
    fg: "#5a8f50",
  },
  FLAGGED: {
    label: "Flagged",
    bg: "rgba(246, 199, 255, 0.4)",
    fg: "#9b4caf",
  },
  BAD_CONTENT: {
    label: "Bad content",
    bg: "rgba(254, 202, 202, 0.55)",
    fg: "#b03a3a",
  },
};

const TABS: { key: ModerationStatus; label: string }[] = [
  { key: "FLAGGED", label: "Flagged" },
  { key: "BAD_CONTENT", label: "Bad content" },
  { key: "NOT_PROCESSED", label: "Awaiting" },
  { key: "VALIDATED", label: "Validated" },
];

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function StatusPill({ status }: { status: ModerationStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase"
      style={{
        background: meta.bg,
        color: meta.fg,
        fontFamily: "var(--font-body)",
      }}
    >
      {meta.label}
    </span>
  );
}

function Avatar({
  src,
  name,
  size = 40,
}: {
  src: string;
  name: string;
  size?: number;
}) {
  return (
    <div
      className="rounded-full overflow-hidden flex-shrink-0 ring-2 ring-white/60"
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

interface AdminPostCardProps {
  post: Post;
  onSetStatus: (id: number, status: ModerationStatus) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  busyId: number | null;
}

function AdminPostCard({
  post,
  onSetStatus,
  onDelete,
  busyId,
}: AdminPostCardProps) {
  const busy = busyId === post.id;

  const authorAvatar =
    post.author.avatarUrl ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card overflow-hidden"
    >
      <div className="flex items-center gap-3 px-5 pt-5 pb-3">
        <Link
          href={`/profile/${post.author.id}`}
          className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity"
        >
          <Avatar src={authorAvatar} name={post.author.displayName} />
          <div className="min-w-0">
            <p className="font-semibold text-[var(--color-text)] text-sm leading-tight truncate">
              {post.author.displayName}
            </p>
            <p className="text-[var(--color-text-faint)] text-xs mt-0.5">
              @{post.author.username} · {timeAgo(post.createdAt)}
            </p>
          </div>
        </Link>
        <div className="ml-auto">
          <StatusPill status={post.moderationStatus} />
        </div>
      </div>

      {post.mediaUrl && (
        <div
          className="mx-5 mb-4 rounded-xl overflow-hidden"
          style={{ aspectRatio: "4/3" }}
        >
          <Image
            src={post.mediaUrl}
            alt="Post media"
            width={600}
            height={450}
            className="w-full h-full object-cover"
            unoptimized
          />
        </div>
      )}

      <div className="px-5 pb-4">
        <p className="text-[var(--color-text)]/80 text-sm leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      <div className="mx-5 h-px bg-gradient-to-r from-transparent via-[var(--color-text)]/10 to-transparent" />

      <div className="flex flex-wrap items-center gap-2 px-5 py-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={busy || post.moderationStatus === "VALIDATED"}
          onClick={() => onSetStatus(post.id, "VALIDATED")}
          className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            fontFamily: "var(--font-body)",
            background: "rgba(223, 252, 217, 0.6)",
            color: "#3e7a36",
          }}
        >
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Validate
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={busy || post.moderationStatus === "FLAGGED"}
          onClick={() => onSetStatus(post.id, "FLAGGED")}
          className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            fontFamily: "var(--font-body)",
            background: "rgba(246, 199, 255, 0.4)",
            color: "#9b4caf",
          }}
        >
          Flag
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={busy || post.moderationStatus === "BAD_CONTENT"}
          onClick={() => onSetStatus(post.id, "BAD_CONTENT")}
          className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            fontFamily: "var(--font-body)",
            background: "rgba(254, 202, 202, 0.55)",
            color: "#b03a3a",
          }}
        >
          Mark bad
        </motion.button>

        <div className="ml-auto">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={busy}
            onClick={() => onDelete(post.id)}
            className="flex items-center gap-1.5 rounded-full border border-[var(--color-text)]/10 bg-white/50 px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-muted)] hover:text-red-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ fontFamily: "var(--font-body)" }}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            </svg>
            Delete
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

function EmptyState({ status }: { status: ModerationStatus }) {
  const meta = STATUS_META[status];
  return (
    <div className="glass-card flex flex-col items-center justify-center gap-3 py-16 px-6 text-center">
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center"
        style={{ background: meta.bg, color: meta.fg }}
      >
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <p
        className="text-sm font-semibold text-[var(--color-text)]"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Nothing in {meta.label.toLowerCase()}
      </p>
      <p
        className="text-xs text-[var(--color-text-faint)]"
        style={{ fontFamily: "var(--font-body)" }}
      >
        New posts will appear here as the moderation pipeline processes them.
      </p>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [activeStatus, setActiveStatus] = useState<ModerationStatus>("FLAGGED");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored || stored.role !== "ADMIN") {
      setAuthorized(false);
      router.replace("/home");
      return;
    }
    setAuthorized(true);
  }, [router]);

  useEffect(() => {
    if (!authorized) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    apiFetch<PagedResponse<Post>>(
      `/api/admin/content?status=${activeStatus}&page=1&limit=50`
    )
      .then((data) => {
        if (cancelled) return;
        setPosts(data.data ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load");
        setPosts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authorized, activeStatus]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 2200);
  };

  const handleSetStatus = async (id: number, next: ModerationStatus) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/admin/content/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: next }),
      });
      setPosts((curr) => curr.filter((p) => p.id !== id));
      flash(`Marked as ${STATUS_META[next].label.toLowerCase()}`);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this post? This action soft-deletes it.")) return;
    setBusyId(id);
    try {
      await apiFetch(`/api/admin/content/${id}`, { method: "DELETE" });
      setPosts((curr) => curr.filter((p) => p.id !== id));
      flash("Post deleted");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  };

  const headerSubtitle = useMemo(() => {
    if (loading) return "Loading…";
    if (error) return error;
    return `${posts.length} ${posts.length === 1 ? "post" : "posts"} in ${STATUS_META[activeStatus].label.toLowerCase()}`;
  }, [loading, error, posts.length, activeStatus]);

  if (authorized === null) {
    return (
      <div className="min-h-screen bg-gradient-radial flex items-center justify-center">
        <div className="text-[var(--color-text-faint)] text-sm">Loading…</div>
      </div>
    );
  }

  if (authorized === false) {
    return null;
  }

  const user = getStoredUser();

  return (
    <div className="min-h-screen bg-gradient-radial pb-20">
      {/* Admin Header */}
      <div className="sticky top-0 z-50 border-b border-black/10 bg-[#faf9fc]/95 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold text-[var(--color-text)]">Admin</span>
            <span className="text-[var(--color-text-faint)]">•</span>
            <span className="text-[var(--color-text-muted)]">Moderation</span>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              router.push("/login");
            }}
            className="px-3 py-1.5 rounded text-sm text-[var(--color-text-muted)] hover:text-red-600 hover:bg-red-100/50 transition-all"
          >
            Logout
          </button>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-6 pt-8">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex-1">
            <p
              className="text-xs uppercase tracking-[0.18em] text-[var(--color-text-faint)]"
              style={{ fontFamily: "var(--font-body)" }}
            >
              Moderation
            </p>
            <h1
              className="mt-1 text-3xl font-bold text-gradient"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Admin queue
            </h1>
            <p
              className="mt-1 text-sm text-[var(--color-text-muted)]"
              style={{ fontFamily: "var(--font-body)" }}
            >
              {headerSubtitle}
            </p>
          </div>
          <Link
            href="/admin/users"
            className="mt-1 px-4 py-2 rounded-lg bg-[var(--color-periwinkle)]/40 hover:bg-[var(--color-periwinkle)]/60 text-[#5a5f99] font-semibold text-sm transition-all"
          >
            Manage Users
          </Link>
        </div>

        {/* Tabs */}
        <div className="glass-card flex items-center gap-1 p-1 mb-6">
          {TABS.map((tab) => {
            const active = tab.key === activeStatus;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveStatus(tab.key)}
                className="relative flex-1 rounded-full px-3 py-2 text-xs font-semibold transition-colors"
                style={{
                  fontFamily: "var(--font-body)",
                  color: active ? "#fff" : "var(--color-text-muted)",
                }}
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ background: "var(--color-black)" }}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* List */}
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card py-12 text-center text-sm text-[var(--color-text-faint)]"
              >
                Loading {STATUS_META[activeStatus].label.toLowerCase()} posts…
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card py-12 text-center text-sm text-red-400"
              >
                {error}
              </motion.div>
            ) : posts.length === 0 ? (
              <EmptyState key="empty" status={activeStatus} />
            ) : (
              posts.map((post) => (
                <AdminPostCard
                  key={post.id}
                  post={post}
                  busyId={busyId}
                  onSetStatus={handleSetStatus}
                  onDelete={handleDelete}
                />
              ))
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-8 left-1/2 glass-card px-5 py-3 text-sm font-semibold text-[var(--color-text)]"
            style={{ fontFamily: "var(--font-body)" }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
