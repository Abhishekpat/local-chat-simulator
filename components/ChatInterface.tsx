import React, { useState, useEffect, useRef } from 'react';
import { User, Message } from '../types';
import { supabase } from '../lib/supabase';
import MessageItem from './MessageItem';

interface ChatInterfaceProps {
  user: User;
  onLogout: () => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user, onLogout }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'messages' },
        () => {
          setMessages([]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('timestamp', { ascending: true });

    if (error) {
      console.error('Failed to fetch messages:', error.message);
    } else {
      setMessages(data || []);
    }
    setLoading(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const trimmedText = inputText.trim();
    if (!trimmedText) return;

    const newMessage = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      sender: user.username,
      text: trimmedText,
      timestamp: Date.now(),
    };

    setInputText('');
    setMessages((prev) => [...prev, newMessage]);

    const { error } = await supabase.from('messages').insert([newMessage]);
    if (error) {
      console.error('Failed to send message:', error.message);
      setMessages((prev) => prev.filter((m) => m.id !== newMessage.id));
    }
  };

  const clearChat = async () => {
    if (!window.confirm('Are you sure you want to clear the entire chat history?')) return;

    const { error } = await supabase.from('messages').delete().neq('id', '');
    if (error) {
      console.error('Failed to clear chat:', error.message);
    } else {
      setMessages([]);
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full bg-white shadow-2xl relative overflow-hidden">
      <header className="px-6 py-4 bg-white border-b border-gray-100 flex items-center justify-between sticky top-0 z-10 backdrop-blur-md bg-white/80">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold border-2 border-indigo-200">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-bold text-gray-900 leading-tight">Chat Room</h2>
            <div className="flex items-center text-xs text-green-500 font-semibold">
              <span className="w-2 h-2 rounded-full bg-green-500 mr-1.5"></span>
              Active: {user.username}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={clearChat}
            title="Clear Chat"
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
          <button
            onClick={onLogout}
            className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-gray-100 transition-all uppercase tracking-wider"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50/30">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="bg-gray-100 rounded-full p-6 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-gray-500 font-medium">No messages yet.</h3>
            <p className="text-gray-400 text-sm mt-1">Start a conversation to see it here!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageItem
              key={msg.id}
              message={msg}
              isMe={msg.sender === user.username}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 bg-white border-t border-gray-100">
        <form
          onSubmit={handleSendMessage}
          className="flex items-center space-x-2 bg-gray-100 rounded-2xl p-1 shadow-inner focus-within:ring-2 focus-within:ring-indigo-100 transition-all"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 bg-transparent py-3 px-4 outline-none text-gray-800 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`p-3 rounded-xl transition-all ${
              inputText.trim()
                ? 'bg-indigo-600 text-white shadow-lg hover:shadow-indigo-200'
                : 'text-gray-300'
            }`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
        <p className="text-[10px] text-gray-400 text-center mt-3 uppercase tracking-widest font-semibold">
          Powered by Supabase
        </p>
      </footer>
    </div>
  );
};

export default ChatInterface;
