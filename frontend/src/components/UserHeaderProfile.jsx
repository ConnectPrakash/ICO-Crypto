// UserHeaderProfile.jsx
import { useState, useEffect, useRef } from "react";
import { LogOut, Settings, ShieldCheck, User, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function UserHeaderProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  /* ── Fetch profile ───────────────────────────────────────── */
  useEffect(() => {
    if (!user?.id) return;
    axios
      .get(`http://localhost:5000/api/auth/singleUser/${user.id}`)
      .then((res) => setProfile(res.data))
      .catch(console.error);
  }, [user?.id]);

  /* ── Close on outside click ──────────────────────────────── */
  useEffect(() => {
    const fn = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  /* ── Avatar ──────────────────────────────────────────────── */
  const avatarSrc = profile?.profileImage
    ? `http://localhost:5000/${profile.profileImage}`
    : null;

  const initials = user?.userName?.[0]?.toUpperCase() ?? "U";

  /* ── Menu items ──────────────────────────────────────────── */
  const menuItems = [
    {
      label: "My Profile",
      icon: <User size={15} />,
      iconBg: "bg-indigo-100 text-indigo-600",
      hoverBg: "hover:bg-indigo-50",
      onClick: () => { navigate("/user/profile"); setOpen(false); },
    },
    {
      label: "Account Settings",
      icon: <Settings size={15} />,
      iconBg: "bg-violet-100 text-violet-600",
      hoverBg: "hover:bg-violet-50",
      onClick: () => { navigate("/user/setting"); setOpen(false); },
    },
    {
      label: "Security & KYC",
      icon: <ShieldCheck size={15} />,
      iconBg: "bg-sky-100 text-sky-600",
      hoverBg: "hover:bg-sky-50",
      onClick: () => { navigate("/user/kyc"); setOpen(false); },
    },
  ];

  return (
    <div ref={dropdownRef} className="relative">

      {/* ── Trigger button ───────────────────────────────────── */}
      <button
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-all duration-150 hover:bg-slate-100 cursor-pointer"
      >
        {/* Avatar */}
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-indigo-500/20">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt="Profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-indigo-600 text-[13px] font-bold text-white">
              {initials}
            </div>
          )}
          {/* Online dot */}
          <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border-[1.5px] border-white bg-emerald-500" />
        </div>

        {/* Name + email — desktop only */}
        <div className="hidden flex-col items-start md:flex">
          <span className="max-w-[120px] truncate text-[13px] font-semibold leading-tight text-gray-900">
            {user?.userName ?? "User"}
          </span>
          <span className="max-w-[120px] truncate text-[11px] text-gray-400">
            {user?.email}
          </span>
        </div>

        {/* Chevron — desktop only */}
        <ChevronDown
          size={14}
          className={[
            "hidden shrink-0 text-gray-400 transition-transform duration-200 md:block",
            open ? "rotate-180" : "rotate-0",
          ].join(" ")}
        />
      </button>

      {/* ── Dropdown ─────────────────────────────────────────── */}
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[200] w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.12),0_2px_8px_rgba(99,102,241,0.06)]">

          {/* Profile header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-violet-50 px-4 py-3.5 border-b border-slate-100">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-indigo-200">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-indigo-600 text-sm font-bold text-white">
                  {initials}
                </div>
              )}
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">
                {user?.userName ?? "User"}
              </p>
              <p className="truncate text-[11.5px] text-slate-400">
                {user?.email ?? "Verified user"}
              </p>
            </div>
          </div>

          {/* Menu items */}
          <div className="space-y-0.5 p-2">
            {menuItems.map((item) => (
              <button
                key={item.label}
                onClick={item.onClick}
                className={[
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 cursor-pointer",
                  item.hoverBg,
                ].join(" ")}
              >
                <div className={["flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-150 group-hover:scale-110", item.iconBg].join(" ")}>
                  {item.icon}
                </div>
                <span className="font-medium text-slate-700">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="mx-3 h-px bg-slate-100" />

          {/* Logout */}
          <div className="p-2">
            <button
              onClick={() => { logout(); setOpen(false); }}
              className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-600 transition-all duration-150 hover:bg-red-50 cursor-pointer"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-100 transition-transform duration-150 group-hover:scale-110">
                <LogOut size={15} />
              </div>
              <span className="font-semibold">Log out</span>
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
