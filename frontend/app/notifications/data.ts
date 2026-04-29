export type NotificationActor = {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
};

export type FriendRequest = {
  id: string;
  actor: NotificationActor;
  mutualFriends: number;
  requestedAt: string;
};

export type ActivityNotification = {
  id: string;
  type: "like" | "comment" | "friend_accepted" | "general";
  actor: NotificationActor;
  message: string;
  referenceLabel?: string;
  createdAt: string;
  isRead: boolean;
};

export const notificationsNavUser = {
  username: "Alex",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
};

export const notificationActors: NotificationActor[] = [
  {
    id: "u2",
    username: "mariapop",
    displayName: "Maria Pop",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
  },
  {
    id: "u3",
    username: "andrei.dev",
    displayName: "Andrei Ionescu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Andrei",
  },
  {
    id: "u4",
    username: "raluca.ux",
    displayName: "Raluca Dinu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raluca",
  },
  {
    id: "u5",
    username: "bogdan.codes",
    displayName: "Bogdan Marin",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bogdan",
  },
  {
    id: "u6",
    username: "ioana.vlad",
    displayName: "Ioana Vlad",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ioana",
  },
];

export const friendRequests: FriendRequest[] = [
  {
    id: "fr1",
    actor: notificationActors[0],
    mutualFriends: 8,
    requestedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: "fr2",
    actor: notificationActors[2],
    mutualFriends: 10,
    requestedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    id: "fr3",
    actor: notificationActors[4],
    mutualFriends: 6,
    requestedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

export const activityNotifications: ActivityNotification[] = [
  {
    id: "n1",
    type: "like",
    actor: notificationActors[1],
    message: "liked your post",
    referenceLabel: "the best interfaces disappear",
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    isRead: false,
  },
  {
    id: "n2",
    type: "comment",
    actor: notificationActors[0],
    message: "commented on your post",
    referenceLabel: "quiet screens and useful details",
    createdAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
    isRead: false,
  },
  {
    id: "n3",
    type: "friend_accepted",
    actor: notificationActors[3],
    message: "accepted your friend request",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    isRead: true,
  },
  {
    id: "n4",
    type: "like",
    actor: notificationActors[2],
    message: "liked your post",
    referenceLabel: "ship the thing, then improve it",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    isRead: true,
  },
  {
    id: "n5",
    type: "general",
    actor: notificationActors[4],
    message: "shared a post you might like",
    referenceLabel: "frontend notes for calmer products",
    createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString(),
    isRead: true,
  },
  {
    id: "n6",
    type: "comment",
    actor: notificationActors[1],
    message: "replied to a thread you follow",
    referenceLabel: "new ideas for search",
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    isRead: true,
  },
];
