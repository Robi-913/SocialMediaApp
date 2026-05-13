"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Button from "./Button";

export interface ProfileUser {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  friendCount: number;
  postCount: number;
  createdAt: string;
  isOwnProfile: boolean;
  isFriend?: boolean;
}

function formatJoinDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("ro-RO", { month: "short", year: "numeric" });
}

function ProfileAvatar({ user }: { user: ProfileUser }) {
  return (
    <div className="relative flex-shrink-0">
      <div
        className="rounded-full p-[3px]"
        style={{
          background: "var(--border-gradient)",
          boxShadow: "0 4px 24px rgba(199, 202, 235, 0.35)",
        }}
      >
        <div
          className="rounded-full overflow-hidden bg-[var(--color-bg)]"
          style={{ width: 120, height: 120 }}
        >
          {user.avatarUrl ? (
            <Image
              src={user.avatarUrl}
              alt={user.displayName}
              width={120}
              height={120}
              className="object-cover w-full h-full"
              unoptimized
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ background: "var(--gradient-radial)" }}
            >
              <span
                className="text-4xl font-bold text-[var(--color-text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {user.displayName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatPill({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center px-5 py-2.5">
      <span
        className="text-xl font-bold text-[var(--color-text)] leading-tight"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {value}
      </span>
      <span className="text-xs text-[var(--color-text-faint)] uppercase tracking-wide mt-0.5">
        {label}
      </span>
    </div>
  );
}

interface ProfileHeroProps {
  user: ProfileUser;
  onCreatePost?: () => void;
  onEditProfile?: () => void;
  onAddFriend?: () => void;
  onRemoveFriend?: () => void;
  onCancelRequest?: () => void;
  onMessage?: () => void;
  requestSent?: boolean;
}

export default function ProfileHero({
  user,
  onCreatePost,
  onEditProfile,
  onAddFriend,
  onRemoveFriend,
  onCancelRequest,
  onMessage,
  requestSent = false,
}: ProfileHeroProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="w-full px-2 pt-8 pb-10"
    >
      <div className="flex items-start justify-between gap-8">
        {/* Left — name, bio, actions */}
        <div className="flex flex-col gap-5 flex-1 min-w-0">
          <div>
            <h1
              className="leading-tight text-[var(--color-text)]"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2.5rem, 5vw, 4rem)",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {user.displayName.split(" ").map((word, i) => (
                <span
                  key={i}
                  style={{ fontStyle: i % 2 === 1 ? "italic" : "normal" }}
                >
                  {word}
                  {i < user.displayName.split(" ").length - 1 ? " " : ""}
                </span>
              ))}
            </h1>
            <p
              className="text-[var(--color-text-muted)] mt-1"
              style={{ fontFamily: "var(--font-body)", fontSize: "0.875rem" }}
            >
              @{user.username}
            </p>
          </div>

          {user.bio && (
            <p
              className="text-[var(--color-text)] leading-relaxed"
              style={{ fontFamily: "var(--font-body)", fontSize: "1rem" }}
            >
              {user.bio}
            </p>
          )}

          {user.isOwnProfile ? (
            <div className="flex items-center gap-5">
              <Button variant="primary" size="sm" onClick={onCreatePost}>
                + Create post
              </Button>
              <Button variant="secondary" size="sm" onClick={onEditProfile}>
                Edit profile
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-[210px]">
                <AnimatePresence mode="wait">
                  {user.isFriend ? (
                    <motion.div
                      key="remove"
                      className="w-full flex justify-center"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <Button variant="primary" size="sm" className="w-full flex justify-center" onClick={onRemoveFriend}>
                        Remove friend
                      </Button>
                    </motion.div>
                  ) : requestSent ? (
                    <motion.div
                      key="sent"
                      className="w-full flex justify-center"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <Button variant="primary" size="sm" className="w-full flex justify-center opacity-70" onClick={onCancelRequest || onRemoveFriend}>
                        Sent
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="add"
                      className="w-full flex justify-center"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <Button variant="primary" size="sm" className="w-full flex justify-center" onClick={onAddFriend}>
                        + Add friend
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <Button variant="secondary" size="sm" onClick={onMessage}>
                Message
              </Button>
            </div>
          )}
        </div>

        {/* Right — avatar + stats */}
        <div className="flex flex-col items-center gap-6 flex-shrink-0">
          <ProfileAvatar user={user} />
          <div className="glass-card flex items-center divide-x divide-[var(--color-periwinkle)]/30">
            <StatPill value={user.postCount} label="Posts" />
            <StatPill value={user.friendCount} label="Friends" />
            <StatPill value={formatJoinDate(user.createdAt)} label="Joined" />
          </div>
        </div>
      </div>

      <div className="mt-10 h-px bg-gradient-to-r from-transparent via-[var(--color-periwinkle)]/40 to-transparent" />
    </motion.section>
  );
}
