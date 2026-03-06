import React, { useEffect, useRef, useState, useCallback } from "react";
import socket from "../socket/socket.js";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft, Send, Paperclip, MoreVertical,
  HeadphonesIcon, ShieldCheck, Clock3, CheckCheck,
  X, ImageIcon,
} from "lucide-react";

const BASE_URL = "http://localhost:5000";

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const cfg = {
    open:    { cls: "bg-emerald-400/20 text-emerald-200 border-emerald-400/30", dot: "bg-emerald-400 animate-pulse", label: "Open"        },
    pending: { cls: "bg-amber-400/20 text-amber-200 border-amber-400/30",       dot: "bg-amber-400",                 label: "In Progress" },
    closed:  { cls: "bg-gray-400/20 text-gray-200 border-gray-400/30",          dot: "bg-gray-400",                  label: "Closed"      },
  };
  const c = cfg[status] || cfg.open;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${c.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
};

/* ── Message Bubble ── */
const MessageBubble = ({ msg, role, index }) => {
  const isMe = msg.senderRole === role;
  // ✅ fix: relative paths point to Express server, not React dev server
  const imgSrc = msg.image?.startsWith("/") ? `${BASE_URL}${msg.image}` : msg.image;

  return (
    <div
      className={`flex items-end gap-2.5 ${isMe ? "justify-end" : "justify-start"}`}
      style={{ animation: "fadeUp .22s ease both", animationDelay: `${index * 25}ms` }}
    >
      {!isMe && (
        <div className="w-8 h-8 rounded-full bg-indigo-100 border-2 border-indigo-200 flex items-center justify-center text-indigo-600 font-bold text-xs shrink-0 shadow-sm">
          A
        </div>
      )}

      <div className={`group relative max-w-[72%] sm:max-w-[62%] flex flex-col ${isMe ? "items-end" : "items-start"}`}>
        {imgSrc && (
          <div className={`mb-1 rounded-2xl overflow-hidden border shadow-sm ${isMe ? "border-indigo-400/30 rounded-br-md" : "border-gray-200 rounded-bl-md"}`}>
            <img src={imgSrc} alt="attachment" className="max-w-[220px] max-h-[180px] object-cover block" />
          </div>
        )}
        {msg.text && (
          <div className={`px-4 py-2.5 rounded-2xl text-sm shadow-sm leading-relaxed break-words
            ${isMe
              ? "bg-indigo-600 text-white rounded-br-md"
              : "bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-md shadow-gray-100/80"
            }`}
          >
            {msg.text}
          </div>
        )}
        <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
          <span className="text-[10px] text-gray-400 tabular-nums">
            {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
          {isMe && <CheckCheck size={11} className="text-indigo-400" />}
        </div>
      </div>

      {isMe && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-400 border-2 border-indigo-200 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-sm">
          U
        </div>
      )}
    </div>
  );
};

