"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PostCard from "./Postcard";
import PostModal from "./PostModal";
import { getFeedMock, toggleLikeMock } from "../mock/feeddata";
import Link from "next/link";
import type { Post } from "../types";

function SkeletonCard({ hasImage = false }: { hasImage?: boolean }) {
  return (
    <div
      className="rounded-2xl overflow-hidden p-5 animate-pulse"
      style={{
        background: "rgba(255,255,255,0.45)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.6)",
      }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-full bg-[#232323]/10" />
        <div className="flex-1">
          <div className="h-3 w-28 rounded-full bg-[#232323]/10 mb-1.5" />
          <div className="h-2.5 w-20 rounded-full bg-[#232323]/07" />
        </div>
      </div>
      {hasImage && <div className="h-48 rounded-xl bg-[#232323]/08 mb-4" />}
      <div className="space-y-2">
        <div className="h-3 rounded-full bg-[#232323]/10 w-full" />
        <div className="h-3 rounded-full bg-[#232323]/08 w-4/5" />
        <div className="h-3 rounded-full bg-[#232323]/06 w-2/3" />
      </div>
    </div>
  );
}

function EndOfFeed() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center py-8 gap-2"
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center"
        style={{
          background: "rgba(255,255,255,0.6)",
          backdropFilter: "blur(10px)",
        }}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 text-[#232323]/30"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <p className="text-xs text-[#232323]/40 font-medium">
        Ai văzut tot ce era nou
      </p>
    </motion.div>
  );
}




export default function HomeFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [useMock, setUseMock] = useState(false);
  const loaderRef = useRef<HTMLDivElement>(null);

  const handleCommentAdded = (postId: number) => {
    setPosts((prev) =>
      prev.map((p) => p.id === postId ? { ...p, commentCount: p.commentCount + 1 } : p
      )
    )
  }

  const fetchFeed = useCallback(
    async (pageNum: number, append = false) => {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      try {
        if (token && !useMock) {
          const res = await fetch(`/api/feed?page=${pageNum}&limit=5`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (!res.ok) {
            if (res.status === 401 || res.status === 403) {
              window.location.href = "/login";
              return;
            }
            throw new Error("Feed request failed");
          }

          const data: {
            data: unknown[];
            total: number;
            nextCursor: string | null;
          } = await res.json();

          const items: Post[] = data.data as Post[];
          setPosts((prev) => (append ? [...prev, ...items] : items));
          setHasMore(data.nextCursor !== null);
          setPage(pageNum + 1);
        } else {
          setUseMock(true);
          const result = await getFeedMock(pageNum, 3);
          setPosts((prev) =>
            append ? [...prev, ...result.data] : result.data
          );
          setHasMore(result.nextCursor !== null);
          setPage(pageNum + 1);
        }
      } catch (err) {
        console.error("Feed fetch error:", err);
        if (!useMock) {
          setUseMock(true);
          const result = await getFeedMock(pageNum, 3);
          setPosts((prev) =>
            append ? [...prev, ...result.data] : result.data
          );
          setHasMore(result.nextCursor !== null);
          setPage(pageNum + 1);
        }
      }
    },
    [useMock]
  );

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        await fetchFeed(1, false);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      await fetchFeed(page, true);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, page, fetchFeed]);

  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { threshold: 0.1, rootMargin: "100px" }
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleLikeToggle = async (postId: number, currentlyLiked: boolean) => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (token && !useMock) {
      try {
        const res = await fetch(`/api/posts/${postId}/like`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const result: { liked: boolean; likeCount: number } =
            await res.json();
          setPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? { ...p, isLiked: result.liked, likeCount: result.likeCount }
                : p
            )
          );
          return;
        }
      } catch (err) {
        console.error("Like toggle error:", err);
      }
    }

    await toggleLikeMock(postId, currentlyLiked);
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <SkeletonCard />
        <SkeletonCard hasImage />
        <SkeletonCard />
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 gap-3 text-[#232323]/40">
        <svg
          viewBox="0 0 24 24"
          className="w-10 h-10"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
          />
        </svg>
        <p className="text-sm font-medium">Your feed is empty</p>
        <p className="text-xs">Add new friends to view more posts!</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLikeToggle={handleLikeToggle}
              onOpenModal={() => setSelectedPost(post)}
            />
          ))}
        </AnimatePresence>

        <div ref={loaderRef} className="flex flex-col gap-4">
          {loadingMore && (
            <>
              <SkeletonCard />
              <SkeletonCard hasImage />
            </>
          )}
        </div>

        {!hasMore && <EndOfFeed />}
      </div>

      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} onCommentAdded={handleCommentAdded} />
    </>
  );
}
