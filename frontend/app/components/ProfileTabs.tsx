"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import PostModal from "./PostModal";
import type { Post } from "../mock/feeddata";
import type { FriendSuggestion } from "../mock/feeddata";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
// TODO: înlocuiește cu GET /users/:userId/posts și GET /friends

const mockProfilePosts: Post[] = [
  {
    id: "p1",
    content:
      "the best interfaces disappear. you stop seeing the app and start just living in it. that's what we're building.",
    mediaUrl:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
    author: {
      id: "u1",
      username: "alexpopescu",
      displayName: "Alex Popescu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    likeCount: 121,
    commentCount: 10,
    isLiked: false,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: "p2",
    content: "golden hour walks are the best reset button.",
    mediaUrl:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
    author: {
      id: "u1",
      username: "alexpopescu",
      displayName: "Alex Popescu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    likeCount: 209,
    commentCount: 15,
    isLiked: true,
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
  },
  {
    id: "p3",
    content: "reminder that 'done' is better than 'perfect'. ship the thing.",
    mediaUrl: null,
    author: {
      id: "u1",
      username: "alexpopescu",
      displayName: "Alex Popescu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    likeCount: 317,
    commentCount: 42,
    isLiked: false,
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: "p4",
    content:
      "coffee shop offices are underrated. two oat lattes in and I've shipped more than in a week of WFH.",
    mediaUrl:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
    author: {
      id: "u1",
      username: "alexpopescu",
      displayName: "Alex Popescu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    likeCount: 73,
    commentCount: 19,
    isLiked: false,
    createdAt: new Date(Date.now() - 30 * 3600000).toISOString(),
  },
  {
    id: "p5",
    content:
      "just found out you can chain CSS @layer with custom properties to build scoped design tokens.",
    mediaUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    author: {
      id: "u1",
      username: "alexpopescu",
      displayName: "Alex Popescu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    likeCount: 55,
    commentCount: 8,
    isLiked: true,
    createdAt: new Date(Date.now() - 48 * 3600000).toISOString(),
  },
  {
    id: "p6",
    content: "consistency is the only real flex in this industry.",
    mediaUrl: null,
    author: {
      id: "u1",
      username: "alexpopescu",
      displayName: "Alex Popescu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    likeCount: 188,
    commentCount: 31,
    isLiked: false,
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
  },
];

const mockFriends: FriendSuggestion[] = [
  {
    id: "f1",
    username: "mariapop",
    displayName: "Maria Pop",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
    mutualFriends: 5,
  },
  {
    id: "f2",
    username: "andrei.dev",
    displayName: "Andrei Ionescu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Andrei",
    mutualFriends: 3,
  },
  {
    id: "f3",
    username: "raluca.ux",
    displayName: "Raluca Dinu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raluca",
    mutualFriends: 8,
  },
  {
    id: "f4",
    username: "bogdan.codes",
    displayName: "Bogdan Marin",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bogdan",
    mutualFriends: 2,
  },
  {
    id: "f5",
    username: "ioana.vlad",
    displayName: "Ioana Vlad",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ioana",
    mutualFriends: 6,
  },
  {
    id: "f6",
    username: "stefan.m",
    displayName: "Stefan Mihai",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Stefan",
    mutualFriends: 1,
  },
  {
    id: "f7",
    username: "diana.b",
    displayName: "Diana Barbu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Diana",
    mutualFriends: 9,
  },
  {
    id: "f8",
    username: "cristi.pop",
    displayName: "Cristi Pop",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Cristi",
    mutualFriends: 4,
  },
];

// ─── TAB BAR ─────────────────────────────────────────────────────────────────

type Tab = "posts" | "friends";

function TabBar({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
}) {
  return (
    <div className="flex items-center gap-1 mb-8">
      {(["posts", "friends"] as Tab[]).map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className="relative px-5 py-2 rounded-full text-sm font-semibold capitalize transition-colors"
          style={{
            fontFamily: "var(--font-body)",
            color:
              active === tab ? "var(--color-text)" : "var(--color-text-muted)",
          }}
        >
          {active === tab && (
            <motion.div
              layoutId="tab-pill"
              className="absolute inset-0 rounded-full"
              style={{
                background: "rgba(255,255,255,0.7)",
                border: "1px solid rgba(199,202,235,0.4)",
              }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative z-10">
            {tab === "posts" ? "Posts" : "Friends"}
          </span>
        </button>
      ))}
    </div>
  );
}

function PostGridCard({ post, onClick }: { post: Post; onClick: () => void }) {
  return (
    <motion.div
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, boxShadow: "0 8px 32px rgba(199,202,235,0.25)" }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card cursor-pointer overflow-hidden flex flex-col"
    >
      {/* Image */}
      {post.mediaUrl && (
        <div className="w-full overflow-hidden" style={{ aspectRatio: "4/3" }}>
          <Image
            src={post.mediaUrl}
            alt="Post"
            width={400}
            height={300}
            className="w-full h-full object-cover"
            unoptimized
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <p
          className="text-sm text-[var(--color-text-muted)] leading-relaxed line-clamp-3"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {post.content}
        </p>

        {/* Stats */}
        <div className="flex items-center gap-4 mt-auto pt-2 border-t border-[var(--color-periwinkle)]/20">
          <div className="flex items-center gap-1.5 text-[var(--color-text-faint)]">
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5"
              fill={post.isLiked ? "#f472b6" : "none"}
              stroke={post.isLiked ? "#f472b6" : "currentColor"}
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span className="text-xs font-medium tabular-nums">
              {post.likeCount}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[var(--color-text-faint)]">
            <svg
              viewBox="0 0 24 24"
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <span className="text-xs font-medium tabular-nums">
              {post.commentCount}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function FriendCard({ friend }: { friend: FriendSuggestion }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card flex flex-col items-center gap-3 p-5 text-center"
    >
      <div
        className="rounded-full p-[2px] flex-shrink-0"
        style={{ background: "var(--border-gradient)" }}
      >
        <div
          className="rounded-full overflow-hidden bg-[var(--color-bg)]"
          style={{ width: 64, height: 64 }}
        >
          <Image
            src={friend.avatar}
            alt={friend.displayName}
            width={64}
            height={64}
            className="object-cover w-full h-full"
            unoptimized
          />
        </div>
      </div>

      <div className="min-w-0 w-full">
        <p
          className="font-semibold text-sm text-[var(--color-text)] truncate"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {friend.displayName}
        </p>
        <p className="text-xs text-[var(--color-text-faint)] truncate">
          @{friend.username}
        </p>
        <p className="text-xs text-[var(--color-text-faint)] mt-1">
          {friend.mutualFriends} prieteni comuni
        </p>
      </div>

      <div className="flex gap-2 w-full">
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-white"
          style={{
            background: "var(--color-black)",
            fontFamily: "var(--font-body)",
          }}
        >
          Mesaj
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.95 }}
          className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-[var(--color-text)]"
          style={{
            border: "1px solid rgba(35,35,35,0.15)",
            fontFamily: "var(--font-body)",
          }}
        >
          Profil
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function ProfileTabs() {
  const [activeTab, setActiveTab] = useState<Tab>("posts");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);

  return (
    <div className="w-full">
      <TabBar active={activeTab} onChange={setActiveTab} />

      <AnimatePresence mode="wait">
        {activeTab === "posts" ? (
          <motion.div
            key="posts"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {mockProfilePosts.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-[var(--color-text-faint)]">
                <p className="text-sm">Niciun post încă.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {mockProfilePosts.map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <PostGridCard
                      post={post}
                      onClick={() => setSelectedPost(post)}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="friends"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {mockFriends.map((friend, i) => (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <FriendCard friend={friend} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Refolosim PostModal existent */}
      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </div>
  );
}
