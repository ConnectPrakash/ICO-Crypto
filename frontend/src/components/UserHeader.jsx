// UserHeader.jsx
import { useState, useRef, useEffect } from "react";
import { LayoutDashboard, Bell, X, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserHeaderProfile from "./UserHeaderProfile";
import { useAuth } from "../context/AuthContext";

const C = {
  blue900: "#0d1b3e", blue800: "#1a2f6b", blue700: "#1e40af",
  blue600: "#2563eb", blue500: "#3b82f6", blue400: "#60a5fa",
  blue300: "#93c5fd", blue200: "#bfdbfe", blue100: "#dbeafe",
  blue50:  "#eff6ff", white: "#ffffff",
  gray50: "#f8fafc", gray100: "#f1f5f9", gray200: "#e2e8f0",
  gray400: "#94a3b8", gray500: "#64748b",
};

const INITIAL_NOTIFICATIONS = [
  { id: 1, unread: true,  icon: "🛒", title: "New order received",  desc: "Order #4821 placed by Alex M.",       time: "2 min ago"  },
  { id: 2, unread: true,  icon: "💬", title: "New message",         desc: "Sarah commented on your report.",     time: "18 min ago" },
  { id: 3, unread: false, icon: "✅", title: "Task completed",      desc: "Monthly analytics export is ready.", time: "1 hr ago"   },
  { id: 4, unread: false, icon: "⚠️", title: "System alert",        desc: "Server usage exceeded 85%.",         time: "3 hr ago"   },
];

/* ── Notification Dropdown ── */
function NotificationDropdown({ onClose }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => setNotifications((p) => p.map((n) => ({ ...n, unread: false })));
  const markRead    = (id) => setNotifications((p) => p.map((n) => n.id === id ? { ...n, unread: false } : n));

  return (
    <>
      <style>{`
        @keyframes dropIn {
          from { opacity:0; transform:translateY(-8px) scale(.97); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        .notif-drop { animation: dropIn .22s cubic-bezier(.22,1,.36,1) both; }
        .notif-row:hover { background: #eff6ff !important; }
        .notif-row { transition: background .12s; }
        .mark-all:hover { background: #dbeafe !important; color: #1e40af !important; }
        .mark-all { transition: all .15s; }
        .view-all:hover { background: #dbeafe !important; }
        .view-all { transition: background .15s; }
      `}</style>

      <div
        className="notif-drop"
        style={{
          position: "absolute", right: 0, top: "calc(100% + 10px)", zIndex: 200,
          width: 320, borderRadius: 18, overflow: "hidden",
          background: C.white, border: `1px solid ${C.blue100}`,
          boxShadow: "0 12px 48px rgba(37,99,235,0.15), 0 2px 8px rgba(37,99,235,0.08)",
          fontFamily: "'Outfit', sans-serif",
        }}
      >
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:`1px solid ${C.blue100}`, background: C.white }}>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:14, fontWeight:800, color:C.blue900 }}>Notifications</span>
            {unreadCount > 0 && (
              <span style={{ background:C.blue600, color:C.white, fontSize:10, fontWeight:800, padding:"2px 8px", borderRadius:999, lineHeight:"16px" }}>
                {unreadCount}
              </span>
            )}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:4 }}>
            {unreadCount > 0 && (
              <button
                className="mark-all"
                onClick={markAllRead}
                style={{ fontSize:11, fontWeight:700, color:C.blue600, padding:"4px 10px", borderRadius:8, border:"none", background:C.blue50, cursor:"pointer" }}
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              style={{ width:26, height:26, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:8, border:`1px solid ${C.blue100}`, background:C.white, cursor:"pointer", color:C.gray400 }}
            >
              <X size={13} />
            </button>
          </div>
        </div>

        {/* List */}
        <div style={{ maxHeight: 280, overflowY:"auto" }}>
          {notifications.map((n, i) => (
            <div
              key={n.id}
              className="notif-row"
              onClick={() => markRead(n.id)}
              style={{
                display:"flex", alignItems:"flex-start", gap:12,
                padding:"13px 16px", cursor:"pointer",
                borderBottom: i < notifications.length - 1 ? `1px solid ${C.blue50}` : "none",
                background: n.unread ? "#f0f7ff" : C.white,
              }}
            >
              <div style={{ width:36, height:36, borderRadius:10, background:C.blue50, border:`1px solid ${C.blue100}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, flexShrink:0 }}>
                {n.icon}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <p style={{ fontSize:13, fontWeight: n.unread ? 700 : 500, color:C.blue900, margin:0, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                  {n.title}
                </p>
                <p style={{ fontSize:12, color:C.gray500, margin:"2px 0 0", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                  {n.desc}
                </p>
                <p style={{ fontSize:11, color:C.gray400, margin:"4px 0 0", fontFamily:"'DM Mono',monospace" }}>{n.time}</p>
              </div>
              {n.unread && (
                <span style={{ width:8, height:8, borderRadius:"50%", background:C.blue500, flexShrink:0, marginTop:4, border:`2px solid ${C.white}` }} />
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding:"10px 12px", borderTop:`1px solid ${C.blue100}` }}>
          <button
            className="view-all"
            style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"9px", borderRadius:10, border:"none", background:C.blue50, fontSize:12, fontWeight:700, color:C.blue600, cursor:"pointer" }}
          >
            View all notifications <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </>
  );
}

/* ── Main Header ── */
export default function UserHeader({ toggleSidebar }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isLoggedIn = !!user;

  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled]   = useState(false);
  const notifRef = useRef(null);

  const unreadCount = INITIAL_NOTIFICATIONS.filter((n) => n.unread).length;

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 6);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const fn = (e) => { if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=DM+Mono:wght@400;700&display=swap');
        .hdr-icon-btn { transition: all .15s; }
        .hdr-icon-btn:hover { background: #dbeafe !important; color: #1e40af !important; }
        .hdr-icon-btn.active { background: #dbeafe !important; color: #1e40af !important; }
        .signin-btn:hover { border-color: #60a5fa !important; background: #eff6ff !important; color: #1e40af !important; }
        .signin-btn { transition: all .15s; }
        .signup-btn:hover { background: #1e40af !important; box-shadow: 0 6px 20px rgba(37,99,235,.35) !important; transform: translateY(-1px); }
        .signup-btn { transition: all .18s cubic-bezier(.22,1,.36,1); }
        .logo-wrap:hover { opacity: .8; }
        .logo-wrap { transition: opacity .15s; }
      `}</style>

      <header style={{
        position: "sticky", top: 0, zIndex: 60, width: "100%",
        background: "rgba(255,255,255,0.97)",
        backdropFilter: "blur(16px)",
        borderBottom: `1px solid ${C.blue100}`,
        fontFamily: "'Outfit', sans-serif",
        boxShadow: scrolled
          ? "0 4px 24px rgba(37,99,235,0.1)"
          : "0 1px 4px rgba(37,99,235,0.05)",
        transition: "box-shadow .3s",
      }}>
        <div style={{ maxWidth:1240, margin:"0 auto", height:68, display:"flex", alignItems:"center", gap:12, padding:"0 24px" }}>

          {/* Logo */}
          <div className="logo-wrap" onClick={() => navigate("/")} style={{ flexShrink:0, cursor:"pointer", display:"flex", alignItems:"center", gap:8 }}>
            <img src="/assets/home/logo.png" alt="logo" style={{ height:36, width:"auto" }} />
          </div>

          {/* Desktop: sidebar toggle */}
          <div style={{ marginLeft:8, display:"flex", alignItems:"center", gap:6, flex:1 }}>
            <button
              className="hdr-icon-btn"
              onClick={toggleSidebar}
              title="Toggle sidebar"
              style={{ width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:10, border:`1px solid ${C.blue100}`, background:C.white, cursor:"pointer", color:C.gray500 }}
            >
              <LayoutDashboard size={18} />
            </button>
          </div>

          {/* Right actions */}
          <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>

            {/* Notification bell */}
            <div ref={notifRef} style={{ position:"relative" }}>
              <button
                className={`hdr-icon-btn${notifOpen ? " active" : ""}`}
                onClick={() => setNotifOpen((p) => !p)}
                title="Notifications"
                style={{ width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:10, border:`1px solid ${C.blue100}`, background: notifOpen ? C.blue50 : C.white, cursor:"pointer", color: notifOpen ? C.blue700 : C.gray500, position:"relative" }}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span style={{ position:"absolute", top:8, right:8, width:8, height:8, borderRadius:"50%", background:"#ef4444", border:`2px solid ${C.white}`, animation:"pulse 1.5s ease-in-out infinite" }} />
                )}
              </button>
              {notifOpen && <NotificationDropdown onClose={() => setNotifOpen(false)} />}
            </div>

            {/* Divider */}
            <div style={{ width:1, height:24, background:C.blue100, flexShrink:0 }} />

            {/* Auth buttons */}
            {isLoggedIn ? (
              <UserHeaderProfile user={user} onLogOut={logout} />
            ) : (
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <button
                  className="signin-btn"
                  onClick={() => navigate("/login")}
                  style={{ padding:"7px 18px", borderRadius:9, border:`1.5px solid ${C.blue200}`, background:C.white, fontSize:13, fontWeight:700, color:C.gray500, cursor:"pointer" }}
                >
                  Sign In
                </button>
                <button
                  className="signup-btn"
                  onClick={() => navigate("/signup")}
                  style={{ padding:"7px 18px", borderRadius:9, border:"none", background:`linear-gradient(135deg,${C.blue700} 0%,${C.blue500} 100%)`, fontSize:13, fontWeight:700, color:C.white, cursor:"pointer", boxShadow:`0 4px 14px rgba(37,99,235,.28)` }}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile: sidebar + profile */}
          <div style={{ display:"none" }} className="mobile-actions">
            <button
              className="hdr-icon-btn"
              onClick={toggleSidebar}
              style={{ width:38, height:38, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:10, border:`1px solid ${C.blue100}`, background:C.white, cursor:"pointer", color:C.gray500 }}
            >
              <LayoutDashboard size={18} />
            </button>
            {isLoggedIn ? (
              <UserHeaderProfile user={user} onLogOut={logout} />
            ) : (
              <button
                onClick={() => navigate("/login")}
                style={{ padding:"6px 14px", borderRadius:8, border:"none", background:C.blue50, fontSize:13, fontWeight:700, color:C.blue700, cursor:"pointer" }}
              >
                Login
              </button>
            )}
          </div>

        </div>
      </header>
    </>
  );
}
