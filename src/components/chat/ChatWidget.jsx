import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../ui/Icons';
import './ChatWidget.css';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

// Stable session ID per browser session
const getSessionId = () => {
  let id = sessionStorage.getItem('nq_chat_session');
  if (!id) { id = `s_${Date.now()}_${Math.random().toString(36).slice(2,8)}`; sessionStorage.setItem('nq_chat_session', id); }
  return id;
};

export default function ChatWidget() {
  const { user } = useAuth();
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText]         = useState('');
  const [connected, setConnected] = useState(false);
  const [unread, setUnread]     = useState(0);
  const socketRef               = useRef(null);
  const bottomRef               = useRef(null);
  const sessionId               = getSessionId();

  const visitorName = user?.name || 'Guest';

  // Connect socket
  useEffect(() => {
    const socket = io(API_URL, {
      query: { sessionId, visitorName, isAdmin: 'false' },
      // Vercel does not support WebSockets — polling only.
      // If you move to Railway/Render, change this to ['websocket', 'polling']
      transports: ['polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('history', (msgs) => setMessages(msgs));

    socket.on('message', (msg) => {
      setMessages(prev => [...prev, msg]);
      if (msg.sender === 'admin' && !open) {
        setUnread(n => n + 1);
      }
    });

    return () => socket.disconnect();
  }, [sessionId, visitorName]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clear unread on open
  useEffect(() => {
    if (open) setUnread(0);
  }, [open]);

  const sendMessage = useCallback(() => {
    if (!text.trim() || !socketRef.current) return;
    socketRef.current.emit('client:send', { text: text.trim(), type: 'text' });
    setText('');
  }, [text]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatTime = (ts) => new Date(ts).toLocaleTimeString('fr-CM', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="chat-widget">
      {/* Floating Button */}
      <button
        className={`chat-fab ${open ? 'chat-fab--open' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Open chat"
      >
        {open ? <Icon.X size={20} /> : <Icon.MessageCircle size={22} />}
        {!open && unread > 0 && <span className="chat-fab__badge">{unread}</span>}
      </button>

      {/* Chat Panel */}
      <div className={`chat-panel ${open ? 'chat-panel--open' : ''}`}>
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header__avatar">
            <Icon.MessageCircle size={18} />
          </div>
          <div className="chat-header__info">
            <span className="chat-header__name">NQ Support</span>
            <span className={`chat-header__status ${connected ? 'online' : ''}`}>
              {connected ? 'Online' : 'Connecting...'}
            </span>
          </div>
          <button className="chat-header__close" onClick={() => setOpen(false)}>
            <Icon.X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="chat-empty">
              <Icon.MessageCircle size={32} />
              <p>Hello{user ? `, ${user.name}` : ''}! How can we help you today?</p>
              <span>We typically reply in a few minutes.</span>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={msg._id || i} className={`chat-msg chat-msg--${msg.sender}`}>
              {msg.type === 'image' && msg.imageUrl ? (
                <img src={msg.imageUrl} alt="Shared image" className="chat-msg__img" />
              ) : (
                <span className="chat-msg__text">{msg.text}</span>
              )}
              <span className="chat-msg__time">{formatTime(msg.createdAt || Date.now())}</span>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder="Type a message..."
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className="chat-send"
            onClick={sendMessage}
            disabled={!text.trim()}
          >
            <Icon.Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}