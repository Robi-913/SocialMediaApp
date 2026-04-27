export type SearchPerson = {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  mutualFriends: number;
  isFriend: boolean;
};

export type SearchPost = {
  id: string;
  author: SearchPerson;
  content: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  tags: string[];
  isFriend: boolean;
};

export type RecentSearch = {
  id: string;
  label: string;
  detail: string;
  type: "person" | "post" | "tag";
  avatar?: string;
};

export const searchNavUser = {
  username: "Alex",
  avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
};

export const searchPeople: SearchPerson[] = [
  {
    id: "u1",
    username: "alexpopescu",
    displayName: "Alex Popescu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    bio: "Keeps design quiet, useful, and honest.",
    mutualFriends: 12,
    isFriend: true,
  },
  {
    id: "u2",
    username: "mariapop",
    displayName: "Maria Pop",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
    bio: "Photos, coffee notes, and tiny city discoveries.",
    mutualFriends: 8,
    isFriend: false,
  },
  {
    id: "u3",
    username: "andrei.dev",
    displayName: "Andrei Ionescu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Andrei",
    bio: "Building small tools and writing about the process.",
    mutualFriends: 5,
    isFriend: false,
  },
  {
    id: "u4",
    username: "raluca.ux",
    displayName: "Raluca Dinu",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Raluca",
    bio: "Interfaces, research notes, and soft launches.",
    mutualFriends: 10,
    isFriend: false,
  },
  {
    id: "u5",
    username: "bogdan.codes",
    displayName: "Bogdan Marin",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bogdan",
    bio: "Frontend experiments and late-night debugging wins.",
    mutualFriends: 4,
    isFriend: false,
  },
];

export const explorePosts: SearchPost[] = [
  {
    id: "p1",
    author: searchPeople[0],
    content:
      "the best interfaces disappear. you stop seeing the app and start just living in it. that's what we're building.",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    likeCount: 121,
    commentCount: 10,
    tags: ["design", "bubble", "interfaces"],
    isFriend: true,
  },
  {
    id: "p2",
    author: searchPeople[1],
    content:
      "a quiet morning walk, one good coffee, and a page full of notes. exactly the kind of reset I needed.",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    likeCount: 84,
    commentCount: 23,
    tags: ["morning", "notes", "friends"],
    isFriend: false,
  },
  {
    id: "p3",
    author: searchPeople[2],
    content:
      "tiny product rule: make the common path feel effortless before polishing the rare path.",
    createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
    likeCount: 209,
    commentCount: 15,
    tags: ["product", "frontend", "focus"],
    isFriend: false,
  },
  {
    id: "p4",
    author: searchPeople[3],
    content:
      "sketched a new flow today. fewer choices, clearer intent, calmer screens.",
    createdAt: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString(),
    likeCount: 317,
    commentCount: 42,
    tags: ["ux", "screens", "design"],
    isFriend: false,
  },
  {
    id: "p5",
    author: searchPeople[4],
    content:
      "the bug was one stale state update. naturally, I found it immediately after explaining it out loud.",
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    likeCount: 55,
    commentCount: 8,
    tags: ["frontend", "debugging", "state"],
    isFriend: false,
  },
  {
    id: "p6",
    author: searchPeople[1],
    content:
      "saved a thread of places to visit this weekend. open skies, old streets, and nowhere urgent to be.",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    likeCount: 73,
    commentCount: 19,
    tags: ["weekend", "friends", "city"],
    isFriend: false,
  },
  {
    id: "p7",
    author: searchPeople[2],
    content:
      "cleaned up a tiny component and somehow the whole page started breathing better.",
    createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    likeCount: 144,
    commentCount: 12,
    tags: ["frontend", "components", "design"],
    isFriend: false,
  },
  {
    id: "p8",
    author: searchPeople[3],
    content:
      "notes from testing: people notice confidence before decoration. clarity really does carry the room.",
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    likeCount: 188,
    commentCount: 31,
    tags: ["research", "ux", "clarity"],
    isFriend: false,
  },
  {
    id: "p9",
    author: searchPeople[4],
    content:
      "shipping small again today. just enough polish to make the next step obvious.",
    createdAt: new Date(Date.now() - 44 * 60 * 60 * 1000).toISOString(),
    likeCount: 96,
    commentCount: 7,
    tags: ["shipping", "product", "focus"],
    isFriend: false,
  },
];

export const recentSearches: RecentSearch[] = [
  {
    id: "r1",
    label: "Maria Pop",
    detail: "@mariapop",
    type: "person",
    avatar: searchPeople[1].avatar,
  },
  {
    id: "r2",
    label: "frontend",
    detail: "tag",
    type: "tag",
  },
  {
    id: "r3",
    label: "quiet interfaces",
    detail: "post search",
    type: "post",
  },
  {
    id: "r4",
    label: "Raluca Dinu",
    detail: "@raluca.ux",
    type: "person",
    avatar: searchPeople[3].avatar,
  },
];
