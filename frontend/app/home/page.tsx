"use client";

import { useEffect, useState } from "react";
import AppNavbar from "../components/Navbar";
import HomeFeed from "../components/HomeFeed";
import RightSidebar from "../components/RightSidebar";
import {
  getFriendSuggestionsMock,
  getNotificationsMock,
  type FriendSuggestion,
  type Notification,
} from "../mock/feeddata";

const Page = () => {
  const mockUser = {
    username: "Alex",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
  };

  const [suggestions, setSuggestions] = useState<FriendSuggestion[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    Promise.all([getFriendSuggestionsMock(), getNotificationsMock()]).then(
      ([sugg, notif]) => {
        setSuggestions(sugg.data);
        setNotifications(notif.data);
      },
    );
  }, []);

  return (
    <div>
      <AppNavbar user={mockUser} />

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
