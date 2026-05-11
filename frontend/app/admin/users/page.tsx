"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch, getStoredUser } from "../../lib/api";
import type { PagedResponse, AdminUserDto } from "../../types";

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

interface UserRowProps {
  user: AdminUserDto;
  onValidate: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  busyId: number | null;
}

function UserRow({ user, onValidate, onDelete, busyId }: UserRowProps) {
  const busy = busyId === user.id;
  const avatar =
    user.avatarUrl ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`;

  return (
    <motion.tr
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="border-b border-black/5 hover:bg-[var(--color-lavender)]/40 transition-colors"
    >
      <td className="px-4 py-3">
        <Link
          href={`/profile/${user.id}`}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity w-fit"
        >
          <Avatar src={avatar} name={user.displayName} />
          <div>
            <p className="font-semibold text-sm text-[var(--color-text)]">{user.displayName}</p>
            <p className="text-xs text-[var(--color-text-muted)]">@{user.username}</p>
          </div>
        </Link>
      </td>
      <td className="px-4 py-3 text-sm text-[var(--color-text-muted)]">{user.email}</td>
      <td className="px-4 py-3 text-xs text-[var(--color-text-faint)]">
        {timeAgo(user.createdAt)}
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${
            user.validated
              ? "bg-[var(--color-mint)]/40 text-[#3e7a36]"
              : "bg-[var(--color-periwinkle)]/30 text-[#5a5f99]"
          }`}
        >
          {user.validated ? "Validated" : "Pending"}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <div className="flex gap-2 justify-end">
          {!user.validated && (
            <button
              onClick={() => onValidate(user.id)}
              disabled={busy}
              className="px-3 py-1 rounded text-xs font-semibold bg-[var(--color-mint)]/40 hover:bg-[var(--color-mint)]/60 text-[#3e7a36] disabled:opacity-50 transition-all"
            >
              {busy ? "..." : "Validate"}
            </button>
          )}
          <button
            onClick={() => {
              if (
                confirm(
                  `Are you sure you want to delete ${user.displayName}? This action is irreversible.`
                )
              ) {
                onDelete(user.id);
              }
            }}
            disabled={busy}
            className="px-3 py-1 rounded text-xs font-semibold bg-red-200/60 hover:bg-red-300/60 text-red-700 disabled:opacity-50 transition-all"
          >
            {busy ? "..." : "Delete"}
          </button>
        </div>
      </td>
    </motion.tr>
  );
}

const API_BASE = "/api";

export default function AdminUsersPage() {
  const router = useRouter();
  const user = getStoredUser();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const limit = 20;

  // Redirect if not admin
  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      router.push("/login");
    }
  }, [user, router]);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");
        const query = search.trim() || "";
        let url = `${API_BASE}/admin/users?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`;
        const data = await apiFetch<PagedResponse<AdminUserDto>>(url);
        setUsers(data.data);
        setTotal(data.total);
      } catch (err) {
        setError((err as Error).message);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [page, search, limit]);

  const handleValidate = async (userId: number) => {
    try {
      setBusyId(userId);
      const updated = await apiFetch<AdminUserDto>(
        `${API_BASE}/admin/users/${userId}/validate`,
        { method: "PATCH" }
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? updated : u))
      );
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (userId: number) => {
    try {
      setBusyId(userId);
      await apiFetch(`${API_BASE}/admin/users/${userId}`, {
        method: "DELETE",
      });
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setTotal((prev) => prev - 1);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="min-h-screen bg-gradient-radial pb-12">
      {/* Admin Header */}
      <div className="sticky top-0 z-50 border-b border-black/10 bg-[#faf9fc]/95 backdrop-blur-sm shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="text-xl font-bold text-[var(--color-text)] hover:text-[var(--color-periwinkle)] transition-colors">
              Admin
            </Link>
            <span className="text-[var(--color-text-faint)]">•</span>
            <span className="text-[var(--color-text-muted)]">Users</span>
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">User Management</h1>
            <p className="text-[var(--color-text-muted)]">Validate and manage user accounts</p>
          </div>
          <Link
            href="/admin"
            className="mt-1 px-4 py-2 rounded-lg bg-[var(--color-periwinkle)]/40 hover:bg-[var(--color-periwinkle)]/60 text-[#5a5f99] font-semibold text-sm transition-all"
          >
            Back to Moderation
          </Link>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-2 rounded-lg bg-white border border-black/10 text-[var(--color-text)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-periwinkle)]"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-100/60 border border-red-300 text-red-700">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-black/10 bg-white/60 backdrop-blur-sm">
          <table className="w-full">
            <thead>
              <tr className="border-b border-black/10 bg-[var(--color-lavender)]/30">
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  User
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                      Loading...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-[var(--color-text-muted)]">
                      No users found
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <UserRow
                      key={u.id}
                      user={u}
                      onValidate={handleValidate}
                      onDelete={handleDelete}
                      busyId={busyId}
                    />
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > 0 && (
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-[var(--color-text-muted)]">
              Showing {(page - 1) * limit + 1} to{" "}
              {Math.min(page * limit, total)} of {total} users
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded text-sm font-semibold bg-white/40 hover:bg-[var(--color-lavender)]/60 text-[var(--color-text)] disabled:opacity-50 transition-all"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm text-[var(--color-text-muted)]">
                Page {page}
              </span>
              <button
                onClick={() =>
                  setPage((p) =>
                    Math.ceil(total / limit) > p ? p + 1 : p
                  )
                }
                disabled={page >= Math.ceil(total / limit)}
                className="px-3 py-1 rounded text-sm font-semibold bg-white/40 hover:bg-[var(--color-lavender)]/60 text-[var(--color-text)] disabled:opacity-50 transition-all"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
