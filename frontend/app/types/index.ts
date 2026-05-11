// ─── AUTH ─────────────────────────────────────────────────────────────────────

export interface UserDto {
  id: number;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  role: "USER" | "ADMIN";
  validated: boolean;
  createdAt: string;
}

export interface AdminUserDto {
  id: number;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  role: "USER" | "ADMIN";
  validated: boolean;
  createdAt: string;
}

export interface UserProfileDto {
  id: number;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  friendCount: number;
  createdAt: string;
}

// ─── POSTS / FEED ─────────────────────────────────────────────────────────────

export type RelationshipStatus = "FRIEND" | "PENDING" | "NOT_FRIEND";

export interface MinimalUserDto {
  id: number;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  friendStatus: RelationshipStatus;

}

export type ModerationStatus =
  | "NOT_PROCESSED"
  | "VALIDATED"
  | "FLAGGED"
  | "BAD_CONTENT";

export interface Post {
  id: number;
  content: string;
  mediaUrl: string | null;
  author: MinimalUserDto;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

export interface CommentDto {
  id: number;
  content: string;
  author: MinimalUserDto;
  createdAt: string;
}

export interface FeedResponse {
  data: Post[];
  total: number;
  nextCursor: string | null;
}

export interface PagedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ─── FRIENDS ──────────────────────────────────────────────────────────────────

export interface FriendSuggestion {
  user: MinimalUserDto;
  mutualFriendsCount: number;
}

// ─── NOTIFICATIONS  ───────────

export interface NotificationActor {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "friend_request" | "friend_accepted";
  message: string;
  referenceId: string;
  isRead: boolean;
  createdAt: string;
  actor: NotificationActor;
}

// CHAT --------------

export interface Conversation {
  id: number;
  participant: MinimalUserDto;
  lastMessage: ChatMessage | null;
  unreadCount: number;
}

export interface ChatMessage {
  id: number;
  content: string;
  senderId: number;
  readAt: string | null;
  createdAt: string;
}