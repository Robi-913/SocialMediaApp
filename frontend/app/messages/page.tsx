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

    useEffect(() => {
        activeParticipantIdRef.current = activeConversation?.participant.id ?? null;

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

                    // BONUS: Aici ai putea actualiza și `setConversations` ca să pui mesajul în lista din stânga!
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
                    let data = await res.json();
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
                            if (!data.find((c: Conversation) => c.id === activeConv.id)) {
                                data = [activeConv, ...data];
                            }
                        }
                    }
                    setConversations(data);
                }
            } catch (err) {
                console.error("Failed to fetch conversations:", err);
            }
        };
        fetchConversations();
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
                        onSelect={handleSelectConversation}
                    /></div>
                {/* message main */}
                <div className='flex-1 w-full '>
                    {activeConversation && (
                        <Chat
                            activeConversation={activeConversation}
                            messages={messages}
                            currentUserId={currentUserId}
                            stompClient={stompClient}
                        />
                    )}
                </div>
            </main>
        </div>
    )
}

export default MessagePage