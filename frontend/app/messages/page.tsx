"use client";

import React, { useEffect, useState } from 'react'
import AppNavbar from '../components/Navbar';
import { ChatMessage, Conversation } from '../types';
import ConversationList from '../components/ConversationList';
import { mockMessages, mockConversations } from "../mock/feeddata"
import Chat from '../components/Chat';

const MessagePage = () => {
    const [navUser, setNavUser] = useState({ username: "User", avatar: "" })
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [currentUserId, setCurrentUserId] = useState<number>(0)


    useEffect(() => {
        const stored = localStorage.getItem("user");
        if (stored) {
            const user = JSON.parse(stored);
            setNavUser({
                username: user.username ?? "User",
                avatar: user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`,
            })
            setCurrentUserId(999)
        }

        setConversations(mockConversations);
    }, []

    )

    return (
        <div>
            <AppNavbar user={navUser} />
            <main className='pt-32 px-10 mx-20 pb-10 h-screen flex gap-5'>
                {/* sidebar with conversations */}
                <div className='w-72 flex-shrink-0'>
                    <ConversationList
                        conversations={conversations}
                        activeId={activeConversation?.id ?? null}
                        onSelect={
                            (conv) => {
                                setActiveConversation(conv)
                                setMessages(mockMessages[conv.id] ?? [])
                            }
                        }
                    /></div>
                {/* message main */}
                <div className='flex-1 w-full '>
                    {activeConversation && (
                        <Chat
                            activeConversation={activeConversation}
                            messages={messages}
                            currentUserId={currentUserId}
                        />
                    )}
                </div>
            </main>
        </div>
    )
}

export default MessagePage