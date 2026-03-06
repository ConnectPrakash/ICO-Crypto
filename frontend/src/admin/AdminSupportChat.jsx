import React, { useEffect, useRef, useState, useCallback } from "react";
import socket from "../socket/socket.js";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AdminLayout from "./AdminLayout/AdminLayout";
import {
  Send, CheckCircle2, ArrowLeft, Hash,
  User, Shield, Clock, Paperclip, MoreVertical, X, ImageIcon
} from "lucide-react";

const BASE_URL = "http://localhost:5000";

function AdminSupportChat() {
  const [message, setMessage]     = useState("");
  const [messages, setMessages]   = useState([]);
  const [resolved, setResolved]   = useState(false);
  const [resolving, setResolving] = useState(false);
  const [ticketInfo, setTicketInfo] = useState(null);
  // ✅ gate sends until server confirms join_ticket
  const [joined, setJoined]       = useState(false);
  const [image, setImage]         = useState(null);

  const { ticketId } = useParams();
  const navigate     = useNavigate();
  const chatEndRef   = useRef(null);
  const inputRef     = useRef(null);
  const fileInputRef = useRef(null);

  /* ── Load messages ── */
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/messages/messages/${ticketId}`);
        setMessages(res.data);
      } catch (err) {
        console.error("Failed to load messages", err);
      }
    };
    if (ticketId) load();
  }, [ticketId]);

  /* ── Join room (extracted for reuse on reconnect) ── */
  const joinRoom = useCallback(() => {
    setJoined(false);
    // ✅ ack callback — only unblock send after server confirms room join
    socket.emit("join_ticket", String(ticketId), (ack) => {
      if (ack?.success) {
        setJoined(true);
        console.log("✅ Admin joined ticket room:", ticketId);
      }
    });
  }, [ticketId]);

  /* ── Socket ── */
  useEffect(() => {
    if (!ticketId) return;

    joinRoom();

    // ✅ specific handler ref so cleanup only removes this listener
    const handleReceive = (msg) => setMessages((prev) => [...prev, msg]);
    socket.on("receive_message", handleReceive);

    // ✅ re-join on reconnect (network blip / server restart)
    socket.on("connect", joinRoom);

    return () => {
      socket.off("receive_message", handleReceive);
      socket.off("connect", joinRoom);
    };
  }, [ticketId, joinRoom]);

  /* ── Auto-scroll ── */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ── Send ── */
  const sendMessage = async () => {
    if ((!message.trim() && !image) || resolved) return;
    if (!joined) return; // ✅ hard block if room not confirmed yet

    let imagePayload = null;
    if (image?.file) {
      const arrayBuffer = await image.file.arrayBuffer();
      imagePayload = {
        buffer: arrayBuffer,
        name: image.file.name,
        type: image.file.type,
      };
    }

    // ✅ role: "Admin" passed so backend stores correct senderRole
    socket.emit("send_message", {
      ticketId: String(ticketId),
      text: message,
      role: "Admin",
      image: imagePayload,
    });

    setMessage("");
    setImage(null);
    inputRef.current?.focus();
  };

  /* ── Resolve ── */
  const handleResolved = async () => {
    setResolving(true);
    try {
      await axios.patch(`${BASE_URL}/api/support/tickets/resolved/${ticketId}`);
      setResolved(true);
    } catch (error) {
      console.error("handleResolved", error);
    } finally {
      setResolving(false);
    }
  };

  /* ── Image select ── */
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage({ file, preview: URL.createObjectURL(file) });
    e.target.value = ""; // allow re-selecting same file
  };

  /* ── Group messages by date ── */
  const groupedMessages = messages.reduce((acc, msg) => {
    const date = msg.createdAt
      ? new Date(msg.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      : "Today";
    if (!acc.length || acc[acc.length - 1].date !== date) {
      acc.push({ date, msgs: [msg] });
    } else {
      acc[acc.length - 1].msgs.push(msg);
    }
    return acc;
  }, []);

  return (
    <AdminLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .sc-root { font-family: 'Plus Jakarta Sans', sans-serif; }
        .sc-root * { box-sizing: border-box; }

        @keyframes sc-up {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sc-fadein { animation: sc-up .28s ease both; }

        .sc-shell {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          height: calc(100vh - 140px);
          min-height: 500px;
          max-height: 820px;
        }

        /* ── HEADER ── */
        .sc-header {
          padding: 16px 20px;
          border-bottom: 1px solid #f0f0f0;
          display: flex; align-items: center; gap: 14px;
          flex-shrink: 0; background: #fff;
        }
        .sc-back-btn {
          width: 34px; height: 34px; border-radius: 9px;
          border: 1px solid #e5e7eb; background: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0; transition: all .15s;
        }
        .sc-back-btn:hover { background: #f5f3ff; border-color: #ddd6fe; }
        .sc-ticket-avatar {
          width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
          background: linear-gradient(135deg, #6d28d9, #a855f7);
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 14px; font-weight: 700;
        }
        .sc-ticket-title { font-size: 14px; font-weight: 700; color: #111827; line-height: 1.2; }
        .sc-ticket-id {
          font-size: 11.5px; color: #9ca3af; margin-top: 2px;
          display: flex; align-items: center; gap: 3px;
        }
        .sc-status-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 20px;
          font-size: 11.5px; font-weight: 600;
        }
        .sc-chip-dot { width: 6px; height: 6px; border-radius: 50%; }
        .sc-resolve-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 18px; border-radius: 9px; border: none; cursor: pointer;
          font-size: 13px; font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all .15s; flex-shrink: 0;
        }
        .sc-resolve-btn:not(:disabled) {
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          color: #fff; box-shadow: 0 4px 14px rgba(124,58,237,0.28);
        }
        .sc-resolve-btn:not(:disabled):hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(124,58,237,0.38);
        }
        .sc-resolve-btn.done {
          background: #f0fdf4 !important; color: #16a34a !important;
          border: 1px solid #bbf7d0; box-shadow: none; cursor: default;
        }
        .sc-resolve-btn:disabled:not(.done) {
          background: #f3f4f6; color: #9ca3af; cursor: not-allowed; box-shadow: none;
        }

        /* ── MESSAGES ── */
        .sc-messages {
          flex: 1; overflow-y: auto;
          padding: 20px;
          display: flex; flex-direction: column; gap: 2px;
          background: #fafafa; scroll-behavior: smooth;
        }
        .sc-messages::-webkit-scrollbar { width: 4px; }
        .sc-messages::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 4px; }

        .sc-date-label {
          text-align: center; margin: 14px 0 10px;
          font-size: 11px; font-weight: 700; color: #9ca3af;
          letter-spacing: .06em;
          display: flex; align-items: center; gap: 10px;
        }
        .sc-date-label::before, .sc-date-label::after {
          content: ''; flex: 1; height: 1px; background: #e5e7eb;
        }

        .sc-bubble-row { display: flex; align-items: flex-end; gap: 8px; margin-bottom: 4px; }
        .sc-bubble-row.admin { flex-direction: row-reverse; }

        .sc-msg-avatar {
          width: 28px; height: 28px; border-radius: 7px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700;
        }

        .sc-bubble {
          max-width: 68%; padding: 10px 14px; border-radius: 12px;
          font-size: 13.5px; line-height: 1.55; word-break: break-word;
        }
        .sc-bubble.admin {
          background: linear-gradient(135deg, #7c3aed, #9333ea);
          color: #fff; border-bottom-right-radius: 3px;
        }
        .sc-bubble.user {
          background: #fff; color: #111827;
          border: 1px solid #e5e7eb; border-bottom-left-radius: 3px;
        }
        .sc-bubble-sender { font-size: 10.5px; font-weight: 700; margin-bottom: 4px; letter-spacing: .02em; }
        .sc-bubble.admin .sc-bubble-sender { color: rgba(255,255,255,0.7); }
        .sc-bubble.user  .sc-bubble-sender { color: #9ca3af; }
        .sc-bubble-time { font-size: 10px; margin-top: 5px; text-align: right; }
        .sc-bubble.admin .sc-bubble-time { color: rgba(255,255,255,0.55); }
        .sc-bubble.user  .sc-bubble-time { color: #9ca3af; }

        /* image inside bubble */
        .sc-bubble-img {
          max-width: 200px; max-height: 160px; border-radius: 8px;
          object-fit: cover; display: block; margin-bottom: 6px;
        }

        .sc-empty {
          flex: 1; display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 8px; color: #9ca3af;
        }
        .sc-empty-icon {
          width: 52px; height: 52px; border-radius: 14px; background: #f3f4f6;
          display: flex; align-items: center; justify-content: center; margin-bottom: 4px;
        }

        /* ── INPUT BAR ── */
        .sc-input-bar {
          padding: 12px 16px;
          border-top: 1px solid #f0f0f0;
          display: flex; flex-direction: column; gap: 8px;
          flex-shrink: 0; background: #fff;
        }
        .sc-input-row { display: flex; align-items: center; gap: 10px; }
        .sc-input-wrap {
          flex: 1; display: flex; align-items: center;
          border: 1px solid #e5e7eb; border-radius: 10px;
          background: #f9fafb; overflow: hidden;
          transition: border-color .15s, box-shadow .15s;
        }
        .sc-input-wrap:focus-within {
          border-color: #7c3aed;
          box-shadow: 0 0 0 3px rgba(124,58,237,0.08);
          background: #fff;
        }
        .sc-input-wrap.disabled { opacity: 0.6; pointer-events: none; }
        .sc-input {
          flex: 1; padding: 10px 14px; border: none; background: transparent;
          font-size: 13.5px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; outline: none;
        }
        .sc-input::placeholder { color: #9ca3af; }
        .sc-attach-btn {
          padding: 0 12px; height: 42px; background: none; border: none;
          cursor: pointer; color: #9ca3af; display: flex; align-items: center;
          transition: color .15s;
        }
        .sc-attach-btn:hover { color: #7c3aed; }
        .sc-send-btn {
          width: 42px; height: 42px; border-radius: 10px; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          transition: all .15s;
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          box-shadow: 0 3px 10px rgba(124,58,237,0.3);
        }
        .sc-send-btn:hover { transform: scale(1.06); box-shadow: 0 4px 14px rgba(124,58,237,0.4); }
        .sc-send-btn:disabled { background: #f3f4f6; box-shadow: none; cursor: not-allowed; transform: none; }

        .sc-resolved-bar {
          text-align: center; padding: 10px;
          font-size: 12.5px; color: #16a34a; font-weight: 600;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }

        /* connecting banner */
        .sc-connecting-bar {
          text-align: center; padding: 7px;
          font-size: 11.5px; color: #ca8a04; font-weight: 600;
          background: #fefce8; border-top: 1px solid #fde68a;
          display: flex; align-items: center; justify-content: center; gap: 6px;
        }

        @keyframes sc-spin { to { transform: rotate(360deg); } }
        .sc-spin { animation: sc-spin .7s linear infinite; }

        @media (max-width: 600px) {
          .sc-shell { height: calc(100vh - 110px); border-radius: 12px; }
          .sc-bubble { max-width: 85%; }
          .sc-header { padding: 12px 14px; gap: 10px; }
          .sc-resolve-btn { padding: 7px 13px; font-size: 12px; }
          .sc-messages { padding: 14px; }
        }
      `}</style>

      <div className="sc-root sc-fadein">
        <div className="sc-shell">

          {/* ── HEADER ── */}
          <div className="sc-header">
            <button className="sc-back-btn" onClick={() => navigate("/admin/support")}>
              <ArrowLeft size={15} color="#6b7280" />
            </button>

            <div className="sc-ticket-avatar">
              <Shield size={17} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sc-ticket-title">Support Ticket</div>
              <div className="sc-ticket-id">
                <Hash size={10} />
                {ticketId?.slice(-8)?.toUpperCase() || ticketId}
              </div>
            </div>

            {/* Status chip */}
            <span
              className="sc-status-chip"
              style={resolved
                ? { background: "#f0fdf4", color: "#16a34a", border: "1px solid #bbf7d0" }
                : { background: "#fefce8", color: "#ca8a04", border: "1px solid #fde68a" }
              }
            >
              <span
                className="sc-chip-dot"
                style={{ background: resolved ? "#22c55e" : "#eab308", boxShadow: resolved ? "0 0 5px #22c55e" : "none" }}
              />
              {resolved ? "Resolved" : "In Discussion"}
            </span>

            {/* Resolve button */}
            {!resolved ? (
              <button className="sc-resolve-btn" onClick={handleResolved} disabled={resolving}>
                {resolving
                  ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block" }} className="sc-spin" /> Resolving…</>
                  : <><CheckCircle2 size={14} /> Mark Resolved</>
                }
              </button>
            ) : (
              <button className="sc-resolve-btn done" disabled>
                <CheckCircle2 size={14} /> Resolved
              </button>
            )}
          </div>

          {/* ── MESSAGES ── */}
          <div className="sc-messages">
            {messages.length === 0 ? (
              <div className="sc-empty">
                <div className="sc-empty-icon">
                  <Shield size={24} color="#9ca3af" />
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#374151" }}>No messages yet</div>
                <div style={{ fontSize: 13 }}>Start the conversation below.</div>
              </div>
            ) : (
              groupedMessages.map((group, gi) => (
                <div key={gi}>
                  <div className="sc-date-label">{group.date}</div>
                  {group.msgs.map((msg, i) => {
                    const isAdmin = msg.senderRole === "Admin";
                    const timeStr = msg.createdAt
                      ? new Date(msg.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
                      : "";

                    // ✅ fix relative image path — point to Express server not React dev server
                    const imgSrc = msg.image?.startsWith("/")
                      ? `${BASE_URL}${msg.image}`
                      : msg.image;

                    return (
                      <div key={msg._id ?? i} className={`sc-bubble-row${isAdmin ? " admin" : ""}`}>
                        <div
                          className="sc-msg-avatar"
                          style={{
                            background: isAdmin ? "linear-gradient(135deg, #6d28d9, #a855f7)" : "#f3f4f6",
                            color: isAdmin ? "#fff" : "#6b7280",
                          }}
                        >
                          {isAdmin ? <Shield size={13} /> : <User size={13} />}
                        </div>

                        <div className={`sc-bubble ${isAdmin ? "admin" : "user"}`}>
                          <div className="sc-bubble-sender">
                            {isAdmin ? "Admin" : msg.senderRole || "User"}
                          </div>
                          {/* ✅ render image if present */}
                          {imgSrc && (
                            <img src={imgSrc} alt="attachment" className="sc-bubble-img" />
                          )}
                          {msg.text && <div>{msg.text}</div>}
                          {timeStr && <div className="sc-bubble-time">{timeStr}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* ── CONNECTING BANNER (shown until joined) ── */}
          {!joined && !resolved && (
            <div className="sc-connecting-bar">
              <span style={{ width: 12, height: 12, border: "2px solid #ca8a04", borderTopColor: "transparent", borderRadius: "50%", display: "inline-block" }} className="sc-spin" />
              Connecting to ticket room…
            </div>
          )}

          {/* ── INPUT BAR ── */}
          {resolved ? (
            <div className="sc-resolved-bar">
              <CheckCircle2 size={15} />
              This ticket has been resolved. No further replies can be sent.
            </div>
          ) : (
            <div className="sc-input-bar">

              {/* Image preview */}
              {image && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ position: "relative", width: "fit-content" }}>
                    <img
                      src={image.preview}
                      alt="preview"
                      style={{ width: 52, height: 52, borderRadius: 8, objectFit: "cover", border: "1px solid #e5e7eb" }}
                    />
                    <button
                      onClick={() => setImage(null)}
                      style={{
                        position: "absolute", top: -6, right: -6,
                        width: 18, height: 18, borderRadius: "50%",
                        background: "#ef4444", border: "none",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", padding: 0,
                      }}
                    >
                      <X size={10} color="#fff" />
                    </button>
                  </div>
                  <span style={{ fontSize: 12, color: "#9ca3af", display: "flex", alignItems: "center", gap: 4 }}>
                    <ImageIcon size={11} />
                    <span style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {image.file?.name}
                    </span>
                  </span>
                </div>
              )}

              <div className="sc-input-row">
                <div className={`sc-input-wrap${(!joined || resolved) ? " disabled" : ""}`}>
                  {/* ✅ attach button now wired to file input */}
                  <button
                    className="sc-attach-btn"
                    type="button"
                    title="Attach image"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip size={15} />
                  </button>
                  <input
                    ref={inputRef}
                    className="sc-input"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                    // ✅ placeholder reflects actual connection state
                    placeholder={joined ? "Type a message…" : "Connecting to room…"}
                    disabled={!joined || resolved}
                  />
                </div>

                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  style={{ display: "none" }}
                />

                <button
                  className="sc-send-btn"
                  onClick={sendMessage}
                  // ✅ disabled if not joined, nothing to send, or resolved
                  disabled={(!message.trim() && !image) || resolved || !joined}
                >
                  <Send size={16} color="#fff" />
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminSupportChat;
