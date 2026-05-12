"use client";

import React, { useEffect, useState, useRef } from 'react'
import AppNavbar from '../components/Navbar';
import { ChatMessage, Conversation } from '../types';
import ConversationList from '../components/ConversationList';
import Chat from '../components/Chat';
import { useSearchParams } from 'next/navigation';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';



const MessagePage = () => {
    const [navUser, setNavUser] = useState({ username: "User", avatar: "" })
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null)
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [currentUserId, setCurrentUserId] = useState<number>(0)
    const searchParams = useSearchParams();
    const targetUserId = searchParams.get("userId");
    const [stompClient, setStompClient] = useState<Client | null>(null);
    const activeParticipantIdRef = useRef<number | null>(null);
    const activeConversationIdRef = useRef<number | null>(null);

    useEffect(() => {
        activeParticipantIdRef.current = activeConversation?.participant.id ?? null;
        activeConversationIdRef.current = activeConversation?.id ?? null;
    }, [activeConversation])

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        // Creăm clientul STOMP
        const client = new Client({
            // Backend-ul Spring Boot folosește SockJS pe ruta /ws
            webSocketFactory: () => new SockJS('http://localhost:8080/ws'), // Asigură-te că portul 8080 e cel corect
            connectHeaders: {
                Authorization: `Bearer ${token}`
            },
            onConnect: () => {
                console.log('Connected to WebSocket');

                // Ne abonăm la canalul nostru personal unde primim TOATE mesajele
                client.subscribe('/user/queue/messages', (message) => {
                    const receivedMsg = JSON.parse(message.body);

                    // Decidem dacă mesajul e pentru conversația deschisă pe ecran
                    setMessages((prevMessages) => {
                        // currentUserId e asincron în state, mai bine luăm id-ul din localstorage dacă e cazul, 
                        // dar funcționează și verificând participantul
                        const isForCurrentChat =
                            receivedMsg.senderId === activeParticipantIdRef.current ||
                            receivedMsg.senderId === JSON.parse(localStorage.getItem("user") || "{}").id;

                        if (isForCurrentChat) {
                            return [...prevMessages, receivedMsg]; // Afișăm pe ecran imediat
                        }
                        return prevMessages;
                    });


                    // Actualizăm și lista din stânga (ConversationList) ca să afișeze ultimul mesaj
                    setConversations(prev => {
                        return prev.map(c => {
                            if (activeConversationIdRef.current && c.id === activeConversationIdRef.current) {
                                return {
                                    ...c,
                                    lastMessage: {
                                        content: receivedMsg.content,
                                        senderId: receivedMsg.senderId,
                                        createdAt: receivedMsg.createdAt
                                    }
                                };
                            }
                            return c;
                        });
                    });
                });
            },
            onStompError: (frame) => {
                console.error('Broker error: ', frame.headers['message']);
            }
        });

        client.activate();
        setStompClient(client);

        return () => {
            client.deactivate();
        };
    }, []);



    const handleSelectConversation = async (conv: Conversation) => {
        setActiveConversation(conv);

        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch(`/api/conversations/${conv.id}/messages`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                const data = await res.json();
                setMessages(data);
                if (conv.unreadCount > 0) {
                    fetch(`api/conversations/${conv.id}/read`, {
                        method: "PUT",
                        headers: { Authorization: `Bearer ${token}` }
                    }).catch(err => console.error("Failed to mar as read", err));
                    setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unreadCount: 0 } : c))
                    setActiveConversation(prev => prev ? { ...prev, unreadCount: 0 } : null);
                }
            }
        } catch (err) {
            console.error("Failed to fetch messages: ", err)
        }
    };


    useEffect(() => {
        const stored = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        if (stored) {
            const user = JSON.parse(stored);
            setNavUser({ username: user.username ?? "User", avatar: user.avatarUrl ?? `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`, })
            setCurrentUserId(user.id)
        }
        const fetchConversations = async () => {
            if (!token) return;
            try {
                const res = await fetch("/api/conversations", {
                    headers: { Authorization: `Bearer ${token}` }
                })
                if (res.ok) {
                    let fetchedData = await res.json();
                    if (targetUserId) {
                        const postRes = await fetch("/api/conversations", {
                            method: "POST",
                            headers: {
                                Authorization: `Bearer ${token}`,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({ participantId: Number(targetUserId) })
                        });
                        if (postRes.ok) {
                            const activeConv = await postRes.json();
                            handleSelectConversation(activeConv);
                            if (!fetchedData.find((c: Conversation) => c.id === activeConv.id)) {
                                fetchedData = [activeConv, ...fetchedData];
                            }
                        }
                    }
                    // Folosim prev pentru a nu suprascrie aiurea state-ul
                    setConversations(prev => {
                        const noDuplicates = [...fetchedData];
                        prev.forEach(p => {
                            if (!noDuplicates.find(n => n.id === p.id)) {
                                noDuplicates.push(p);
                            }
                        });
                        return noDuplicates;
                    });
                }
            } catch (err) {
                console.error("Failed to fetch conversations:", err);
            }
        };
        fetchConversations();
    }, [targetUserId]);


    return (
        <div>
            <AppNavbar user={navUser} />
            <main className='pt-32 px-10 mx-20 pb-10 h-screen flex gap-5'>
                {/* sidebar with conversations */}
                <div className='w-72 flex-shrink-0'>
                    <ConversationList
                        conversations={conversations}
                        activeId={activeConversation?.id ?? null}
                        onSelect={handleSelectConversation}
                    /></div>
                {/* message main */}
                <div className='flex-1 w-full '>
                    {activeConversation ? (
                        <Chat
                            activeConversation={activeConversation}
                            messages={messages}
                            currentUserId={currentUserId}
                            stompClient={stompClient}
                        />
                    ) : (
                        <div className="h-[80vh] glass-card flex flex-col items-center justify-center text-[var(--color-text-faint)] opacity-70">
                            <svg viewBox="0 0 24 24" className="w-16 h-16 mb-4" fill="none" stroke="currentColor" strokeWidth={1}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <p className="text-xl font-medium text-[var(--color-text)] mb-2" style={{ fontFamily: "var(--font-display)" }}>Your Messages</p>
                            <p className="text-sm">Select a conversation from the sidebar to start chatting.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}

export default MessagePage