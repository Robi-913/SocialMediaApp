"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PostCard from "./Postcard";
import PostModal from "./PostModal";
import { getFeedMock, toggleLikeMock, type Post } from "../mock/feeddata";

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
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const result = await getFeedMock(1, 3);
        setPosts(result.data);
        setHasMore(result.nextCursor !== null);
        setPage(2);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const result = await getFeedMock(page, 3);
      setPosts((prev) => [...prev, ...result.data]);
      setHasMore(result.nextCursor !== null);
      setPage((p) => p + 1);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, hasMore, page]);

  useEffect(() => {
    if (!loaderRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { threshold: 0.1, rootMargin: "100px" },
    );
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleLikeToggle = async (postId: string, currentlyLiked: boolean) => {
    await toggleLikeMock(postId, currentlyLiked);
    // TODO: swap for real API call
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

      {/* Modal lives outside card tree so overflow:hidden nu îl taie */}
      <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </>
  );
}
