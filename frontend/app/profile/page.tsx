"use client";

import { useState } from "react";
import AppNavbar from "../components/Navbar";
import ProfileHero from "../components/ProfileHero";
import ProfileTabs from "../components/ProfileTabs";
import CreatePostModal from "../components/CreatePostModal";
import EditProfileModal from "../components/EditProfileModal";

// ─── MOCK ─────────────────────────────────────────────────────────────────────
// TODO: înlocuiește cu GET /users/me sau GET /users/:userId

const mockOwnUser = {
  id: "u1",
  username: "alexpopescu",
  displayName: "Alex Popescu",
  avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
  bio: "Keeping it simple. I value logic over aesthetics. I prefer a good argument over a fake compliment.",
  friendCount: 231,
  postCount: 73,
  createdAt: "2024-04-02T00:00:00Z",
  isOwnProfile: true,
};

const mockNavUser = {
  username: "Alex",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
};

export default function ProfilePage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  return (
    <div>
      <AppNavbar user={mockNavUser} />

      <main className=" mx-20 px-10 pt-40 pb-20">
        <ProfileHero
          user={mockOwnUser}
          onCreatePost={() => setIsCreateModalOpen(true)}
          onEditProfile={() => setIsEditModalOpen(true)}
        />
        <ProfileTabs></ProfileTabs>
        <CreatePostModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          authorName={mockOwnUser.displayName}
          authorAvatar={mockOwnUser.avatarUrl || ""}
          onSubmit={async (payload) => {
            console.log("Postare nouă:", payload);
            // Aici va veni logica de salvare în baza de date
          }}
        />
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={mockOwnUser}
          onSubmit={async (payload) => {
            console.log("Profile edit:", payload);
          }}
        />
      </main>
    </div>
  );
}
