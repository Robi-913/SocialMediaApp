// ─── TYPES (match your API schema) ──────────────────────────────────────────

import type { Post } from "../types";

export interface FriendSuggestion {
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl: string | null;
  };
  mutualFriendsCount: number;
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "friend_request" | "friend_accepted";
  message: string;
  referenceId: string;
  isRead: boolean;
  createdAt: string;
  actor: User;
}

// ─── MOCK DATA ────────────────────────────────────────────────────────────────

export const mockPosts: Post[] = [
  {
    id: 1,
    content:
      "the best interfaces disappear. you stop seeing the app and start just living in it. that's what we're building.",
    mediaUrl: null,
    author: { id: 1, username: "alexpopescu", displayName: "Alex Popescu", avatarUrl: null },
    likeCount: 121,
    commentCount: 10,
    isLiked: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    content:
      "spent the whole morning debugging a race condition that turned out to be a missing await. three hours. one word. 😭",
    mediaUrl:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
    author: { id: 2, username: "mariapop", displayName: "Maria Pop", avatarUrl: null },
    likeCount: 84,
    commentCount: 23,
    isLiked: true,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    content:
      "golden hour walks are the best reset button. no screens, just the city breathing.",
    mediaUrl:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
    author: { id: 3, username: "andrei.dev", displayName: "Andrei Ionescu", avatarUrl: null },
    likeCount: 209,
    commentCount: 15,
    isLiked: false,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 4,
    content:
      "reminder that 'done' is better than 'perfect'. ship the thing. iterate. the first version is never the last version.",
    mediaUrl: null,
    author: { id: 4, username: "raluca.ux", displayName: "Raluca Dinu", avatarUrl: null },
    likeCount: 317,
    commentCount: 42,
    isLiked: false,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 5,
    content:
      "just found out you can chain CSS @layer with custom properties to build scoped design tokens. game changer for component libraries.",
    mediaUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80",
    author: { id: 5, username: "bogdan.codes", displayName: "Bogdan Marin", avatarUrl: null },
    likeCount: 55,
    commentCount: 8,
    isLiked: true,
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 6,
    content:
      "coffee shop offices are underrated. two oat lattes in and I've shipped more than in a week of WFH.",
    mediaUrl:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80",
    author: { id: 1, username: "alexpopescu", displayName: "Alex Popescu", avatarUrl: null },
    likeCount: 73,
    commentCount: 19,
    isLiked: false,
    createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockFriendSuggestions: FriendSuggestion[] = [
  {
    user: { id: 1, username: "raul.marian", displayName: "Raul Marian", avatarUrl: null },
    mutualFriendsCount: 4,
  },
  {
    user: { id: 2, username: "ioana.vlad", displayName: "Ioana Vlad", avatarUrl: null },
    mutualFriendsCount: 7,
  },
  {
    user: { id: 3, username: "stefan.m", displayName: "Stefan Mihai", avatarUrl: null },
    mutualFriendsCount: 2,
  },
  {
    user: { id: 4, username: "diana.b", displayName: "Diana Barbu", avatarUrl: null },
    mutualFriendsCount: 9,
  },
  {
    user: { id: 5, username: "cristi.pop", displayName: "Cristi Pop", avatarUrl: null },
    mutualFriendsCount: 3,
  },
];

export const mockNotifications: Notification[] = [
  {
    id: "n1",
    type: "like",
    message: "a apreciat postarea ta",
    referenceId: "1",
    isRead: false,
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    actor: {
      id: "s1",
      username: "raul.marian",
      displayName: "Raul Marian",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raul",
    },
  },
  {
    id: "n2",
    type: "comment",
    message: "a comentat la postarea ta",
    referenceId: "2",
    isRead: false,
    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    actor: {
      id: "s2",
      username: "ioana.vlad",
      displayName: "Ioana Vlad",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ioana",
    },
  },
  {
    id: "n3",
    type: "friend_request",
    message: "vrea să se conecteze cu tine",
    referenceId: "s3",
    isRead: true,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    actor: {
      id: "s3",
      username: "stefan.m",
      displayName: "Stefan Mihai",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Stefan",
    },
  },
  {
    id: "n4",
    type: "like",
    message: "a apreciat postarea ta",
    referenceId: "3",
    isRead: true,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    actor: {
      id: "s4",
      username: "diana.b",
      displayName: "Diana Barbu",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Diana",
    },
  },
  {
    id: "n5",
    type: "friend_accepted",
    message: "a acceptat cererea ta de prietenie",
    referenceId: "s5",
    isRead: true,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    actor: {
      id: "s5",
      username: "cristi.pop",
      displayName: "Cristi Pop",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Cristi",
    },
  },
];

// ─── MOCK API FUNCTIONS (swap these for real fetch calls when API is ready) ──

/**
 * TODO: Replace with:
 * const res = await fetch(`/api/feed?page=${page}&limit=${limit}`)
 * return res.json()
 */
export async function getFeedMock(page: number = 1, limit: number = 3) {
  await new Promise((r) => setTimeout(r, 600)); // simulate network
  const start = (page - 1) * limit;
  const end = start + limit;
  const slice = mockPosts.slice(start, end);
  return {
    data: slice,
    total: mockPosts.length,
    nextCursor: end < mockPosts.length ? String(page + 1) : null,
  };
}

/**
 * TODO: Replace with:
 * const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' })
 * return res.json()
 */
export async function toggleLikeMock(
  postId: number,
  currentlyLiked: boolean,
): Promise<any> {
  await new Promise((r) => setTimeout(r, 200));
  return {
    liked: !currentlyLiked,
    likeCount: 0, // handled optimistically in UI
  };
}

/**
 * TODO: Replace with:
 * const res = await fetch('/api/friends/suggestions')
 * return res.json()
 */
export async function getFriendSuggestionsMock() {
  await new Promise((r) => setTimeout(r, 400));
  return { data: mockFriendSuggestions };
}

/**
 * TODO: Replace with:
 * const res = await fetch('/api/notifications?limit=10')
 * return res.json()
 */
export async function getNotificationsMock() {
  await new Promise((r) => setTimeout(r, 400));
  return {
    data: mockNotifications,
    total: mockNotifications.length,
    unreadCount: mockNotifications.filter((n) => !n.isRead).length,
  };
}
