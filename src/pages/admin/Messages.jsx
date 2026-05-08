import React, { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../../utils/api';
import AdminLayout from '../../components/admin/AdminLayout';
import { Icon } from '../../components/ui/Icons';
import toast from 'react-hot-toast';
import '../../components/admin/AdminLayout.css';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const formatTime = (ts) =>
  new Date(ts).toLocaleString('fr-CM', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const formatRelative = (ts) => {
  const diff = Date.now() - new Date(ts).getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return new Date(ts).toLocaleDateString('fr-CM', { day: '2-digit', month: 'short' });
};

export default function AdminMessages() {
  const [sessions, setSessions]         = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages]         = useState([]);
  const [replyText, setReplyText]       = useState('');
  const [sending, setSending]           = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [search, setSearch]             = useState('');
  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  // Load sessions
  const fetchSessions = useCallback(async () => {
    try {
      const { data } = await api.get('/chat/sessions');
      setSessions(data.sessions || []);
    } catch (e) {
      toast.error('Could not load sessions');
    } finally {
      setLoadingSessions(false);
    }
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  // Socket for real-time
  useEffect(() => {
    const socket = io(API_URL, {
      query: { sessionId: 'admin', visitorName: 'Admin', isAdmin: 'true' },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    // New message from a client
    socket.on('client:new-message', ({ sessionId, visitorName, preview, at }) => {
      setSessions(prev => {
        const exists = prev.find(s => s._id === sessionId);
        if (exists) {
          return prev.map(s =>
            s._id === sessionId
              ? { ...s, lastMessage: preview, lastAt: at, unread: s._id === activeSession?._id ? 0 : (s.unread || 0) + 1 }
              : s
          ).sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));
        }
        return [{ _id: sessionId, visitorName, lastMessage: preview, lastAt: at, unread: 1 }, ...prev];
      });
    });

    // Incoming message for the open session
    socket.on('message', (msg) => {
      setMessages(prev => {
        if (prev.find(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    return () => socket.disconnect();
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load messages when session changes
  const openSession = useCallback(async (session) => {
    setActiveSession(session);
    setMessages([]);
    setLoadingMessages(true);

    // Join via socket
    socketRef.current?.emit('admin:join-session', session._id);

    try {
      const { data } = await api.get(`/chat/${session._id}`);
      setMessages(data.messages || []);
      // Mark as read
      await api.post(`/chat/${session._id}/read`).catch(() => {});
      setSessions(prev => prev.map(s => s._id === session._id ? { ...s, unread: 0 } : s));
    } catch {
      toast.error('Could not load messages');
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const sendReply = useCallback(async () => {
    if (!replyText.trim() || !activeSession || sending) return;
    setSending(true);
    try {
      // Try socket first
      if (socketRef.current?.connected) {
        socketRef.current.emit('admin:send', { sessionId: activeSession._id, text: replyText.trim() });
        setReplyText('');
      } else {
        // REST fallback
        const { data } = await api.post(`/chat/${activeSession._id}/reply`, { text: replyText.trim() });
        setMessages(prev => [...prev, data.message]);
        setReplyText('');
      }
      // Update session preview
      setSessions(prev =>
        prev.map(s => s._id === activeSession._id
          ? { ...s, lastMessage: replyText.trim(), lastAt: new Date().toISOString() }
          : s
        )
      );
    } catch {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  }, [replyText, activeSession, sending]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendReply(); }
  };

  const filteredSessions = sessions.filter(s =>
    !search || s.visitorName?.toLowerCase().includes(search.toLowerCase()) || s.lastMessage?.toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = sessions.reduce((sum, s) => sum + (s.unread || 0), 0);

  return (
    <AdminLayout title={`Messages${totalUnread > 0 ? ` (${totalUnread})` : ''}`}>
      <div className="msg-layout">

        {/* ── Sessions Sidebar ── */}
        <div className="msg-sidebar">
          <div className="msg-sidebar__header">
            <div className="msg-sidebar__search-wrap">
              <Icon.Search size={14} className="msg-sidebar__search-icon" />
              <input
                className="msg-sidebar__search"
                placeholder="Search conversations…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="msg-session-list">
            {loadingSessions ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="msg-session-skeleton">
                  <div className="skeleton-avatar" />
                  <div className="skeleton-lines">
                    <div className="skeleton-line skeleton-line--long" />
                    <div className="skeleton-line skeleton-line--short" />
                  </div>
                </div>
              ))
            ) : filteredSessions.length === 0 ? (
              <div className="msg-empty-state">
                <Icon.MessageCircle size={32} />
                <p>No conversations yet</p>
                <span>Client messages will appear here</span>
              </div>
            ) : (
              filteredSessions.map(session => (
                <button
                  key={session._id}
                  className={`msg-session-item ${activeSession?._id === session._id ? 'msg-session-item--active' : ''}`}
                  onClick={() => openSession(session)}
                >
                  <div className="msg-session-avatar">
                    {session.visitorName?.[0]?.toUpperCase() || 'G'}
                  </div>
                  <div className="msg-session-info">
                    <div className="msg-session-name">
                      {session.visitorName || 'Guest'}
                      {session.unread > 0 && (
                        <span className="msg-unread-badge">{session.unread}</span>
                      )}
                    </div>
                    <div className="msg-session-preview">{session.lastMessage || 'No messages'}</div>
                  </div>
                  <div className="msg-session-time">{formatRelative(session.lastAt)}</div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* ── Message Thread ── */}
        <div className="msg-thread">
          {!activeSession ? (
            <div className="msg-thread-empty">
              <div className="msg-thread-empty__icon">
                <Icon.MessageCircle size={40} />
              </div>
              <h3>Select a conversation</h3>
              <p>Choose a client session from the left to view their messages and reply.</p>
            </div>
          ) : (
            <>
              {/* Thread Header */}
              <div className="msg-thread-header">
                <div className="msg-thread-avatar">
                  {activeSession.visitorName?.[0]?.toUpperCase() || 'G'}
                </div>
                <div>
                  <div className="msg-thread-name">{activeSession.visitorName || 'Guest'}</div>
                  <div className="msg-thread-id">Session: {activeSession._id}</div>
                </div>
              </div>

              {/* Messages */}
              <div className="msg-messages">
                {loadingMessages ? (
                  <div className="msg-loading">Loading messages…</div>
                ) : messages.length === 0 ? (
                  <div className="msg-messages-empty">No messages in this conversation yet.</div>
                ) : (
                  messages.map((msg, i) => (
                    <div key={msg._id || i} className={`msg-bubble-wrap msg-bubble-wrap--${msg.sender}`}>
                      {msg.sender === 'client' && (
                        <div className="msg-bubble-avatar msg-bubble-avatar--client">
                          {activeSession.visitorName?.[0]?.toUpperCase() || 'G'}
                        </div>
                      )}
                      <div className={`msg-bubble msg-bubble--${msg.sender}`}>
                        {msg.type === 'image' && msg.imageUrl ? (
                          <img src={msg.imageUrl} alt="Shared" className="msg-bubble-img" />
                        ) : (
                          <span>{msg.text}</span>
                        )}
                        <div className="msg-bubble-time">{formatTime(msg.createdAt)}</div>
                      </div>
                      {msg.sender === 'admin' && (
                        <div className="msg-bubble-avatar msg-bubble-avatar--admin">A</div>
                      )}
                    </div>
                  ))
                )}
                <div ref={bottomRef} />
              </div>

              {/* Reply Input */}
              <div className="msg-reply-bar">
                <textarea
                  className="msg-reply-input"
                  placeholder={`Reply to ${activeSession.visitorName || 'Guest'}…`}
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={2}
                />
                <button
                  className="msg-reply-send"
                  onClick={sendReply}
                  disabled={!replyText.trim() || sending}
                >
                  {sending ? '…' : <Icon.Send size={16} />}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
