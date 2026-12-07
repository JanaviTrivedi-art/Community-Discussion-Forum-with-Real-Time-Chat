'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Send, Users, Wifi, WifiOff } from 'lucide-react';
import { ChatMessageItem, SOCKET_URL } from '@/lib/api';
import { AuthUser, getToken, getUser } from '@/lib/auth';

const ROOMS = [
  { id: 'general', label: '#general', description: 'Campus lounge & introductions' },
  { id: 'study-group', label: '#study-group', description: 'Course notes & peer prep' },
  { id: 'help-desk', label: '#help-desk', description: 'Coding & setup questions' },
  { id: 'showcase', label: '#showcase', description: 'Share projects & wins' },
];

export default function ChatBox() {
  const [activeRoom, setActiveRoom] = useState('general');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const activeRoomRef = useRef(activeRoom);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  useEffect(() => {
    setUser(getUser());
    const token = getToken();

    const socket = io(SOCKET_URL, {
      auth: token ? { token } : undefined,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setError('');
      socket.emit('joinRoom', { room: activeRoomRef.current });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('roomHistory', (payload: { room: string; messages: ChatMessageItem[] }) => {
      if (payload.room === activeRoomRef.current) {
        setMessages(payload.messages);
      }
    });

    socket.on('newMessage', (message: ChatMessageItem) => {
      if (message.room === activeRoomRef.current) {
        setMessages((prev) => [...prev, message]);
      }
    });

    socket.on(
      'roomPresence',
      (payload: { room: string; onlineCount: number; users: string[] }) => {
        if (payload.room === activeRoomRef.current) {
          setOnlineCount(payload.onlineCount);
          setOnlineUsers(payload.users);
        }
      },
    );

    socket.on(
      'userTyping',
      (payload: { room: string; userName: string; isTyping: boolean }) => {
        if (payload.room !== activeRoomRef.current) return;
        setTypingUsers((prev) => {
          if (payload.isTyping) {
            return prev.includes(payload.userName) ? prev : [...prev, payload.userName];
          }
          return prev.filter((name) => name !== payload.userName);
        });
      },
    );

    socket.on('chatError', (payload: { message: string }) => {
      setError(payload.message);
    });

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socketRef.current?.connected) {
      setMessages([]);
      setTypingUsers([]);
      socketRef.current.emit('joinRoom', { room: activeRoom });
    }
  }, [activeRoom]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleInputChange = (value: string) => {
    setText(value);
    if (!socketRef.current?.connected || !user) return;

    socketRef.current.emit('typing', { room: activeRoom, isTyping: value.trim().length > 0 });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typing', { room: activeRoom, isTyping: false });
    }, 1500);
  };

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !socketRef.current) return;

    setError('');
    socketRef.current.emit('sendMessage', {
      room: activeRoom,
      content: text.trim(),
    });
    setText('');
  };

  return (
    <div className="grid gap-4 md:grid-cols-[240px_1fr]">
      <aside className="rounded-2xl border border-[#EAE2D6] bg-white p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#78716C]">
            Channels
          </span>
          <span
            className={`flex items-center gap-1 text-xs font-semibold ${
              connected ? 'text-[#0F766E]' : 'text-[#E05A47]'
            }`}
          >
            {connected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {connected ? 'Live' : 'Connecting'}
          </span>
        </div>

        <div className="space-y-1">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => setActiveRoom(room.id)}
              className={`w-full rounded-xl px-3 py-2.5 text-left transition ${
                activeRoom === room.id
                  ? 'bg-[#CCFBF1] text-[#0F766E]'
                  : 'text-[#44403C] hover:bg-[#F5EFE6]'
              }`}
            >
              <div className="text-sm font-semibold">{room.label}</div>
              <div className="text-xs text-[#78716C]">{room.description}</div>
            </button>
          ))}
        </div>
      </aside>

      <section className="flex h-[560px] flex-col rounded-2xl border border-[#EAE2D6] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE2D6] px-5 py-3.5">
          <div>
            <h2 className="font-semibold text-[#1C1917]">#{activeRoom}</h2>
            <p className="text-xs text-[#78716C]">
              Socket.IO channel with persisted message history &amp; typing indicators
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-[#FFF0ED] px-3 py-1 text-xs font-medium text-[#C2410C]">
            <Users className="h-3.5 w-3.5" />
            <span>
              {onlineCount} in room
              {onlineUsers.length > 0 ? ` (${onlineUsers.join(', ')})` : ''}
            </span>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#78716C]">
              No messages in #{activeRoom} yet. Start the conversation!
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = user?.id === msg.sender.id;
              const time = new Date(msg.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                >
                  <div className="mb-1 flex items-center gap-2 text-xs text-[#78716C]">
                    <span className="font-semibold text-[#1C1917]">{msg.sender.name}</span>
                    <span>{time}</span>
                  </div>
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                      isOwn
                        ? 'bg-[#0F766E] text-white'
                        : 'border border-[#EAE2D6] bg-[#FBF7F0] text-[#1C1917]'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {typingUsers.length > 0 && (
          <div className="px-5 pb-1.5 text-xs italic text-[#0F766E]">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}

        {error && (
          <div className="border-t border-rose-200 bg-rose-50 px-5 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        <div className="border-t border-[#EAE2D6] p-3">
          {user ? (
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                value={text}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder={`Message #${activeRoom}...`}
                className="flex-1 rounded-xl border border-[#EAE2D6] px-3.5 py-2 text-sm outline-none focus:border-[#0F766E]"
              />
              <button
                type="submit"
                disabled={!text.trim() || !connected}
                className="flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>Send</span>
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between rounded-xl bg-[#FBF7F0] px-4 py-2.5 text-sm text-[#57534E]">
              <span>Sign in to send messages in #{activeRoom}.</span>
              <Link href="/login" className="font-semibold text-[#0F766E] hover:underline">
                Sign In
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}