/* ══════════════════════════════════════════════════════════ */
function TicketChat({ role = "User" }) {
  const [message, setMessage]   = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [image, setImage]       = useState(null);
  // ✅ blocks send until server confirms join_ticket
  const [joined, setJoined]     = useState(false);

  const { ticketId } = useParams();
  const navigate     = useNavigate();
  const chatEndRef   = useRef(null);
  const textareaRef  = useRef(null);
  const fileInputRef = useRef(null);

  const ticket = {
    subject:  "Wallet balance not updating",
    status:   "open",
    category: "wallet",
  };

  /* ── Load messages ── */
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/messages/messages/${ticketId}`);
        setMessages(res.data);
      } catch (error) { console.error(error); }
    };
    if (ticketId) loadMessages();
  }, [ticketId]);

  /* ── Join room (extracted so it can be called on reconnect too) ── */
  const joinRoom = useCallback(() => {
    setJoined(false);
    // ✅ ack callback — only allow sends after server confirms
    socket.emit("join_ticket", String(ticketId), (ack) => {
      if (ack?.success) {
        setJoined(true);
        console.log("✅ Joined ticket room:", ticketId);
      }
    });
  }, [ticketId]);

  useEffect(() => {
    if (!ticketId) return;

    joinRoom(); // initial join on mount / ticketId change

    // ✅ specific handler reference so cleanup only removes this listener
    const handler = (data) => setMessages((prev) => [...prev, data]);
    socket.on("receive_message", handler);

    // ✅ re-join automatically on socket reconnect (network blip / server restart)
    socket.on("connect", joinRoom);

    return () => {
      socket.off("receive_message", handler);
      socket.off("connect", joinRoom);
    };
  }, [ticketId, joinRoom]);

  /* ── Auto scroll ── */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ── Auto-resize textarea ── */
  const handleInput = (e) => {
    setMessage(e.target.value);
    const ta = textareaRef.current;
    if (ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px"; }
  };

  /* ── Send ── */
  const handleSend = async () => {
    if (!message.trim() && !image) return;
    if (!joined) return; // ✅ hard block if room not confirmed yet

    let imagePayload = null;
    if (image?.file) {
      const arrayBuffer = await image.file.arrayBuffer();
      imagePayload = {
        buffer: arrayBuffer,   // backend: Buffer.from(image.buffer)
        name: image.file.name, // backend: image.name
        type: image.file.type,
      };
    }

    socket.emit("send_message", {
      ticketId: String(ticketId),
      text: message,
      role,               // ✅ was missing — backend needs this for senderRole
      image: imagePayload,
    });

    setMessage("");
    setImage(null);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage({ file, preview: URL.createObjectURL(file) });
    e.target.value = ""; // reset so same file can be re-selected
  };

  const groupedMessages = messages.reduce((groups, msg) => {
    const date = new Date(msg.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  // ✅ canSend also requires joined — disables button until room is confirmed
  const canSend = (message.trim() || image) && joined;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .tc-root { font-family: 'Plus Jakarta Sans', sans-serif; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .tc-messages::-webkit-scrollbar { width: 4px; }
        .tc-messages::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 4px; }
        .tc-messages::-webkit-scrollbar-track { background: transparent; }
        .tc-textarea::-webkit-scrollbar { width: 3px; }
        .tc-textarea::-webkit-scrollbar-thumb { background: #e0e7ff; border-radius: 3px; }
        .tc-send-btn { transition: background .15s, transform .15s, box-shadow .15s; }
        .tc-send-btn:hover:not(:disabled) { background: #4338ca; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(79,70,229,0.35); }
        .tc-send-btn:active:not(:disabled) { transform: translateY(0); }
        .tc-attach-btn { transition: background .15s, color .15s; }
        .tc-attach-btn:hover { background: #e0e7ff; color: #4f46e5; }
        .tc-input-wrap:focus-within { border-color: #818cf8; box-shadow: 0 0 0 3px rgba(99,102,241,.15); }
      `}</style>

      <div className="tc-root min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center p-3 sm:p-6">
        <div
          className="w-full max-w-3xl flex flex-col bg-white rounded-3xl shadow-2xl shadow-indigo-900/10 border border-gray-200 overflow-hidden"
          style={{ height: "calc(100vh - 3rem)", maxHeight: "800px" }}
        >

          {/* ══ HEADER ══ */}
          <div className="bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-5 py-4 flex items-center gap-3 shrink-0 relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/8 pointer-events-none" />
            <div className="absolute -bottom-6 right-16 w-16 h-16 rounded-full bg-white/5 pointer-events-none" />

            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors shrink-0 cursor-pointer">
              <ArrowLeft size={16} />
            </button>

            <div className="relative shrink-0">
              <div className="w-11 h-11 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center shadow-inner">
                <HeadphonesIcon size={19} className="text-white" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-400 border-2 border-indigo-700 rounded-full" />
            </div>

            <div className="flex-1 min-w-0 relative z-10">
              <p className="font-bold text-white text-sm truncate leading-snug">{ticket.subject}</p>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-indigo-200 text-xs capitalize">{ticket.category}</span>
                <span className="text-indigo-300/60 text-xs">·</span>
                {/* ✅ shows actual connection state */}
                <span className="text-emerald-300 text-xs font-semibold flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full inline-block ${joined ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
                  {joined ? "Support Online" : "Connecting…"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 relative z-10">
              <StatusBadge status={ticket.status} />
              <button className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer">
                <MoreVertical size={15} />
              </button>
            </div>
          </div>

          {/* ══ META STRIP ══ */}
          <div className="bg-indigo-50 border-b border-indigo-100 px-5 py-2 flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold">
              <ShieldCheck size={12} />
              <span>Ticket</span>
              <span className="font-mono font-bold text-indigo-700">#{ticketId?.slice(-6).toUpperCase()}</span>
            </div>
            <span className="text-indigo-200 text-xs select-none">|</span>
            <div className="flex items-center gap-1.5 text-xs text-indigo-500">
              <Clock3 size={11} />
              <span>Avg. response: <strong>~2 hrs</strong></span>
            </div>
          </div>

          {/* ══ MESSAGE AREA ══ */}
          <div className="tc-messages flex-1 overflow-y-auto px-5 py-6 space-y-1" style={{ scrollbarWidth: "thin", scrollbarColor: "#c7d2fe transparent" }}>
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full gap-4 py-10">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shadow-sm">
                  <HeadphonesIcon size={26} className="text-indigo-300" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-gray-500">No messages yet</p>
                  <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">Our support team will respond to your ticket shortly. Feel free to add more details below.</p>
                </div>
              </div>
            )}

            {Object.entries(groupedMessages).map(([date, msgs]) => (
              <div key={date} className="space-y-3">
                <div className="flex items-center gap-3 py-3">
                  <div className="flex-1 h-px bg-gray-100" />
                  <span className="text-[10px] font-bold text-gray-400 bg-gray-50 border border-gray-100 px-3 py-1 rounded-full uppercase tracking-widest whitespace-nowrap">{date}</span>
                  <div className="flex-1 h-px bg-gray-100" />
                </div>
                <div className="space-y-3">
                  {/* ✅ use msg._id as key instead of index to avoid stale renders */}
                  {msgs.map((msg, index) => (
                    <MessageBubble key={msg._id ?? index} msg={msg} role={role} index={index} />
                  ))}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-end gap-2.5 justify-start pt-1" style={{ animation: "fadeUp .2s ease both" }}>
                <div className="w-8 h-8 rounded-full bg-indigo-100 border-2 border-indigo-200 flex items-center justify-center text-indigo-600 font-bold text-xs shrink-0">A</div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* ══ INPUT AREA ══ */}
          <div className="shrink-0 border-t border-gray-100 bg-white px-4 pt-3 pb-3">
            {image && (
              <div className="mb-2.5 flex items-center gap-2">
                <div className="relative group rounded-xl overflow-hidden border border-gray-200 shadow-sm w-fit">
                  <img src={image.preview} alt="preview" className="w-16 h-16 object-cover block" />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  <button onClick={() => setImage(null)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow transition-colors">
                    <X size={10} />
                  </button>
                </div>
                <div className="text-xs text-gray-400 flex items-center gap-1">
                  <ImageIcon size={11} />
                  <span className="truncate max-w-[140px]">{image.file?.name}</span>
                </div>
              </div>
            )}

            <div className="flex items-end gap-2.5">
              <button onClick={() => fileInputRef.current?.click()} className="tc-attach-btn w-10 h-10 rounded-xl bg-gray-100 text-gray-400 flex items-center justify-center shrink-0 cursor-pointer mb-0.5">
                <Paperclip size={16} />
              </button>
              <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageSelect} className="hidden" />

              <div className="tc-input-wrap flex-1 relative bg-gray-50 border border-gray-200 rounded-2xl overflow-hidden transition-all">
                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={message}
                  onChange={handleInput}
                  onKeyDown={handleKeyDown}
                  placeholder={joined ? "Type your message…" : "Connecting to room…"}
                  disabled={!joined}
                  className="tc-textarea w-full resize-none px-4 py-3 text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ minHeight: "44px", maxHeight: "120px" }}
                />
              </div>

              <button
                onClick={handleSend}
                disabled={!canSend}
                className={`tc-send-btn w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mb-0.5
                  ${canSend
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 cursor-pointer"
                    : "!bg-gray-100 text-gray-300 cursor-not-allowed shadow-none"
                  }`}
              >
                <Send size={16} className={canSend ? "" : "opacity-40"} />
              </button>
            </div>

            <p className="text-center text-[10px] text-gray-400 mt-2 select-none">
              Press <kbd className="bg-gray-100 border border-gray-200 rounded px-1 py-0.5 font-mono text-[9px]">Enter</kbd> to send &nbsp;·&nbsp;
              <kbd className="bg-gray-100 border border-gray-200 rounded px-1 py-0.5 font-mono text-[9px]">Shift+Enter</kbd> for new line
            </p>
          </div>

        </div>
      </div>
    </>
  );
}

export default TicketChat;
