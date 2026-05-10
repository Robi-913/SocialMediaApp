"use client";

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import AppNavbar from "../components/Navbar";
import { recentSearches, type RecentSearch } from "./data";
import type { Post, MinimalUserDto } from "../types";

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
      className="rounded-full overflow-hidden flex-shrink-0 ring-2 ring-white/70"
      style={{ width: size, height: size }}
    >
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className="h-full w-full object-cover"
        unoptimized
      />
    </div>
  );
}

function SearchIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.318 6.318a4.5 4.5 0 0 1 6.364 0L12 7.636l1.318-1.318a4.5 4.5 0 1 1 6.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 0 1 0-6.364z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function FollowButton({
  isFriend,
  onClick,
}: {
  isFriend: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${isFriend
        ? "border border-[rgba(35,35,35,0.12)] bg-white/50 text-[var(--color-text)]"
        : "bg-[var(--color-black)] text-white"
        }`}
      style={{ fontFamily: "var(--font-body)" }}
    >
      {isFriend ? "Sent" : "+ Friend"}
    </motion.button>
  );
}

function SearchBar({
  query,
  isSearching,
  onQueryChange,
  onFocus,
  onCancel,
}: {
  query: string;
  isSearching: boolean;
  onQueryChange: (value: string) => void;
  onFocus: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex w-full items-center gap-3">
      <label className="relative flex-1">
        <span className="sr-only">Search friends and posts</span>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]">
          <SearchIcon />
        </span>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onFocus={onFocus}
          placeholder="Search friends..."
          className="w-full rounded-[8px] border border-[rgba(35,35,35,0.13)] bg-white/55 py-3 pl-11 pr-4 text-sm text-[var(--color-text)] outline-none transition-all duration-200 placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-periwinkle)] focus:bg-white/70 focus:ring-2 focus:ring-[rgba(199,202,235,0.32)]"
          style={{ fontFamily: "var(--font-body)" }}
        />
      </label>
      <AnimatePresence>
        {isSearching && (
          <motion.button
            type="button"
            onClick={onCancel}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            className="rounded-full px-3 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:bg-white/45"
            style={{ fontFamily: "var(--font-body)" }}
          >
            Cancel
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecentSearchRow({ item }: { item: RecentSearch }) {
  return (
    <button
      type="button"
      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-white/50"
    >
      {item.avatar ? (
        <Avatar src={item.avatar} name={item.label} size={36} />
      ) : (
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-white/65 text-[var(--color-text-muted)] ring-1 ring-white/70">
          <SearchIcon className="h-4 w-4" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--color-text)]">
          {item.label}
        </p>
        <p className="truncate text-xs text-[var(--color-text-faint)]">
          {item.detail}
        </p>
      </div>
      <span className="rounded-full border border-[rgba(35,35,35,0.08)] bg-white/45 px-2 py-1 text-[10px] font-semibold uppercase text-[var(--color-text-faint)]">
        {item.type}
      </span>
    </button>
  );
}

import Link from "next/link";

function PersonResult({
  person,
  isFriend,
  onToggle,
}: {
  person: MinimalUserDto;
  isFriend: boolean;
  onToggle: () => void;
}) {
  const avatar = person.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${person.username}`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-white/45"
    >
      <Link href={`/profile/${person.id}`} className="flex items-center gap-3 min-w-0 flex-1 hover:opacity-80 transition-opacity">
        <Avatar src={avatar} name={person.displayName} size={42} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">
            {person.displayName}
          </p>
          <p className="truncate text-xs text-[var(--color-text-faint)]">
            @{person.username}
          </p>
        </div>
      </Link>
      <FollowButton isFriend={isFriend} onClick={onToggle} />
    </motion.div>
  );
}

