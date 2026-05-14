"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import PostModal from "./PostModal";
import Link from "next/link";
import type { Post, MinimalUserDto } from "../types";
import router from "next/router";
import { useRouter } from "next/navigation";



type Tab = "posts" | "friends";

function TabBar({
  active,
  onChange,
  isOwnProfile,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
  isOwnProfile: boolean;
}) {
  const tabs: Tab[] = isOwnProfile ? ["posts", "friends"] : ["posts"];

  return (
    <div className="flex items-center gap-1 mb-8">
      {tabs.map((tab) => (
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

function FriendCard({ friend }: { friend: MinimalUserDto }) {

  const targetUserId = friend.id;
  const handleMessage = () => {
    router.push(`/messages?userId=${targetUserId}`);
  };

  const avatar =
    friend.avatarUrl ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${friend.username}`;

  const handleMessage = () => {
      router.push(`/messages?userId=${friend.id}`);
  };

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
            src={avatar}
            alt={friend.displayName}
            width={64}
            height={64}
            className="object-cover w-full h-full"
            unoptimized
          />
        </div>
      </div>

      <Link href={`/profile/${friend.id}`} className="min-w-0 w-full block hover:opacity-80 transition-opacity">
        <p
          className="font-semibold text-sm text-[var(--color-text)] truncate"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {friend.displayName}
        </p>
        <p className="text-xs text-[var(--color-text-faint)] truncate">
          @{friend.username}
        </p>
      </Link>

      <div className="flex gap-2 w-full">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleMessage}
          className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-white"
          style={{
            background: "var(--color-black)",
            fontFamily: "var(--font-body)",
          }}
        >
          Messege
        </motion.button>
        <Link
          href={`/profile/${friend.id}`}
          className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-[var(--color-text)] flex items-center justify-center hover:bg-[rgba(35,35,35,0.05)] transition-colors"
          style={{
            border: "1px solid rgba(35,35,35,0.15)",
            fontFamily: "var(--font-body)",
          }}
        >
          Profile
        </Link>
      </div>
    </motion.div>
  );
}

export default function ProfileTabs({ userId, isOwnProfile = true }: { userId: number; isOwnProfile?: boolean }) {
  const [activeTab, setActiveTab] = useState<Tab>("posts");
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [friends, setFriends] = useState<MinimalUserDto[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingFriends, setLoadingFriends] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    const fetchPosts = async () => {
      setLoadingPosts(true);
      try {
        const res = await fetch(`/api/users/${userId}/posts?limit=50`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setPosts(data.data ?? []);
        }
      } catch (err) {
        console.error("Failed to load user posts", err);
      } finally {
        setLoadingPosts(false);
      }
    };

    const fetchFriends = async () => {
      setLoadingFriends(true);
      try {
        const res = await fetch(`/api/friends?limit=50`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setFriends(data.data ?? []);
        }
      } catch (err) {
        console.error("Failed to load user friends", err);
      } finally {
        setLoadingFriends(false);
      }
    };

    fetchPosts();
    if (isOwnProfile) {
      fetchFriends();
    }
  }, [userId, isOwnProfile]);

  return (
    <div className="w-full">
      <TabBar active={activeTab} onChange={setActiveTab} isOwnProfile={isOwnProfile} />

      <AnimatePresence mode="wait">
        {activeTab === "posts" ? (
          <motion.div
            key="posts"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {loadingPosts ? (
              <div className="flex justify-center py-16">
                <div className="w-6 h-6 border-2 border-[var(--color-periwinkle)] border-t-[var(--color-black)] rounded-full animate-spin" />
              </div>
            ) : posts.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-[var(--color-text-faint)]">
                <p className="text-sm">No posts yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {posts.map((post, i) => (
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
            {loadingFriends ? (
              <div className="flex justify-center py-16">
                <div className="w-6 h-6 border-2 border-[var(--color-periwinkle)] border-t-[var(--color-black)] rounded-full animate-spin" />
              </div>
            ) : friends.length === 0 ? (
              <div className="flex flex-col items-center py-16 text-[var(--color-text-faint)]">
                <p className="text-sm">No friends yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                {friends.map((friend, i) => (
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
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </div>
  );
}
