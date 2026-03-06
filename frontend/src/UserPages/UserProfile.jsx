import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Camera, Wallet, ShieldCheck, CalendarDays, CircleUserRound,
  KeyRound, BarChart3, LogOut, TrendingUp, Coins, Gem,
  CheckCircle2, XCircle, Pencil, X, Upload, User,
  ChevronRight, Sparkles, Activity, Copy, Check
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000";

export default function UserProfile() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user"));
  const userId   = user?.user?.id;
  const token    = user?.token;

  const [profile,      setProfile]      = useState({});
  const [stats,        setStats]        = useState({});
  const [walletInfo,   setWalletInfo]   = useState({});
  const [profilePopup, setProfilePopup] = useState(false);
  const [fullName,     setFullName]     = useState("");
  const [email,        setEmail]        = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview,      setPreview]      = useState("");
  const [loading,      setLoading]      = useState(false);
  const [copied,       setCopied]       = useState(false);

  const fileRef = useRef();

  const fetchData = async () => {
    try {
      const profileRes = await axios.get(`${API_URL}/api/auth/singleUser/${userId}`);
      setProfile(profileRes.data);
      setFullName(profileRes.data.fullName);
      setEmail(profileRes.data.email);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => { if (userId) fetchData(); }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async () => {
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("fullName", fullName);
      fd.append("email", email);
      if (selectedFile) fd.append("profileImage", selectedFile);
      const res = await axios.put(`${API_URL}/api/auth/updateProfile`, fd, {
        headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${token}` },
      });
      setProfile(res.data?.user);
      setProfilePopup(false);
    } catch (err) {
      console.error("Update error:", err);
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = () => {
    if (!walletInfo.address) return;
    navigator.clipboard.writeText(walletInfo.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const avatarSrc = profile?.profileImage ? `${API_URL}/${profile.profileImage}` : null;
  const initials  = profile?.fullName?.charAt(0)?.toUpperCase() ?? "U";
  const isKycOk   = ["verified","approved"].includes(profile?.kycStatus?.toLowerCase());
  const isActive  = profile?.status?.toLowerCase() === "active";

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════════════════════════════════
          BANNER HEADER
      ══════════════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-indigo-900 via-indigo-700 to-indigo-600 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-white/[0.04]" />
        <div className="absolute top-8 right-1/4 w-20 h-20 rounded-full bg-white/[0.07]" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-28">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            {/* Identity */}
            <div className="flex items-center gap-5">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl ring-4 ring-white/20 overflow-hidden shadow-2xl">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-white/20 flex items-center justify-center text-white text-3xl font-extrabold">
                      {initials}
                    </div>
                  )}
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 border-2 border-indigo-700 rounded-full" />
              </div>

              {/* Name + email + pills */}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                    {profile?.fullName || "—"}
                  </h1>
                  {profile?.fullName && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-indigo-200 bg-white/10 border border-white/20 px-2.5 py-1 rounded-full">
                      <Sparkles size={10} /> Member
                    </span>
                  )}
                </div>
                <p className="text-white/60 text-sm mt-0.5">{profile?.email || "—"}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <StatusPill value={profile?.kycStatus} />
                  <StatusPill value={profile?.status} />
                </div>
              </div>
            </div>

            {/* Edit button */}
            <button
              onClick={() => setProfilePopup(true)}
              className="self-start sm:self-auto flex items-center gap-2 px-5 py-2.5 bg-white text-indigo-700 font-bold text-sm rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <Pencil size={14} /> Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          FLOATING STAT CARDS  (-mt pulls over banner)
      ══════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <TrendingUp size={18} />, iconCls: "bg-indigo-50 text-indigo-600 border-indigo-100",  valueCls: "text-indigo-700", bar: "bg-indigo-500", label: "Total Invested",    value: `${stats.totalInvested || 0} USDT` },
            { icon: <Coins size={18} />,      iconCls: "bg-violet-50 text-violet-600 border-violet-100",  valueCls: "text-violet-700", bar: "bg-violet-500", label: "Total Tokens",      value: stats.totalTokens || 0 },
            { icon: <Gem size={18} />,        iconCls: "bg-emerald-50 text-emerald-600 border-emerald-100",valueCls: "text-emerald-700",bar: "bg-emerald-500",label: "Claimable Tokens", value: stats.claimableTokens || 0 },
          ].map(({ icon, iconCls, valueCls, bar, label, value }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-200 shadow-xl shadow-indigo-900/10 p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform duration-200">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${iconCls}`}>{icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{label}</p>
                <p className={`text-xl font-extrabold font-mono ${valueCls} leading-tight truncate`}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════
          MAIN CONTENT GRID
      ══════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── LEFT: Wallet + Account info (2 cols) ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Wallet card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHead icon={<Wallet size={14} />} label="Wallet Overview" />
            <div className="p-5 sm:p-6">
              {/* Wallet address highlight */}
              <div className="flex items-center gap-3 bg-indigo-50 border border-indigo-100 rounded-2xl px-4 py-3.5 mb-5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                  <Wallet size={15} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-0.5">Wallet Address</p>
                  <p className="text-xs font-mono font-semibold text-indigo-800 truncate">{walletInfo?.address || "Not connected"}</p>
                </div>
                <button
                  onClick={copyAddress}
                  className={`shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer
                    ${copied ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-white text-indigo-600 border-indigo-200 hover:bg-indigo-100"}`}
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoTile
                  icon={<ShieldCheck size={14} className="text-violet-500" />}
                  label="KYC Status"
                  node={<KycBadge status={profile?.kycStatus} />}
                />
                <InfoTile
                  icon={<CircleUserRound size={14} className="text-emerald-500" />}
                  label="Account Status"
                  node={<AccountBadge status={profile?.status} />}
                />
                <InfoTile
                  icon={<CalendarDays size={14} className="text-sky-500" />}
                  label="Member Since"
                  value={profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
                    : "—"}
                />
                <InfoTile
                  icon={<User size={14} className="text-indigo-500" />}
                  label="Username"
                  value={profile?.userName || "—"}
                />
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHead icon={<Activity size={14} />} label="Account Actions" />
            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <ActionCard
                icon={<KeyRound size={18} />}
                label="Change Password"
                desc="Update your credentials"
                iconCls="bg-indigo-50 text-indigo-600"
                onClick={() => navigate("/user/setting")}
              />
              <ActionCard
                icon={<BarChart3 size={18} />}
                label="ICO Portfolio"
                desc="View your investments"
                iconCls="bg-violet-50 text-violet-600"
                onClick={() => navigate("/user/portfolio")}
              />
              <ActionCard
                icon={<LogOut size={18} />}
                label="Logout"
                desc="Sign out of your account"
                iconCls="bg-red-50 text-red-500"
                danger
                onClick={() => { localStorage.removeItem("user"); navigate("/login"); }}
              />
            </div>
          </div>
        </div>

        {/* ── RIGHT: Profile summary sidebar (1 col) ── */}
        <div className="space-y-5">

          {/* Profile card */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-500 px-5 py-5 text-center relative overflow-hidden">
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-white/10" />
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-xl ring-4 ring-white/30 mx-auto overflow-hidden shadow-xl mb-3">
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-white/20 flex items-center justify-center text-white text-2xl font-extrabold">{initials}</div>
                  )}
                </div>
                <p className="font-extrabold text-white text-base leading-tight">{profile?.fullName || "—"}</p>
                <p className="text-indigo-200 text-xs mt-0.5 truncate">{profile?.email || "—"}</p>
              </div>
            </div>

            {/* Quick stats inside sidebar */}
            <div className="divide-y divide-gray-100">
              {[
                { label: "KYC",     value: isKycOk ? "Verified" : (profile?.kycStatus || "Pending"), ok: isKycOk   },
                { label: "Account", value: isActive ? "Active" : "Inactive",                          ok: isActive  },
              ].map(({ label, value, ok }) => (
                <div key={label} className="flex items-center justify-between px-5 py-3.5">
                  <span className="text-xs font-semibold text-gray-500">{label}</span>
                  <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border
                    ${ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-emerald-400" : "bg-amber-400"}`} />
                    {value}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between px-5 py-3.5">
                <span className="text-xs font-semibold text-gray-500">Joined</span>
                <span className="text-xs font-bold text-gray-700">
                  {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Edit profile quick button */}
          <button
            onClick={() => setProfilePopup(true)}
            className="w-full flex items-center justify-between px-5 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-200 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Pencil size={15} /> Edit Profile
            </div>
            <ChevronRight size={16} />
          </button>

          {/* Security tip */}
          <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-2xl px-4 py-4">
            <ShieldCheck size={15} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 leading-relaxed">
              Keep your account secure by enabling 2FA in <span className="font-bold">Settings</span>.
            </p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          EDIT PROFILE MODAL
      ══════════════════════════════════════ */}
      {profilePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-2xl shadow-indigo-900/20 overflow-hidden animate-fadeUp">

            {/* Modal gradient header */}
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-6 py-5 flex items-center justify-between relative overflow-hidden">
              <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-white/10" />
              <div className="relative z-10">
                <p className="font-extrabold text-white text-base leading-none">Edit Profile</p>
                <p className="text-indigo-200 text-xs mt-1">Update your name, email or photo</p>
              </div>
              <button
                onClick={() => setProfilePopup(false)}
                className="relative z-10 w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Avatar picker */}
            <div className="flex flex-col items-center pt-7 pb-2 px-6">
              <div
                onClick={() => fileRef.current.click()}
                className="group relative w-20 h-20 rounded-2xl ring-2 ring-indigo-100 hover:ring-indigo-400 overflow-hidden cursor-pointer transition-all duration-200 shadow-md"
              >
                {preview ? (
                  <img src={preview} className="w-full h-full object-cover" alt="preview" />
                ) : avatarSrc ? (
                  <img src={avatarSrc} className="w-full h-full object-cover" alt="current" />
                ) : (
                  <div className="w-full h-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-extrabold">{initials}</div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Camera size={18} className="text-white" />
                </div>
              </div>
              <p className="mt-2 text-xs text-gray-400 flex items-center gap-1"><Upload size={10} /> Click to change photo</p>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </div>

            {/* Fields */}
            <div className="px-6 pb-2 space-y-4">
              {[
                { label: "Full Name", type: "text", val: fullName, set: setFullName, placeholder: "Your full name"  },
                { label: "Email",     type: "email",val: email,    set: setEmail,    placeholder: "your@email.com" },
              ].map(({ label, type, val, set, placeholder }) => (
                <div key={label}>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1.5">{label}</label>
                  <input
                    type={type}
                    value={val}
                    onChange={e => set(e.target.value)}
                    placeholder={placeholder}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder:text-gray-300 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all"
                  />
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex gap-3 px-6 py-5 border-t border-gray-100 mt-2">
              <button
                onClick={() => setProfilePopup(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-bold shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                {loading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
                  : "Save Changes"
                }
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        .animate-fadeUp { animation: fadeUp .35s ease both; }
      `}</style>
    </div>
  );
}

/* ── Section Head ── */
const SectionHead = ({ icon, label }) => (
  <div className="flex items-center gap-2.5 px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/60">
    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">{icon}</div>
    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</p>
  </div>
);

/* ── Info Tile ── */
const InfoTile = ({ icon, label, value, node }) => (
  <div className="flex items-start gap-3 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3.5">
    <div className="mt-0.5 shrink-0">{icon}</div>
    <div className="min-w-0">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
      {node ? <div className="mt-1">{node}</div> : <p className="text-sm font-semibold text-gray-800 mt-0.5 truncate">{value}</p>}
    </div>
  </div>
);

/* ── Action Card ── */
const ActionCard = ({ icon, label, desc, iconCls, danger, onClick }) => (
  <button
    onClick={onClick}
    className={`group flex flex-col items-start gap-3 p-4 rounded-2xl border w-full text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5
      ${danger ? "border-red-100 hover:border-red-200 hover:bg-red-50" : "border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/40"}`}
  >
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconCls}`}>{icon}</div>
    <div>
      <p className={`text-sm font-bold leading-tight ${danger ? "text-red-600" : "text-gray-800"}`}>{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
    </div>
    <ChevronRight size={14} className={`ml-auto self-end ${danger ? "text-red-400" : "text-indigo-400"} group-hover:translate-x-1 transition-transform`} />
  </button>
);

/* ── Status Pill (banner) ── */
function StatusPill({ value }) {
  if (!value) return null;
  const ok = ["verified","active","approved"].includes(value?.toLowerCase());
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border
      ${ok ? "bg-emerald-400/20 text-emerald-200 border-emerald-400/30" : "bg-amber-400/20 text-amber-200 border-amber-400/30"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-emerald-400" : "bg-amber-400"}`} />
      {value}
    </span>
  );
}

/* ── KYC / Account badges in tiles ── */
function KycBadge({ status }) {
  const ok = ["verified","approved"].includes(status?.toLowerCase());
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border
      ${ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
      {ok ? <CheckCircle2 size={11} /> : <XCircle size={11} />} {status || "Pending"}
    </span>
  );
}

function AccountBadge({ status }) {
  const ok = status?.toLowerCase() === "active";
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border
      ${ok ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-emerald-400" : "bg-gray-400"}`} />
      {status || "Inactive"}
    </span>
  );
}