function SearchPanel({
  query,
  people,
  posts,
  followed,
  onToggleFriend,
}: {
  query: string;
  people: MinimalUserDto[];
  posts: Post[];
  followed: Set<number>;
  onToggleFriend: (id: number) => void;
}) {
  const hasQuery = query.trim().length > 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card max-w-3xl p-4"
    >
      {!hasQuery ? (
        <div className="flex flex-col items-center justify-center py-12">
          <p className="text-sm text-[var(--color-text-faint)]" style={{ fontFamily: "var(--font-body)" }}>
            Începe să scrii pentru a căuta utilizatori sau postări...
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="mb-2 px-2 text-sm font-semibold text-[var(--color-text)]">
              People
            </h2>
            {people.length > 0 ? (
              <div className="flex flex-col gap-1">
                {people.map((person) => (
                  <PersonResult
                    key={person.id}
                    person={person}
                    isFriend={followed.has(person.id)}
                    onToggle={() => onToggleFriend(person.id)}
                  />
                ))}
              </div>
            ) : (
              <p className="px-2 py-4 text-sm text-[var(--color-text-faint)]">
                No people found.
              </p>
            )}
          </div>

          <div>
            <h2 className="mb-3 px-2 text-sm font-semibold text-[var(--color-text)]">
              Posts
            </h2>
            {posts.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {posts.slice(0, 4).map((post) => (
                  <CompactPostResult key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <p className="px-2 py-4 text-sm text-[var(--color-text-faint)]">
                No posts found.
              </p>
            )}
          </div>
        </div>
      )}
    </motion.section>
  );
}

function CompactPostResult({ post }: { post: Post }) {
  const avatar = post.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`;
  return (
    <article className="rounded-xl border border-white/65 bg-white/35 p-3">
      <Link href={`/profile/${post.author.id}`} className="mb-2 flex items-center gap-2 hover:opacity-80 transition-opacity w-fit">
        <Avatar src={avatar} name={post.author.displayName} size={28} />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--color-text)]">
            {post.author.displayName}
          </p>
          <p className="text-[10px] text-[var(--color-text-faint)]">
            {timeAgo(post.createdAt)}
          </p>
        </div>
      </Link>
      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
        {post.content}
      </p>
    </article>
  );
}

function PostCard({
  post,
  isFriend,
  onToggleFriend,
}: {
  post: Post;
  isFriend: boolean;
  onToggleFriend: () => void;
}) {
  const avatar = post.author.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`;
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card flex min-h-[410px] flex-col overflow-hidden p-5"
    >
      <Link href={`/profile/${post.author.id}`} className="mb-4 flex items-center gap-3 w-fit hover:opacity-80 transition-opacity">
        <Avatar src={avatar} name={post.author.displayName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">
            {post.author.displayName}
          </p>
          <p className="text-xs text-[var(--color-text-faint)]">
            {timeAgo(post.createdAt)} ago
          </p>
        </div>
      </Link>

      <div
        className="mb-4 w-full rounded-[8px] border border-white/55 bg-[#d7d7d7] overflow-hidden flex items-center justify-center"
        style={{ aspectRatio: "4 / 3" }}
      >
        {post.mediaUrl ? (
          <Image src={post.mediaUrl} alt="Post media" width={400} height={300} className="w-full h-full object-cover" unoptimized />
        ) : (
          <span className="text-[var(--color-text-faint)] text-xs">No media</span>
        )}
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
        {post.content}
      </p>

      <div className="mt-auto flex items-center justify-between pt-6">
        <div className="flex items-center gap-4 text-xs font-medium text-[var(--color-text-muted)]">
          <span className="flex items-center gap-1.5">
            <HeartIcon />
            {post.likeCount}
          </span>
          <span className="flex items-center gap-1.5">
            <CommentIcon />
            {post.commentCount}
          </span>
        </div>
        <FollowButton isFriend={isFriend} onClick={onToggleFriend} />
      </div>
    </motion.article>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [followed, setFollowed] = useState<Set<number>>(new Set());

  const [people, setPeople] = useState<MinimalUserDto[]>([]);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [navUser, setNavUser] = useState({
    username: "User",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
  });

  useEffect(() => {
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
      } catch { }
    }

    const token = localStorage.getItem("token");
    if (token) {
      // Fetch explore posts (folosim feed-ul ca substitute pt explore posts)
      fetch("/api/feed?limit=50&mode=explore", { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setAllPosts(data.data ?? []))
        .catch(console.error);
    }
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setPeople([]);
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) return;

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(query)}&limit=10`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setPeople(data.data ?? []);
        }
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    if (!normalizedQuery) return [];
    return allPosts.filter((post) => {
      return [post.content, post.author.displayName, post.author.username]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [allPosts, normalizedQuery]);

  const handleCancel = () => {
    setQuery("");
    setIsSearching(false);
  };

  const toggleFriend = async (id: number) => {
    const isAdding = !followed.has(id);

    // 1. Actualizare Instantanee UI (Optimistic UI)
    setFollowed((current) => {
      const next = new Set(current);
      if (isAdding) next.add(id);
      else next.delete(id);
      return next;
    });

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      if (isAdding) {
        // Dacă adăugăm, trimitem cerere
        const res = await fetch(`/api/friends/request/${id}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          // Revert dacă e eroare
          setFollowed(prev => { const n = new Set(prev); n.delete(id); return n; });
        }
      } else {
        // Dacă scoatem cererea
        const res = await fetch(`/api/friends/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          setFollowed(prev => { const n = new Set(prev); n.add(id); return n; });
        }
      }
    } catch (err) {
      console.error("Error toggling friend request:", err);
      // Revert dacă moare netul
      setFollowed((current) => {
        const next = new Set(current);
        if (isAdding) next.delete(id);
        else next.add(id);
        return next;
      });
    }
  };


  return (
    <div>
      <AppNavbar user={navUser} />

      <main className="mx-auto w-full max-w-[1280px] px-6 pb-20 pt-36 sm:px-8 lg:px-10">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 max-w-3xl"
        >
          <h1
            className="text-5xl font-bold leading-none text-[var(--color-text)] md:text-7xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            explore
          </h1>
          <p
            className="mt-2 text-4xl font-bold leading-none text-[var(--color-text-muted)] md:text-6xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            find people & posts
          </p>

          <div className="mt-9">
            <SearchBar
              query={query}
              isSearching={isSearching}
              onQueryChange={setQuery}
              onFocus={() => setIsSearching(true)}
              onCancel={handleCancel}
            />
          </div>
        </motion.section>

        <AnimatePresence mode="wait">
          {isSearching ? (
            <SearchPanel
              key="search-panel"
              query={query}
              people={people}
              posts={filteredPosts}
              followed={followed}
              onToggleFriend={toggleFriend}
            />
          ) : (
            <motion.section
              key="default-feed"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <p className="mb-4 text-xs font-semibold uppercase text-[var(--color-text-faint)]">
                Posts from everywhere
              </p>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {allPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    isFriend={followed.has(post.author.id)}
                    onToggleFriend={() => toggleFriend(post.author.id)}
                  />
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
