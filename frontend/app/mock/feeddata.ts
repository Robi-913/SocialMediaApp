// ─── TYPES (match your API schema) ──────────────────────────────────────────

import type { Post, UserDto } from "../types";
import { Conversation, ChatMessage } from "../types";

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
  actor: UserDto;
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


const CURRENT_USER_ID = 999;

// Participanți
const participants = [
  {
    id: 1,
    username: "john_doe",
    displayName: "John Doe",
    avatarUrl: "https://i.pravatar.cc/150?img=1",
  },
  {
    id: 2,
    username: "jane_smith",
    displayName: "Jane Smith",
    avatarUrl: "https://i.pravatar.cc/150?img=2",
  },
  {
    id: 3,
    username: "alex99",
    displayName: "Alex Popescu",
    avatarUrl: null,
  },
  {
    id: 4,
    username: "maria.dev",
    displayName: "Maria Ionescu",
    avatarUrl: "https://i.pravatar.cc/150?img=4",
  },
  {
    id: 5,
    username: "tech_guy",
    displayName: "Andrei Tech",
    avatarUrl: "https://i.pravatar.cc/150?img=5",
  },
];

// Helper pt timp
const minutesAgo = (min: number) =>
  new Date(Date.now() - min * 60 * 1000).toISOString();

// Conversații
export const mockConversations: Conversation[] = [
  {
    id: 201,
    participant: participants[0],
    lastMessage: {
      content: "Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍",
      senderId: CURRENT_USER_ID,
      createdAt: minutesAgo(2),
    },
    unreadCount: 0,
  },
  {
    id: 202,
    participant: participants[1],
    lastMessage: {
      content: "Ți-am trimis design-ul pe Figma",
      senderId: 2,
      createdAt: minutesAgo(15),
    },
    unreadCount: 3,
  },
  {
    id: 203,
    participant: participants[2],
    lastMessage: {
      content: "😂😂😂",
      senderId: 3,
      createdAt: minutesAgo(60),
    },
    unreadCount: 1,
  },
  {
    id: 204,
    participant: participants[3],
    lastMessage: {
      content: "Deadline-ul e mâine dimineață",
      senderId: 4,
      createdAt: minutesAgo(180),
    },
    unreadCount: 0,
  },
  {
    id: 205,
    participant: participants[4],
    lastMessage: null,
    unreadCount: 0,
  },
  {
    id: 206,
    participant: participants[0],
    lastMessage: {
      content: "Ok, hai că vorbim mai târziu 👍 Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍",
      senderId: CURRENT_USER_ID,
      createdAt: minutesAgo(2),
    },
    unreadCount: 0,
  },
  {
    id: 207,
    participant: participants[1],
    lastMessage: {
      content: "Ți-am trimis design-ul pe Figma",
      senderId: 2,
      createdAt: minutesAgo(15),
    },
    unreadCount: 3,
  },
  {
    id: 208,
    participant: participants[2],
    lastMessage: {
      content: "😂😂😂",
      senderId: 3,
      createdAt: minutesAgo(60),
    },
    unreadCount: 1,
  },
  {
    id: 209,
    participant: participants[3],
    lastMessage: {
      content: "Deadline-ul e mâine dimineață",
      senderId: 4,
      createdAt: minutesAgo(180),
    },
    unreadCount: 0,
  },
  {
    id: 210,
    participant: participants[4],
    lastMessage: null,
    unreadCount: 0,
  },
  {
    id: 211,
    participant: participants[0],
    lastMessage: {
      content: "Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍",
      senderId: CURRENT_USER_ID,
      createdAt: minutesAgo(2),
    },
    unreadCount: 0,
  },
  {
    id: 212,
    participant: participants[1],
    lastMessage: {
      content: "Ți-am trimis design-ul pe Figma",
      senderId: 2,
      createdAt: minutesAgo(15),
    },
    unreadCount: 3,
  },
  {
    id: 213,
    participant: participants[2],
    lastMessage: {
      content: "😂😂😂",
      senderId: 3,
      createdAt: minutesAgo(60),
    },
    unreadCount: 1,
  },
  {
    id: 214,
    participant: participants[3],
    lastMessage: {
      content: "Deadline-ul e mâine dimineață",
      senderId: 4,
      createdAt: minutesAgo(180),
    },
    unreadCount: 0,
  },
  {
    id: 215,
    participant: participants[4],
    lastMessage: null,
    unreadCount: 0,
  },
];

