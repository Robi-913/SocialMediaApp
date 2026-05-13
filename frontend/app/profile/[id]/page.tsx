"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import AppNavbar from "../../components/Navbar";
import ProfileHero, { ProfileUser } from "../../components/ProfileHero";
import ProfileTabs from "../../components/ProfileTabs";

export default function DynamicProfilePage() {
  const router = useRouter();
  const params = useParams();
  const targetUserId = params.id as string;

  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [requestId, setRequestId] = useState<number | null>(null);

  const [navUser, setNavUser] = useState({
    id: 0,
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
          id: u.id ?? 0,
          username: u.username ?? "User",
          avatar:
            u.avatarUrl ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.username ?? "user"}`,
        });

        // If it's our own profile, redirect to /profile
        if (String(u.id) === targetUserId) {
          router.replace("/profile");
          return;
        }
      } catch { }
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/users/${targetUserId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser({
            ...data,
            postCount: 0,
            isOwnProfile: false,
          });
        } else {
          const errText = await res.text();
          console.error("Profile fetch error:", res.status, errText);
          setErrorMsg(`Error: ${res.status} - ${errText}`);
        }
      } catch (err: any) {
        console.error("Failed to load profile", err);
        setErrorMsg(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router, targetUserId]);

  const handleAddFriend = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Optimistic UI update
    setRequestSent(true);

    try {
      const res = await fetch(`/api/friends/request/${targetUserId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRequestId(data.requestId); // Salvăm ID-ul pentru a-l putea șterge
      } else {
        setRequestSent(false); // Revert on failure
      }
    } catch (err) {
      console.error(err);
      setRequestSent(false); // Revert on failure
    }
  };

  const handleCancelRequest = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    if (!requestId) {
      handleRemoveFriend();
      return;
    }

    setRequestSent(false);
    setRequestId(null);

    try {
      const res = await fetch(`/api/friends/request/${requestId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setRequestSent(true);
      }
    } catch (err) {
      console.error(err);
      setRequestSent(true);
    }
  };

  const handleRemoveFriend = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    // Optimistic update
    setRequestSent(false);
    setUser(prev => prev ? { ...prev, isFriend: false } : null);

    try {
      const res = await fetch(`/api/friends/${targetUserId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setUser(prev => prev ? { ...prev, friendCount: Math.max(0, prev.friendCount - 1) } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMessage = () => {
    router.push(`/messages?userId=${targetUserId}`);
  };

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
        <p className="text-lg font-semibold">Error loading profile.</p>
        {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
      </div>
    );
  }

  return (
    <div>
      <AppNavbar user={navUser} />

      <main className="mx-20 px-10 pt-40 pb-20">
        <ProfileHero
          user={user}
          requestSent={requestSent}
          onAddFriend={handleAddFriend}
          onRemoveFriend={handleRemoveFriend}
          onCancelRequest={handleCancelRequest}
          onMessage={handleMessage}
        />
        <ProfileTabs userId={user.id} isOwnProfile={false} />
      </main>
    </div>
  );
}
