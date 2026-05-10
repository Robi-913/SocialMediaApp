"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { Post } from "../types";

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}z`;
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function LikeButton({
  liked,
  count,
  onToggle,
}: {
  liked: boolean;
  count: number;
  onToggle: () => void;
}) {
  return (
    <motion.button
      onClick={onToggle}
      className="flex items-center gap-1.5 group select-none"
      whileTap={{ scale: 0.88 }}
    >
      <motion.div
        className="relative w-8 h-8 rounded-full flex items-center justify-center"
        animate={{
          backgroundColor: liked ? "rgba(249, 168, 212, 0.25)" : "transparent",
        }}
        whileHover={{ backgroundColor: "rgba(249, 168, 212, 0.18)" }}
        transition={{ duration: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {liked ? (
            <motion.svg
              key="liked"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 20 }}
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="#f472b6"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </motion.svg>
          ) : (
            <motion.svg
              key="unliked"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="w-4 h-4 text-[#232323]/50 group-hover:text-[#f472b6]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.span
        key={count}
        initial={{ y: liked ? -6 : 6, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={`text-sm font-medium tabular-nums ${
          liked ? "text-pink-400" : "text-[#232323]/50"
        }`}
      >
        {formatCount(count)}
      </motion.span>
    </motion.button>
  );
}

function CommentButton({
  count,
  onClick,
}: {
  count: number;
  onClick?: () => void;
}) {
  return (
    <motion.button
      onClick={onClick}
      className="flex items-center gap-1.5 group select-none"
      whileTap={{ scale: 0.88 }}
    >
      <motion.div
        className="w-8 h-8 rounded-full flex items-center justify-center"
        whileHover={{ backgroundColor: "rgba(199, 202, 235, 0.25)" }}
        transition={{ duration: 0.2 }}
      >
        <svg
          className="w-4 h-4 text-[#232323]/50 group-hover:text-[#7c7fbb] transition-colors duration-200"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        </svg>
      </motion.div>
      <span className="text-sm font-medium text-[#232323]/50 group-hover:text-[#7c7fbb] transition-colors duration-200 tabular-nums">
        {formatCount(count)}
      </span>
    </motion.button>
  );
}

function Avatar({
  src,
  name,
  size = 38,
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

interface PostCardProps {
  post: Post;
  onLikeToggle: (postId: number, currentlyLiked: boolean) => void;
  onOpenModal: () => void;
}

export default function PostCard({
  post,
  onLikeToggle,
  onOpenModal,
}: PostCardProps) {
  const [liked, setLiked] = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);

    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount((c) => (newLiked ? c + 1 : c - 1));

    try {
      await onLikeToggle(post.id, liked);
    } catch {
      setLiked(liked);
      setLikeCount(post.likeCount);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <motion.article
      className="glass-card overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-5 pb-4">
        <Link href={`/profile/${post.author.id}`} className="flex items-center gap-3">
          <Avatar
            src={
              post.author.avatarUrl ||
              `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`
            }
            name={post.author.displayName}
          />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[#232323] text-sm leading-tight truncate">
              {post.author.displayName}
            </p>
            <p className="text-[#232323]/45 text-xs mt-0.5">
              @{post.author.username} · {timeAgo(post.createdAt)}
            </p>
          </div>
        </Link>
      </div>

      {/* Media */}
      {post.mediaUrl && (
        <motion.div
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
        </motion.div>
      )}

      {/* Content */}
      <div className="px-5 pb-4">
        <p className="text-[#232323]/80 text-sm leading-relaxed">
          {post.content}
        </p>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-gradient-to-r from-transparent via-[#232323]/10 to-transparent" />

      {/* Actions */}
      <div className="flex items-center gap-1 px-4 py-3">
        <LikeButton liked={liked} count={likeCount} onToggle={handleLike} />
        <CommentButton count={post.commentCount} onClick={onOpenModal} />
      </div>
    </motion.article>
  );
}