// Mesaje (lungi și realiste)
export const mockMessages: Record<number, ChatMessage[]> = {
  201: [
    { id: 1, content: "Salut!", senderId: 1, createdAt: minutesAgo(120) },
    { id: 2, content: "Hei 👋", senderId: CURRENT_USER_ID, createdAt: minutesAgo(119) },
    { id: 3, content: "Ce faci?", senderId: 1, createdAt: minutesAgo(118) },
    { id: 4, content: "Lucrez la un proiect nou", senderId: CURRENT_USER_ID, createdAt: minutesAgo(115) },
    { id: 5, content: "Nice, despre ce e?", senderId: 1, createdAt: minutesAgo(112) },
    { id: 6, content: "Un chat app (surprinzător 😄)", senderId: CURRENT_USER_ID, createdAt: minutesAgo(110) },
    { id: 7, content: "Classic 😂", senderId: 1, createdAt: minutesAgo(108) },
    { id: 8, content: "Dar vreau să-l fac mai polished", senderId: CURRENT_USER_ID, createdAt: minutesAgo(105) },
    { id: 9, content: "UI sau backend?", senderId: 1, createdAt: minutesAgo(100) },
    { id: 10, content: "În principal UI", senderId: CURRENT_USER_ID, createdAt: minutesAgo(95) },
    { id: 11, content: "Atunci spor 💪", senderId: 1, createdAt: minutesAgo(90) },
    { id: 12, content: "Mersi!", senderId: CURRENT_USER_ID, createdAt: minutesAgo(80) },
    { id: 13, content: "Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍Ok, hai că vorbim mai târziu 👍", senderId: CURRENT_USER_ID, createdAt: minutesAgo(2) },
  ],

  202: [
    { id: 20, content: "Ai văzut update-ul?", senderId: 2, createdAt: minutesAgo(200) },
    { id: 21, content: "Nu încă", senderId: CURRENT_USER_ID, createdAt: minutesAgo(190) },
    { id: 22, content: "Am refăcut tot layout-ul", senderId: 2, createdAt: minutesAgo(180) },
    { id: 23, content: "Serios?", senderId: CURRENT_USER_ID, createdAt: minutesAgo(170) },
    { id: 24, content: "Da, era prea încărcat", senderId: 2, createdAt: minutesAgo(160) },
    { id: 25, content: "Makes sense", senderId: CURRENT_USER_ID, createdAt: minutesAgo(150) },
    { id: 26, content: "Ți-am trimis design-ul pe Figma", senderId: 2, createdAt: minutesAgo(15) },
    { id: 27, content: "Poți să te uiți când ai timp?", senderId: 2, createdAt: minutesAgo(14) },
    { id: 28, content: "Și să-mi dai feedback", senderId: 2, createdAt: minutesAgo(13) },
  ],

  203: [
    { id: 40, content: "Brooooo", senderId: 3, createdAt: minutesAgo(90) },
    { id: 41, content: "Ce?", senderId: CURRENT_USER_ID, createdAt: minutesAgo(88) },
    { id: 42, content: "Am văzut ce ai făcut 😂", senderId: 3, createdAt: minutesAgo(85) },
    { id: 43, content: "Nu era intenționat", senderId: CURRENT_USER_ID, createdAt: minutesAgo(83) },
    { id: 44, content: "Sigur nu 😏", senderId: 3, createdAt: minutesAgo(80) },
    { id: 45, content: "😂😂😂", senderId: 3, createdAt: minutesAgo(60) },
  ],

  204: [
    { id: 60, content: "Salut, cum merge task-ul?", senderId: 4, createdAt: minutesAgo(300) },
    { id: 61, content: "Destul de bine", senderId: CURRENT_USER_ID, createdAt: minutesAgo(290) },
    { id: 62, content: "Cred că termin azi", senderId: CURRENT_USER_ID, createdAt: minutesAgo(280) },
    { id: 63, content: "Perfect", senderId: 4, createdAt: minutesAgo(270) },
    { id: 64, content: "Să nu uităm de edge cases", senderId: 4, createdAt: minutesAgo(260) },
    { id: 65, content: "Da, lucrez și la alea", senderId: CURRENT_USER_ID, createdAt: minutesAgo(250) },
    { id: 66, content: "Deadline-ul e mâine dimineață", senderId: 4, createdAt: minutesAgo(180) },
  ],

  205: [],
};
