'use client';

import { useState, useRef, useEffect } from 'react';
import { sendMessageToWebhook } from '../actions';

interface ChatAreaProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  setMessages: (
    messages: Array<{ role: 'user' | 'assistant'; content: string }> |
      ((prev: Array<{ role: 'user' | 'assistant'; content: string }>) => Array<{ role: 'user' | 'assistant'; content: string }>)
  ) => void;
}

export default function ChatArea({ isSidebarOpen, setIsSidebarOpen, messages, setMessages }: ChatAreaProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);



  const handleSend = async () => {
    if (message.trim()) {
      const userMessage = message;
      setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
      setMessage('');

      try {
        const response = await sendMessageToWebhook(userMessage);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: typeof response === 'string' ? response : JSON.stringify(response) },
        ]);
      } catch (error) {
        console.error('Failed to send message:', error);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Sorry, there was an error processing your message.' },
        ]);
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          // Empty State
          <div className="h-full flex flex-col items-center justify-center px-4">
            <div className="max-w-3xl w-full space-y-8">
            </div>
          </div>
        ) : (
          // Messages
          <div className="py-8">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className="py-8"
              >
                <div className={`max-w-3xl mx-auto px-4 flex gap-6 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {/* Avatar - Left for GPT */}
                  {msg.role === 'assistant' && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                        <svg
                          className="w-5 h-5 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                      </div>
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="max-w-xl space-y-2">
                    <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                    </div>
                  </div>

                  {/* Avatar - Right for User */}
                  {msg.role === 'user' && (
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-semibold">
                        U
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 flex justify-center">
        <div className="max-w-3xl w-full">
          <div
            className="bg-[#2F2F2F] px-3 py-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 shadow-lg"
            style={{ borderRadius: '28px' }}
          >
            {/* Plus Button */}
            <button
              type="button"
              className="flex items-center justify-center w-9 h-9 rounded-lg hover:bg-gray-600/30 transition-colors"
              aria-label="파일 추가"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
                className="text-gray-400"
              >
                <path d="M9.33496 16.5V10.665H3.5C3.13273 10.665 2.83496 10.3673 2.83496 10C2.83496 9.63273 3.13273 9.33496 3.5 9.33496H9.33496V3.5C9.33496 3.13273 9.63273 2.83496 10 2.83496C10.3673 2.83496 10.665 3.13273 10.665 3.5V9.33496H16.5L16.6338 9.34863C16.9369 9.41057 17.165 9.67857 17.165 10C17.165 10.3214 16.9369 10.5894 16.6338 10.6514L16.5 10.665H10.665V16.5C10.665 16.8673 10.3673 17.165 10 17.165C9.63273 17.165 9.33496 16.8673 9.33496 16.5Z"></path>
              </svg>
            </button>

            {/* Text Input */}
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="무엇이든 물어보세요"
              className="bg-transparent px-2 py-2 text-[15px] text-white placeholder-gray-500 outline-none resize-none max-h-52 leading-6 min-h-[40px]"
              rows={1}
            />

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!message.trim()}
              aria-label="전송"
              data-testid="send-button"
              className={`flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-200 ${message.trim()
                ? 'bg-white text-black hover:bg-gray-200'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M8.99992 16V6.41407L5.70696 9.70704C5.31643 10.0976 4.68342 10.0976 4.29289 9.70704C3.90237 9.31652 3.90237 8.6835 4.29289 8.29298L9.29289 3.29298L9.36907 3.22462C9.76184 2.90427 10.3408 2.92686 10.707 3.29298L15.707 8.29298L15.7753 8.36915C16.0957 8.76192 16.0731 9.34092 15.707 9.70704C15.3408 10.0732 14.7618 10.0958 14.3691 9.7754L14.2929 9.70704L10.9999 6.41407V16C10.9999 16.5523 10.5522 17 9.99992 17C9.44764 17 8.99992 16.5523 8.99992 16Z"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
