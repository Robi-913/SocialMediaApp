"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppNavbar from "../components/Navbar";
import ProfileHero, { ProfileUser } from "../components/ProfileHero";
import ProfileTabs from "../components/ProfileTabs";
import CreatePostModal from "../components/CreatePostModal";
import EditProfileModal from "../components/EditProfileModal";

export default function ProfilePage() {
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [navUser, setNavUser] = useState({
    username: "User",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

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

    const fetchMyProfile = async () => {
      try {
        const res = await fetch("/api/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser({
            ...data,
            postCount: 0,
            isOwnProfile: true,
          });
        } else {
          const errText = await res.text();
          console.error("Profile fetch error:", res.status, errText);
          setErrorMsg(`Eroare backend: ${res.status} - ${errText}`);
        }
      } catch (err: any) {
        console.error("Failed to load profile", err);
        setErrorMsg(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyProfile();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-10 h-10 border-4 border-[var(--color-periwinkle)] border-t-[var(--color-black)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <p className="text-lg font-semibold">A apărut o eroare la încărcarea profilului.</p>
        {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
      </div>
    );
  }
  return (
    <div>
      <AppNavbar user={navUser} />

      <main className=" mx-20 px-10 pt-40 pb-20">
        <ProfileHero
          user={user}
          onCreatePost={() => setIsCreateModalOpen(true)}
          onEditProfile={() => setIsEditModalOpen(true)}
        />
        <ProfileTabs userId={user.id} />
        <CreatePostModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          authorName={user.displayName}
          authorAvatar={user.avatarUrl || ""}
          onSubmit={async (payload) => {
            const token = localStorage.getItem("token");
            if (!token) return;
            const res = await fetch("/api/posts", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                content: payload.content,
                mediaUrl: payload.mediaUrl,
              }),
            });
            if (res.ok) {
              window.location.reload();
            } else {
              throw new Error("Failed to create post");
            }
          }}
        />
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user as any}
          onSubmit={async (payload) => {
            const token = localStorage.getItem("token");
            if (!token) return;
            const res = await fetch("/api/users/me", {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify(payload),
            });
            if (res.ok) {
              const updatedUser = await res.json();
              localStorage.setItem("user", JSON.stringify(updatedUser));
              window.location.reload();
            } else {
              throw new Error("Failed to update profile");
            }
          }}
        />
      </main>
    </div>
  );
}
