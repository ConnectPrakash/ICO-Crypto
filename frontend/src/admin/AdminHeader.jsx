import React, { useState, useEffect, useRef } from "react";
import { Menu, Bell, Search, ChevronDown, Settings, LogOut, User, Shield } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const ROUTE_LABELS = {
  "/admin/dashboard":                      "Dashboard",
  "/admin/users":                          "Users",
  "/admin/kyc":                            "KYC Verification",
  "/admin/asset":                          "Assets",
  "/admin/token":                          "Create Token",
  "/admin/token-analystic":                "Token Analytics",
  "/admin/token-history/deposit":          "Deposit History",
  "/admin/token-history/withdraw":         "Withdraw History",
  "/admin/token-history/purchased":        "Purchased History",
  "/admin/token-history/internal-transfer":"Internal Transfer",
  "/admin/bank":                           "Bank Settings",
  "/admin/support":                        "Support",
  "/admin/settings":                       "Settings",
};

function AdminHeader({ onSidebarToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const pageTitle = ROUTE_LABELS[location.pathname] || "Dashboard";

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen]     = useState(false);
  const [searchVal, setSearchVal]       = useState("");
  const [notifications]                 = useState(3); // mock unread count
  const dropdownRef = useRef(null);
  const searchRef   = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .ah-root { font-family: 'Plus Jakarta Sans', sans-serif; }
        .ah-root * { box-sizing: border-box; }

        /* Header shell */
        .ah-header {
          width: 100%;
          background: #fff;
          border-bottom: 1px solid #f0f0f0;
          padding: 0 24px;
          height: 62px;
          display: flex; align-items: center;
          gap: 14px;
          position: sticky; top: 0; z-index: 30;
        }

        /* Mobile menu btn */
        .ah-menu-btn {
          width: 36px; height: 36px; border-radius: 9px;
          border: 1px solid #e5e7eb; background: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0;
          transition: background .15s, border-color .15s;
        }
        .ah-menu-btn:hover { background: #f5f3ff; border-color: #ddd6fe; }

        /* Breadcrumb */
        .ah-breadcrumb {
          display: flex; align-items: center; gap: 6px;
          flex: 1; min-width: 0;
        }
        .ah-page-title {
          font-size: 15px; font-weight: 700; color: #111827;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .ah-page-tag {
          padding: 2px 8px; border-radius: 5px;
          background: #f5f3ff; color: #7c3aed;
          font-size: 10.5px; font-weight: 700;
          letter-spacing: .04em; text-transform: uppercase;
          white-space: nowrap;
        }

        /* Spacer */
        .ah-spacer { flex: 1; }

        /* Search */
        .ah-search-btn {
          width: 36px; height: 36px; border-radius: 9px;
          border: 1px solid #e5e7eb; background: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; transition: all .15s; flex-shrink: 0;
        }
        .ah-search-btn:hover { background: #f9fafb; border-color: #d1d5db; }
        .ah-search-expand {
          position: absolute; top: 62px; right: 0; left: 0;
          background: #fff; border-bottom: 1px solid #f0f0f0;
          padding: 10px 24px;
          display: flex; align-items: center; gap: 10px;
          z-index: 29;
          animation: ah-slide-down .18s ease both;
        }
        @keyframes ah-slide-down {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ah-search-input {
          flex: 1; height: 38px; padding: 0 14px;
          border: 1px solid #e5e7eb; border-radius: 9px;
          font-size: 13.5px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .ah-search-input:focus {
          border-color: #7c3aed;
          box-shadow: 0 0 0 3px rgba(124,58,237,0.08);
        }
        .ah-search-input::placeholder { color: #9ca3af; }
        .ah-search-close {
          padding: 6px 12px; border-radius: 7px; border: none;
          background: #f3f4f6; color: #6b7280;
          font-size: 12.5px; font-weight: 600; cursor: pointer;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        /* Notification btn */
        .ah-notif-btn {
          position: relative; width: 36px; height: 36px; border-radius: 9px;
          border: 1px solid #e5e7eb; background: #fff;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; flex-shrink: 0;
          transition: all .15s;
        }
        .ah-notif-btn:hover { background: #f9fafb; border-color: #d1d5db; }
        .ah-notif-badge {
          position: absolute; top: -3px; right: -3px;
          width: 16px; height: 16px; border-radius: 50%;
          background: #ef4444; border: 2px solid #fff;
          font-size: 8px; font-weight: 700; color: #fff;
          display: flex; align-items: center; justify-content: center;
        }

        /* Divider */
        .ah-vdivider {
          width: 1px; height: 28px; background: #e5e7eb; flex-shrink: 0;
        }

        /* Profile trigger */
        .ah-profile-btn {
          display: flex; align-items: center; gap: 9px;
          padding: 5px 10px 5px 5px; border-radius: 10px;
          border: 1px solid #e5e7eb; background: #fff;
          cursor: pointer; transition: all .15s; flex-shrink: 0;
        }
        .ah-profile-btn:hover { background: #faf5ff; border-color: #ddd6fe; }
        .ah-avatar {
          width: 30px; height: 30px; border-radius: 8px;
          background: linear-gradient(135deg, #6d28d9, #a855f7);
          color: #fff; font-size: 12px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .ah-profile-name {
          font-size: 13px; font-weight: 700; color: #111827; line-height: 1.2;
        }
        .ah-profile-role {
          font-size: 10.5px; color: #9ca3af;
        }
        .ah-chevron { color: #9ca3af; transition: transform .2s; flex-shrink: 0; }
        .ah-chevron.open { transform: rotate(180deg); }

        /* Dropdown */
        .ah-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0;
          width: 200px; background: #fff;
          border: 1px solid #f0f0f0; border-radius: 12px;
          box-shadow: 0 8px 30px rgba(0,0,0,0.1);
          overflow: hidden; z-index: 100;
          animation: ah-dropdown-in .18s ease both;
        }
        @keyframes ah-dropdown-in {
          from { opacity: 0; transform: translateY(-6px) scale(.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .ah-dd-header {
          padding: 14px 16px 12px;
          border-bottom: 1px solid #f5f5f5;
        }
        .ah-dd-name { font-size: 13px; font-weight: 700; color: #111827; }
        .ah-dd-email { font-size: 11.5px; color: #9ca3af; margin-top: 2px; }
        .ah-dd-item {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 16px; font-size: 13px; font-weight: 500;
          color: #374151; cursor: pointer; transition: background .12s;
          border: none; background: none; width: 100%; text-align: left;
          font-family: 'Plus Jakarta Sans', sans-serif;
          text-decoration: none;
        }
        .ah-dd-item:hover { background: #f9fafb; color: #111827; }
        .ah-dd-item.danger { color: #dc2626; }
        .ah-dd-item.danger:hover { background: #fef2f2; }
        .ah-dd-divider { height: 1px; background: #f5f5f5; margin: 3px 0; }

        /* Hide on desktop */
        @media (min-width: 768px) { .ah-mobile-only { display: none !important; } }
        /* Hide on mobile */
        @media (max-width: 767px) { .ah-desktop-only { display: none !important; } }
      `}</style>

      <div className="ah-root" style={{ position: "relative" }}>
        <header className="ah-header">

          {/* Mobile menu toggle */}
          <button className="ah-menu-btn ah-mobile-only" onClick={onSidebarToggle}>
            <Menu size={18} color="#6b7280" />
          </button>

          {/* Page title */}
          <div className="ah-breadcrumb">
            <span className="ah-page-title">{pageTitle}</span>
            <span className="ah-page-tag ah-desktop-only">Admin</span>
          </div>

          <div className="ah-spacer" />

          {/* Search button */}
          <button className="ah-search-btn" onClick={() => setSearchOpen(v => !v)}>
            <Search size={16} color="#6b7280" />
          </button>

          {/* Notifications */}
          <div className="ah-notif-btn">
            <Bell size={16} color="#6b7280" />
            {notifications > 0 && (
              <span className="ah-notif-badge">{notifications}</span>
            )}
          </div>

          <div className="ah-vdivider ah-desktop-only" />

          {/* Profile dropdown */}
          <div ref={dropdownRef} style={{ position: "relative" }}>
            <button
              className="ah-profile-btn"
              onClick={() => setDropdownOpen(v => !v)}
            >
              <div className="ah-avatar">A</div>
              <div className="ah-desktop-only">
                <div className="ah-profile-name">Administrator</div>
                <div className="ah-profile-role">Super Admin</div>
              </div>
              <ChevronDown size={14} className={`ah-chevron ah-desktop-only${dropdownOpen ? " open" : ""}`} />
            </button>

            {dropdownOpen && (
              <div className="ah-dropdown">
                <div className="ah-dd-header">
                  <div className="ah-dd-name">Administrator</div>
                  <div className="ah-dd-email">admin@cryptiecraft.io</div>
                </div>

                <div style={{ padding: "4px 0" }}>
                  <button className="ah-dd-item" onClick={() => { navigate("/admin/settings"); setDropdownOpen(false); }}>
                    <User size={14} color="#9ca3af" /> My Profile
                  </button>
                  <button className="ah-dd-item" onClick={() => { navigate("/admin/settings"); setDropdownOpen(false); }}>
                    <Settings size={14} color="#9ca3af" /> Settings
                  </button>
                  <button className="ah-dd-item" onClick={() => { navigate("/admin/kyc"); setDropdownOpen(false); }}>
                    <Shield size={14} color="#9ca3af" /> KYC Panel
                  </button>
                </div>

                <div className="ah-dd-divider" />
                <div style={{ padding: "4px 0 6px" }}>
                  <button className="ah-dd-item danger" onClick={handleLogout}>
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Expandable search bar */}
        {searchOpen && (
          <div ref={searchRef} className="ah-search-expand">
            <Search size={15} color="#9ca3af" />
            <input
              className="ah-search-input"
              autoFocus
              placeholder="Search users, tickets, tokens..."
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
            />
            <button className="ah-search-close" onClick={() => { setSearchOpen(false); setSearchVal(""); }}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </>
  );
}

export default AdminHeader;
