import React, { useEffect, useState } from 'react'
import { ChatMessage, Conversation } from '../types'
import { TbSend2 } from "react-icons/tb";
import { useRef } from "react";
import { motion } from "framer-motion"
import Link from "next/link";
import { Client } from '@stomp/stompjs';


interface ChatProps {
    activeConversation: Conversation
    messages: ChatMessage[]
    currentUserId: number;
    stompClient: Client;

}

const Chat = ({ activeConversation, messages, currentUserId, stompClient }: ChatProps) => {
    const { participant, lastMessage, unreadCount } = activeConversation
    const ref = useRef<HTMLTextAreaElement>(null)
    const [newMessage, setNewMessage] = useState("");
    const messageEndRef = useRef<HTMLDivElement>(null);
    const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
        const el = ref.current
        if (el) {
            el.style.height = "auto";
            el.style.height = el.scrollHeight + "px"
        }
    };
    const handleSubmit = () => {
        if (!newMessage.trim() || !stompClient) return;
        const content = newMessage;
        setNewMessage("")
        if (ref.current) ref.current.style.height = "auto";

        stompClient.publish({
            destination: `/app/chat/${activeConversation.id}`,
            body: JSON.stringify({ content: content })
        })
    }
    useEffect(() => {
        messageEndRef.current?.scrollIntoView({ behavior: "auto" })
    }, [messages]);
    return (
        <div className='h-[80vh] glass-card pt-5 px-5 py-5 relative flex flex-col '>
            {/*Top Part */}
            <Link href={`/profile/${participant.id}`}>
                <div className='border-b border-gray-500/50 flex items-center h-16 pb-2 flex-shrink-0'>

                    <div className='w-12 h-12 rounded-full overflow-hidden'>
                        {participant.avatarUrl
                            ? <img src={participant.avatarUrl} ></img>
                            : participant.displayName.charAt(0).toUpperCase()

                        }
                    </div>
                    <h1 className='text-body-lg pl-5'>
                        {participant.displayName}
                    </h1>

                </div>
            </Link>

            {/* Messages */}
            <div className=' overflow-y-auto w-full flex-1 flex flex-col  no-scrollbar'>
                <div className='flex-1 min-h-[10px]'></div>
                <div className='flex flex-col w-full justify-end my-5'>
                    {messages.map((message, index) => {
                        const isMine = message.senderId === currentUserId;
                        const prevMessage = index > 0 ? messages[index - 1] : null;
                        let showtime = index === 0;
                        if (prevMessage) {
                            const diffMins = (new Date(message.createdAt).getTime() - new Date(prevMessage.createdAt).getTime()) / 60000
                            if (message.senderId !== prevMessage.senderId && diffMins > 10) {
                                showtime = true;
                            }
                        }
                        return (<React.Fragment key={message.id}>
                            {showtime && (
                                <div className="w-full flex justify-center my-3">
                                    <span className="text-[11px] text-gray-400 font-medium">
                                        {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            )}

                            <div key={message.id} className={`w-full flex h-auto  mb-1 ${isMine
                                ? "justify-end"
                                : " justify-start"
                                }`}>
                                <div className={`w-fit max-w-[40vw] px-3 py-2  ${isMine
                                    ? "text-right glass-card rounded-br-sm"
                                    : "text-left bg-white rounded-bl-sm rounded-3xl"
                                    }`}>{message.content}</div>
                            </div>
                        </React.Fragment>)

                    }
                    )}
                    <div ref={messageEndRef} />
                </div>
            </div>

            {/* Bottom part */}
            <div className=' w-full min-h-10 pb-xs pt-3 bg-white rounded-2xl flex justify-between px-5 items-end'>

                <div className='w-full'>
                    <textarea
                        ref={ref}
                        className='block w-full resize-none outline-none leading-5 pb-1 m-0 text-body'
                        placeholder='type a message...'
                        rows={1}
                        onInput={handleInput}
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                            }
                        }}
                    />
                </div>

                <motion.div
                    whileTap={{ scale: 0.5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className='rounded-full p-1 bg-transparent hover:bg-gray-200 transition-all'
                    onClick={() => handleSubmit()}
                >

                    <TbSend2 size={"20px"} />
                </motion.div>

            </div>

        </div >
    )
}

export default Chat