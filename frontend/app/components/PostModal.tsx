"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { Post } from "../mock/feeddata";

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "acum";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}z`;
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function Avatar({
  src,
  name,
  size = 36,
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

interface Comment {
  id: string;
  content: string;
  author: { displayName: string; username: string; avatar: string };
  createdAt: string;
}

function getMockComments(): Comment[] {
  return [
    {
      id: "c1",
      content:
        "total de acord, exact asta simt când folosesc produse bine gândite 🙌",
      author: {
        displayName: "Ioana Vlad",
        username: "ioana.vlad",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ioana",
      },
      createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    },
    {
      id: "c2",
      content:
        "asta e filozofia din spatele oricărui produs mare. greu de executat, ușor de enunțat.",
      author: {
        displayName: "Stefan Mihai",
        username: "stefan.m",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Stefan",
      },
      createdAt: new Date(Date.now() - 55 * 60000).toISOString(),
    },
    {
      id: "c3",
      content: "bubble o să ajungă acolo, am încredere 🫧",
      author: {
        displayName: "Diana Barbu",
        username: "diana.b",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Diana",
      },
      createdAt: new Date(Date.now() - 80 * 60000).toISOString(),
    },
    {
      id: "c4",
      content:
        "exact mindset-ul corect când construiești ceva pentru oameni reali",
      author: {
        displayName: "Raul Marian",
        username: "raul.marian",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raul",
      },
      createdAt: new Date(Date.now() - 100 * 60000).toISOString(),
    },
  ];
}

function CommentItem({ comment, index }: { comment: Comment; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.05,
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="flex gap-3"
    >
      <Avatar
        src={comment.author.avatar}
        name={comment.author.displayName}
        size={30}
      />
      <div className="flex-1 min-w-0">
        <div className="glass rounded-2xl rounded-tl-sm px-3.5 py-2.5">
          <p className="text-xs font-semibold text-[var(--color-text)] mb-0.5">
            {comment.author.displayName}
            <span className="font-normal text-[var(--color-text-muted)] ml-1.5">
              @{comment.author.username}
            </span>
          </p>
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
            {comment.content}
          </p>
        </div>
        <p className="text-[10px] text-[var(--color-text-faint)] mt-1 px-1">
          {timeAgo(comment.createdAt)}
        </p>
      </div>
    </motion.div>
  );
}

interface PostModalProps {
  post: Post | null;
  onClose: () => void;
}

export default function PostModal({ post, onClose }: PostModalProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const commentsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (post) {
      setComments(getMockComments());
      setLiked(post.isLiked);
      setLikeCount(post.likeCount);
      setTimeout(() => inputRef.current?.focus(), 400);
    }
  }, [post]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = post ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [post]);

  const handleLike = () => {
    setLiked((v) => !v);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
    // TODO: POST /posts/:id/like
  };

  const handleSubmitComment = () => {
    if (!newComment.trim()) return;
    setComments((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}`,
        content: newComment.trim(),
        author: {
          displayName: "Alex Popescu",
          username: "alexpopescu",
          avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
        },
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewComment("");
    setTimeout(
      () => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
    // TODO: POST /posts/:id/comments
  };

  return (
    <AnimatePresence>
      {post && (
        <>
          {/* Backdrop — subtil, nu negru */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{
              backgroundColor: "rgba(199, 202, 235, 0.25)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          />

          {/* Modal */}
          <motion.div
            key="modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none"
          >
            <div className="glass-card pointer-events-auto w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
              {/* Close */}
              <div className="flex justify-end px-5 pt-4 flex-shrink-0">
                <motion.button
                  onClick={onClose}
                  whileHover={{ backgroundColor: "rgba(35,35,35,0.07)" }}
                  whileTap={{ scale: 0.92 }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--color-text-muted)]"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </motion.button>
              </div>

              {/* Post header + content */}
              <div className="px-6 pb-4 flex-shrink-0">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar
                    src={post.author.avatar}
                    name={post.author.displayName}
                    size={40}
                  />
                  <div>
                    <p className="font-semibold text-[var(--color-text)] text-sm">
                      {post.author.displayName}
                    </p>
                    <p className="text-[var(--color-text-faint)] text-xs">
                      @{post.author.username} · {timeAgo(post.createdAt)}
                    </p>
                  </div>
                </div>

                <p className="text-body text-[var(--color-text-muted)] leading-relaxed mb-4">
                  {post.content}
                </p>

                {/* Imagine */}
                {post.mediaUrl && (
                  <div className="rounded-2xl overflow-hidden mb-4 w-full">
                    <Image
                      src={post.mediaUrl}
                      alt="Post media"
                      width={640}
                      height={480}
                      className="w-full h-auto object-contain"
                      unoptimized
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4">
                  <motion.button
                    onClick={handleLike}
                    whileTap={{ scale: 0.88 }}
                    className="flex items-center gap-1.5 group"
                  >
                    <motion.div
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      animate={{
                        backgroundColor: liked
                          ? "rgba(249,168,212,0.25)"
                          : "transparent",
                      }}
                      whileHover={{ backgroundColor: "rgba(249,168,212,0.18)" }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4"
                        fill={liked ? "#f472b6" : "none"}
                        stroke={liked ? "#f472b6" : "currentColor"}
                        strokeWidth={1.8}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </motion.div>
                    <span
                      className={`text-sm font-medium tabular-nums ${liked ? "text-pink-400" : "text-[var(--color-text-muted)]"}`}
                    >
                      {formatCount(likeCount)}
                    </span>
                  </motion.button>

                  <div className="flex items-center gap-1.5 text-[var(--color-text-muted)]">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                    </svg>
                    <span className="text-sm font-medium tabular-nums">
                      {formatCount(comments.length)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="mx-6 h-px bg-gradient-to-r from-transparent via-[var(--color-periwinkle)]/50 to-transparent flex-shrink-0" />

              {/* Comments scroll */}
              <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4 min-h-0">
                {comments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-[var(--color-text-faint)]">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-8 h-8 mb-2"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"
                      />
                    </svg>
                    <p className="text-sm">Fii primul care comentează</p>
                  </div>
                ) : (
                  comments.map((c, i) => (
                    <CommentItem key={c.id} comment={c} index={i} />
                  ))
                )}
                <div ref={commentsEndRef} />
              </div>

              {/* Comment input */}
              <div className="px-6 py-4 flex-shrink-0 flex items-center gap-3 border-t border-[var(--color-periwinkle)]/20">
                <Avatar
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
                  name="Alex"
                  size={32}
                />
                <div className="glass flex-1 flex items-center gap-2 px-4 py-2.5 rounded-full">
                  <input
                    ref={inputRef}
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === "Enter" && handleSubmitComment()
                    }
                    placeholder="Scrie un comentariu..."
                    className="flex-1 bg-transparent text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] outline-none"
                  />
                  <AnimatePresence>
                    {newComment.trim() && (
                      <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 25,
                        }}
                        onClick={handleSubmitComment}
                        whileTap={{ scale: 0.88 }}
                        className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 bg-[var(--color-black)]"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="w-3.5 h-3.5 text-white"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
