"use client";

import { useEffect, useState } from "react";
import AppNavbar from "../components/Navbar";
import HomeFeed from "../components/HomeFeed";
import RightSidebar from "../components/RightSidebar";
import {
  getFriendSuggestionsMock,
  getNotificationsMock,
} from "../mock/feeddata";
import type { FriendSuggestion, Notification } from "../types";

const Page = () => {
  const [navUser, setNavUser] = useState({
    username: "User",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user",
  });
  const [suggestions, setSuggestions] = useState<FriendSuggestion[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);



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
      } catch {
      }
    }

    const token = localStorage.getItem("token");

    const loadSuggestions = async () => {
      if (token) {
        try {
          const res = await fetch("/api/friends/suggestions?limit=5", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            const data = await res.json();
            const items: FriendSuggestion[] = data.data ?? [];
            setSuggestions(items);
            return;
          }
        } catch (err) {
          console.error("Suggestions fetch error:", err);
        }
      }
      const sugg = await getFriendSuggestionsMock();
      setSuggestions(sugg.data);
    };

    const loadNotifications = async () => {
      const notif = await getNotificationsMock();
      setNotifications(notif.data);
    };

    loadSuggestions();
    loadNotifications();
  }, []);

  return (
    <div>
      <AppNavbar user={navUser} />

      <main className="max-w-5xl mx-auto px-6 pb-20 pt-40">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
          <HomeFeed />
          <div className="hidden lg:block">
            <div className="sticky top-40">
              <RightSidebar
                suggestions={suggestions}
                notifications={notifications}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Page;
