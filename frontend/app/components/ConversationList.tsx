import React, { useState } from 'react'
import { Conversation } from '../types';
import { FaSearch } from "react-icons/fa";
import { motion, scale } from "framer-motion"
interface Props {
    conversations: Conversation[];
    activeId: number | null;
    onSelect: (conv: Conversation) => void;
}

const ConversationList = ({ conversations, activeId, onSelect }: Props) => {
    const [search, setSearch] = useState("")
    const filtered = conversations.filter((c) => c.participant.displayName.toLowerCase().includes(search.toLowerCase()));
    const [focused, setFocused] = useState(false);
    return (
        <div className='glass-card h-[80vh] flex flex-col '>
            <h2 className='text-body-lg font-medium p-5'>
                Messages
            </h2>
            <motion.div
                animate={{ scale: focused ? 1.03 : 1 }}
                className={`mx-5 rounded-2xl p-[1px] ${focused ? "bg-gradient-radial " : ""}`}
            >
                <div className='relative  h-10  px-3 flex items-center rounded-[14px] bg-white'>

                    <FaSearch />

                    <input
                        onFocus={() => { setFocused(true) }}
                        onBlur={() => { setFocused(false) }}
                        type="text"
                        placeholder='Search...'
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full px-4 py-2 text-sm rounded-xl outline-none relative"
                    />

                </div>
            </motion.div>

            <div className="flex flex-col gap-1 overflow-y-auto flex-1 m-5 no-scrollbar scroll-fade">
                {filtered.map((conv) => (
                    <button
                        key={conv.id}
                        onClick={() => onSelect(conv)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors"
                        style={{
                            background: activeId === conv.id ? "rgba(35,35,35,0.08)" : "transparent",
                        }}
                    >
                        {/* Avatar */}
                        <div
                            className="rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold"
                            style={{
                                width: 40, height: 40,
                                background: "var(--gradient-radial)",
                                fontFamily: "var(--font-display)",
                            }}
                        >
                            {conv.participant.avatarUrl
                                ? <img src={conv.participant.avatarUrl} className="w-full h-full object-cover rounded-full" />
                                : conv.participant.displayName.charAt(0).toUpperCase()
                            }
                        </div>
                        {/* Text */}
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold truncate" style={{ fontFamily: "var(--font-display)" }}>
                                {conv.participant.displayName}
                            </p>
                            <p className="text-xs truncate" style={{ color: "var(--color-text-faint)", fontFamily: "var(--font-body)" }}>
                                {conv.lastMessage?.content ?? "No messages yet"}
                            </p>
                        </div>
                        {/* Unread badge */}
                        {conv.unreadCount > 0 && (
                            <span className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded-full flex-shrink-0"
                                style={{ background: "var(--color-black)" }}>
                                {conv.unreadCount}
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </div >
    )
}

export default ConversationList