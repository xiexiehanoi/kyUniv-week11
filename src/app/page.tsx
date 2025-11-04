'use client';

import { useState, useRef } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';

interface Chat {
  id: string;
  title: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  createdAt: Date;
}

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const currentChatIdRef = useRef<string | null>(null);

  const currentChat = chats.find(chat => chat.id === currentChatId);
  const messages = currentChat?.messages || [];

  const handleNewChat = () => {
    const newChat: Chat = {
      id: Date.now().toString(),
      title: '새 채팅',
      messages: [],
      createdAt: new Date(),
    };
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat.id);
    currentChatIdRef.current = newChat.id;
  };

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
    currentChatIdRef.current = chatId;
  };

  const setMessages = (
    newMessages: Array<{ role: 'user' | 'assistant'; content: string }> |
    ((prev: Array<{ role: 'user' | 'assistant'; content: string }>) => Array<{ role: 'user' | 'assistant'; content: string }>)
  ) => {
    setChats(prevChats => {
      // Use ref for immediate access to current chat ID
      const activeChatId = currentChatIdRef.current;

      // Get current messages from state
      const currentMessages = activeChatId
        ? prevChats.find(c => c.id === activeChatId)?.messages || []
        : [];

      // Handle function updater
      const updatedMessages = typeof newMessages === 'function'
        ? newMessages(currentMessages)
        : newMessages;

      // If no current chat exists, create a new one automatically
      if (!activeChatId) {
        const firstUserMessage = updatedMessages.find(m => m.role === 'user');
        const newTitle = firstUserMessage
          ? firstUserMessage.content.slice(0, 30) + (firstUserMessage.content.length > 30 ? '...' : '')
          : '새 채팅';

        const newChat: Chat = {
          id: Date.now().toString(),
          title: newTitle,
          messages: updatedMessages,
          createdAt: new Date(),
        };
        setCurrentChatId(newChat.id);
        currentChatIdRef.current = newChat.id;
        return [newChat, ...prevChats];
      }

      // Update existing chat
      return prevChats.map(chat => {
        if (chat.id === activeChatId) {
          // Update title based on first user message
          const firstUserMessage = updatedMessages.find(m => m.role === 'user');
          const newTitle = firstUserMessage
            ? firstUserMessage.content.slice(0, 30) + (firstUserMessage.content.length > 30 ? '...' : '')
            : chat.title;

          return {
            ...chat,
            title: newTitle,
            messages: updatedMessages,
          };
        }
        return chat;
      });
    });
  };

  return (
    <div className="flex h-screen bg-white dark:bg-[#0D0D0D] overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        onNewChat={handleNewChat}
        chats={chats}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
      />

      {/* Main Chat Area */}
      <ChatArea
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        messages={messages}
        setMessages={setMessages}
      />
    </div>
  );
}
