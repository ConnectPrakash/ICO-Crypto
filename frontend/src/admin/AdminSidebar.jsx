import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users, ShieldCheck, BarChart3,
  Settings, LogOut, Coins, GitGraphIcon, Wallet,
  Contact, LucideBanknote, ChevronRight,
  ArrowDownCircle, ArrowUpCircle, ShoppingCart, Repeat, X,
} from "lucide-react";

const MAIN_NAV = [
  { to: "/admin/dashboard",       icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/users",           icon: Users,           label: "Users" },
  { to: "/admin/kyc",             icon: ShieldCheck,     label: "KYC Verification" },
  { to: "/admin/asset",           icon: BarChart3,       label: "Assets" },
  { to: "/admin/token",           icon: Coins,           label: "Create Token" },
  { to: "/admin/token-analystic", icon: GitGraphIcon,    label: "Token Analytics" },
];

const ICO_NAV = [
  { to: "/admin/token-history/deposit",           icon: ArrowDownCircle, label: "Deposit" },
  { to: "/admin/token-history/withdraw",          icon: ArrowUpCircle,   label: "Withdraw" },
  { to: "/admin/token-history/purchased",         icon: ShoppingCart,    label: "Purchased" },
  { to: "/admin/token-history/internal-transfer", icon: Repeat,          label: "Internal Transfer" },
];

const SETTINGS_NAV = [
  { to: "/admin/bank",     icon: LucideBanknote, label: "Bank Settings" },
  { to: "/admin/support",  icon: Contact,        label: "Support" },
  { to: "/admin/settings", icon: Settings,       label: "Settings" },
];

export default function AdminSidebar({ open, onClose }) {
  const [icoOpen, setIcoOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // On desktop: always visible. On mobile: controlled by `open` prop.
  const isVisible = !isMobile || open;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        .sb-root { font-family: 'Plus Jakarta Sans', sans-serif; }
        .sb-root * { box-sizing: border-box; }

        .sb-scroll { scrollbar-width: none; }
        .sb-scroll::-webkit-scrollbar { display: none; }

        /* Nav item */
        .sb-ni {
          display: flex !important;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border-radius: 7px;
          font-size: 13.5px;
          font-weight: 500;
          color: #9ca3af;
          cursor: pointer;
          transition: color .15s, background .15s, border-color .15s;
          text-decoration: none !important;
          border: 1px solid transparent;
          margin-bottom: 2px;
          width: 100%;
        }
        .sb-ni:hover {
          color: #f1f0f5;
          background: rgba(255,255,255,0.05);
        }
        .sb-ni.sb-active {
          color: #ede9fe;
          font-weight: 600;
          background: rgba(139,92,246,0.15);
          border-color: rgba(139,92,246,0.3);
        }
        .sb-ni.sb-active .sb-ic {
          background: #7c3aed;
          color: #fff;
        }
        .sb-ni:hover .sb-ic {
          background: rgba(255,255,255,0.08);
          color: #e5e7eb;
        }

        /* Icon chip */
        .sb-ic {
          width: 28px; height: 28px;
          border-radius: 6px;
          flex-shrink: 0;
          background: rgba(255,255,255,0.04);
          color: #6b7280;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background .15s, color .15s;
        }

        /* Dropdown button reset */
        .sb-dd-btn {
          background: none !important;
          border: 1px solid transparent !important;
          text-align: left;
          outline: none;
        }
        .sb-dd-btn:focus { outline: none; }

        /* Chevron */
        .sb-cv {
          transition: transform .2s ease;
          color: #4b5563;
          margin-left: auto;
          flex-shrink: 0;
        }
        .sb-cv.open { transform: rotate(90deg); }

        /* Dropdown body */
        .sb-dd-body {
          overflow: hidden;
          max-height: 0;
          opacity: 0;
          transition: max-height .28s ease, opacity .2s ease;
        }
        .sb-dd-body.open {
          max-height: 300px;
          opacity: 1;
        }

        /* Rail */
        .sb-rail {
          position: relative;
          padding-left: 14px;
          margin-top: 2px;
        }
        .sb-rail::before {
          content: '';
          position: absolute;
          left: 13px; top: 6px; bottom: 6px;
          width: 1px;
          background: rgba(255,255,255,0.08);
        }
        .sb-rail .sb-ni {
          font-size: 13px;
          padding: 7px 10px;
        }

        /* Section label */
        .sb-sl {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: #374151;
          padding: 0 10px;
          margin: 20px 0 5px;
        }

        /* Logo mark */
        .sb-lm {
          width: 34px; height: 34px;
          border-radius: 8px;
          flex-shrink: 0;
          background: linear-gradient(140deg, #5b21b6 0%, #7c3aed 60%, #a855f7 100%);
          box-shadow: 0 0 0 1px rgba(139,92,246,0.4), 0 4px 14px rgba(109,40,217,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Footer card */
        .sb-fc {
          display: flex !important;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 9px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07) !important;
          text-decoration: none !important;
          cursor: pointer;
          transition: background .15s, border-color .15s;
        }
        .sb-fc:hover {
          background: rgba(239,68,68,0.07) !important;
          border-color: rgba(239,68,68,0.22) !important;
        }
        .sb-fc:hover .sb-fc-name { color: #fca5a5; }
        .sb-fc:hover .sb-fc-action {
          color: #f87171;
          background: rgba(239,68,68,0.1);
        }
        .sb-fc-avatar {
          width: 34px; height: 34px;
          border-radius: 8px;
          flex-shrink: 0;
          background: linear-gradient(135deg, #6d28d9, #a855f7);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #fff;
        }
        .sb-fc-name {
          font-size: 13px;
          font-weight: 600;
          color: #e5e7eb;
          transition: color .15s;
          line-height: 1.3;
        }
        .sb-fc-role {
          font-size: 11px;
          color: #4b5563;
          margin-top: 1px;
        }
        .sb-fc-action {
          margin-left: auto;
          width: 28px; height: 28px;
          border-radius: 7px;
          flex-shrink: 0;
          background: rgba(255,255,255,0.04);
          color: #4b5563;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background .15s, color .15s;
        }

        /* Backdrop */
        .sb-backdrop {
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.55);
          backdrop-filter: blur(3px);
          z-index: 40;
        }

        /* Slide-in animation */
        @keyframes sb-fadein {
          from { opacity: 0; transform: translateY(4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .sb-stag > * { animation: sb-fadein .22s ease both; }
        .sb-stag > *:nth-child(1) { animation-delay: .04s; }
        .sb-stag > *:nth-child(2) { animation-delay: .08s; }
        .sb-stag > *:nth-child(3) { animation-delay: .12s; }
        .sb-stag > *:nth-child(4) { animation-delay: .16s; }
        .sb-stag > *:nth-child(5) { animation-delay: .20s; }
        .sb-stag > *:nth-child(6) { animation-delay: .24s; }
      `}</style>

      {/* Mobile backdrop */}
      {isMobile && open && (
        <div className="sb-backdrop" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className="sb-root"
        style={{
          position: isMobile ? "fixed" : "relative",
          top: 0,
          left: 0,
          bottom: 0,
          height: isMobile ? "100vh" : "100%",
          width: 252,
          display: "flex",
          flexDirection: "column",
          background: "#0f1117",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          zIndex: isMobile ? 50 : "auto",
          transform: isVisible ? "translateX(0)" : "translateX(-100%)",
          transition: "transform .25s cubic-bezier(.4,0,.2,1)",
          flexShrink: 0,
        }}
      >
        {/* ── HEADER ── */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "18px 14px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}>
          <div className="sb-lm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f0f5", lineHeight: 1.2 }}>CryptieCraft</div>
            <div style={{ fontSize: 11, color: "#4b5563", marginTop: 2 }}>Admin Console</div>
          </div>
          {isMobile && (
            <button
              onClick={onClose}
              style={{
                marginLeft: "auto",
                background: "none",
                border: "none",
                color: "#4b5563",
                cursor: "pointer",
                padding: 4,
                borderRadius: 6,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "color .15s",
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* ── SCROLLABLE NAV ── */}
        <div className="sb-scroll" style={{ flex: 1, overflowY: "auto", padding: "4px 10px 12px" }}>

          <div className="sb-sl">Overview</div>
          <div className="sb-stag">
            {MAIN_NAV.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `sb-ni${isActive ? " sb-active" : ""}`}
              >
                <span className="sb-ic"><Icon size={15} /></span>
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          <div className="sb-sl">Token History</div>

          <button
            className={`sb-ni sb-dd-btn${icoOpen ? " sb-active" : ""}`}
            onClick={() => setIcoOpen(v => !v)}
          >
            <span className="sb-ic"><Wallet size={15} /></span>
            <span>ICO Token History</span>
            <ChevronRight size={13} className={`sb-cv${icoOpen ? " open" : ""}`} />
          </button>

          <div className={`sb-dd-body${icoOpen ? " open" : ""}`}>
            <div className="sb-rail">
              {ICO_NAV.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `sb-ni${isActive ? " sb-active" : ""}`}
                >
                  <span className="sb-ic"><Icon size={14} /></span>
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </div>

          <div className="sb-sl">Configuration</div>
          <div className="sb-stag">
            {SETTINGS_NAV.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `sb-ni${isActive ? " sb-active" : ""}`}
              >
                <span className="sb-ic"><Icon size={15} /></span>
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

        </div>

        {/* ── FOOTER ── */}
        <div style={{ padding: "10px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <NavLink to="/admin/login" className="sb-fc">
            <div className="sb-fc-avatar">A</div>
            <div>
              <div className="sb-fc-name">Administrator</div>
              <div className="sb-fc-role">Super Admin</div>
            </div>
            <div className="sb-fc-action"><LogOut size={14} /></div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
