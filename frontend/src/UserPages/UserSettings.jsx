import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  User, Lock, ShieldCheck, Fingerprint, Fish, Key,
  ChevronRight, Eye, EyeOff, Check, Copy, AlertTriangle,
  CheckCircle2, XCircle, Loader2, Settings
} from "lucide-react";

const SECTIONS = [
  { id: "profile",      label: "Profile",          icon: User,        desc: "Your account info"        },
  { id: "password",     label: "Password",          icon: Lock,        desc: "Change your password"     },
  { id: "2fa",          label: "Two-Factor Auth",   icon: Fingerprint, desc: "Google Authenticator"     },
  { id: "kyc",          label: "KYC Verification",  icon: ShieldCheck, desc: "Identity verification"    },
  { id: "antiphishing", label: "Anti-Phishing",     icon: Fish,        desc: "Email security code"      },
  { id: "recovery",     label: "Recovery Key",      icon: Key,         desc: "Backup access key"        },
];

function UserSettings() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("profile");
  const [userData, setUserData]           = useState(null);
  const [kycData, setKycData]             = useState(null);
  const [loading, setLoading]             = useState(false);
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [copied, setCopied]               = useState(false);

  const [passwordData, setPasswordData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showPw, setShowPw]             = useState({ current: false, new: false, confirm: false });
  const [antiPhishingCode, setAntiPhishingCode] = useState("");
  const [pwError, setPwError]           = useState("");
  const [pwSuccess, setPwSuccess]       = useState(false);

  const user  = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  useEffect(() => { fetchUser(); fetchUserKyc(); }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/auth/singleUser/${user?.user?.id}`);
      setUserData(res.data);
      setAntiPhishingCode(res.data?.antiPhishingCode || "");
    } catch { console.error("Failed to fetch user"); }
  };

  const fetchUserKyc = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/kyc/getMyKyc", { headers: { Authorization: `Bearer ${token}` } });
      setKycData(res?.data);
    } catch { console.error("Failed to fetch KYC"); }
  };

  const handlePasswordChange = async () => {
    setPwError(""); setPwSuccess(false);
    if (passwordData.newPassword !== passwordData.confirmPassword) return setPwError("Passwords do not match");
    if (passwordData.newPassword.length < 6) return setPwError("Password must be at least 6 characters");
    try {
      setLoading(true);
      await axios.post("http://localhost:5000/api/auth/change-password", passwordData, { headers: { Authorization: `Bearer ${token}` } });
      setPwSuccess(true);
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch { setPwError("Failed to update password. Check your current password."); }
    finally { setLoading(false); }
  };

  const saveAntiPhishing = async () => {
    try {
      setLoading(true);
      await axios.post("http://localhost:5000/api/auth/set-anti-phishing", { code: antiPhishingCode }, { headers: { Authorization: `Bearer ${token}` } });
    } catch { alert("Failed to update code"); }
    finally { setLoading(false); }
  };

  const handleCopyKey = () => {
    if (!userData?.recoveryKey) return;
    navigator.clipboard.writeText(userData.recoveryKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const pwStrength = passwordData.newPassword.length === 0 ? null : passwordData.newPassword.length > 10 ? "strong" : passwordData.newPassword.length > 6 ? "medium" : "weak";

  const currentSectionMeta = SECTIONS.find(s => s.id === activeSection);
  const SectionIcon = currentSectionMeta?.icon || Settings;

  const handleNavClick = (id) => { setActiveSection(id); setSidebarOpen(false); };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════ TOP BAR (mobile) ══════════ */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3.5 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Settings size={15} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-sm">Settings</span>
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-2 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl cursor-pointer"
        >
          <SectionIcon size={13} />
          {currentSectionMeta?.label}
          <ChevronRight size={13} className={`transition-transform ${sidebarOpen ? "rotate-90" : ""}`} />
        </button>
      </div>

      {/* Mobile nav drawer */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40" onClick={() => setSidebarOpen(false)}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="absolute top-[57px] left-0 right-0 bg-white border-b border-gray-200 shadow-xl z-50" onClick={e => e.stopPropagation()}>
            <div className="p-3 grid grid-cols-2 gap-2">
              {SECTIONS.map(s => {
                const Icon = s.icon;
                const isActive = activeSection === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleNavClick(s.id)}
                    className={`flex items-center gap-2.5 px-3 py-3 rounded-xl text-sm font-semibold text-left transition-all cursor-pointer
                      ${isActive ? "bg-indigo-600 text-white" : "bg-gray-50 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"}`}
                  >
                    <Icon size={15} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
        <div className="flex gap-6 items-start">

          {/* ══════════ SIDEBAR (desktop) ══════════ */}
          <aside className="hidden lg:flex flex-col w-64 shrink-0 gap-1 sticky top-6">
            {/* User avatar card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-2 text-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-400 flex items-center justify-center mx-auto mb-3 text-white font-extrabold text-xl shadow-lg shadow-indigo-200">
                {
                  userData?.profileImage ? 
                  <img src={`http://localhost:5000/${userData?.profileImage}`} alt="Profile Image"/>
                  : userData?.userName?.[0]?.toUpperCase() || "U"
                }
              </div>
              <p className="font-bold text-gray-900 text-sm truncate">{userData?.userName || "—"}</p>
              <p className="text-xs text-gray-400 truncate mt-0.5">{userData?.email || "—"}</p>
              <div className="mt-3 flex justify-center gap-2">
                <KycPill kycData={kycData} small />
              </div>
            </div>

            {/* Nav items */}
            {SECTIONS.map(s => {
              const Icon     = s.icon;
              const isActive = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 text-left w-full cursor-pointer
                    ${isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors
                    ${isActive ? "bg-white/20" : "bg-gray-100 group-hover:bg-indigo-100"}`}>
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="leading-none truncate">{s.label}</p>
                    <p className={`text-[10px] mt-0.5 truncate ${isActive ? "text-indigo-200" : "text-gray-400"}`}>{s.desc}</p>
                  </div>
                  {isActive && <ChevronRight size={14} className="ml-auto shrink-0" />}
                </button>
              );
            })}
          </aside>

          {/* ══════════ CONTENT PANEL ══════════ */}
          <main className="flex-1 min-w-0">

            {/* Panel header */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-200">
                <SectionIcon size={16} className="text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 leading-none">{currentSectionMeta?.label}</h2>
                <p className="text-xs text-gray-400 mt-0.5">{currentSectionMeta?.desc}</p>
              </div>
            </div>

            {/* ── PROFILE ── */}
            {activeSection === "profile" && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <SectionHead label="Account Information" />
                <div className="p-6 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-600 to-indigo-400 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-indigo-100 shrink-0">
 {
                  userData?.profileImage ? 
                  <img src={`http://localhost:5000/${userData?.profileImage}`} alt="Profile Image"/>
                  : userData?.userName?.[0]?.toUpperCase() || "U"
                }                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{userData?.userName || "—"}</p>
                      <p className="text-sm text-gray-400">{userData?.email || "—"}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <FieldBlock label="Username" value={userData?.userName || ""} icon={<User size={14} />} />
                    <FieldBlock label="Email Address" value={userData?.email || ""} icon={<ShieldCheck size={14} />} />
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                    <InfoPill label="KYC" value={kycData?.status || "Not Submitted"} color={kycData?.status === "approved" ? "emerald" : "amber"} />
                    <InfoPill label="2FA" value={userData?.twoFactorEnabled ? "Enabled" : "Disabled"} color={userData?.twoFactorEnabled ? "emerald" : "red"} />
                  </div>
                </div>
              </div>
            )}

            {/* ── PASSWORD ── */}
            {activeSection === "password" && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <SectionHead label="Update Your Password" />
                <div className="p-6 space-y-4">
                  {pwSuccess && (
                    <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700 font-medium">
                      <CheckCircle2 size={15} /> Password updated successfully
                    </div>
                  )}
                  {pwError && (
                    <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 font-medium">
                      <AlertTriangle size={15} /> {pwError}
                    </div>
                  )}

                  <PwInput
                    label="Current Password"
                    placeholder="Enter current password"
                    value={passwordData.currentPassword}
                    show={showPw.current}
                    onToggle={() => setShowPw(p => ({ ...p, current: !p.current }))}
                    onChange={v => setPasswordData(p => ({ ...p, currentPassword: v }))}
                  />
                  <PwInput
                    label="New Password"
                    placeholder="Enter new password"
                    value={passwordData.newPassword}
                    show={showPw.new}
                    onToggle={() => setShowPw(p => ({ ...p, new: !p.new }))}
                    onChange={v => setPasswordData(p => ({ ...p, newPassword: v }))}
                  />

                  {/* Strength bar */}
                  {passwordData.newPassword.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex gap-1.5">
                        {["weak","medium","strong"].map((level, idx) => (
                          <div key={level} className={`h-1.5 flex-1 rounded-full transition-all duration-300
                            ${pwStrength === "weak"   && idx === 0 ? "bg-red-400"    : ""}
                            ${pwStrength === "medium" && idx <= 1  ? "bg-amber-400"  : ""}
                            ${pwStrength === "strong"              ? "bg-emerald-500": ""}
                            ${!(pwStrength === "weak" && idx === 0) && !(pwStrength === "medium" && idx <= 1) && !(pwStrength === "strong") ? "bg-gray-100" : ""}
                          `}/>
                        ))}
                      </div>
                      <p className={`text-xs font-semibold capitalize
                        ${pwStrength === "weak" ? "text-red-500" : pwStrength === "medium" ? "text-amber-500" : "text-emerald-600"}`}>
                        {pwStrength} password
                      </p>
                    </div>
                  )}

                  <PwInput
                    label="Confirm New Password"
                    placeholder="Re-enter new password"
                    value={passwordData.confirmPassword}
                    show={showPw.confirm}
                    onToggle={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))}
                    onChange={v => setPasswordData(p => ({ ...p, confirmPassword: v }))}
                  />

                  <div className="pt-2">
                    <button
                      onClick={handlePasswordChange}
                      disabled={loading}
                      className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                    >
                      {loading ? <Loader2 size={15} className="animate-spin" /> : <Lock size={14} />}
                      {loading ? "Updating…" : "Update Password"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── 2FA ── */}
            {activeSection === "2fa" && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <SectionHead label="Two-Factor Authentication" />
                <div className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 p-5 rounded-2xl border border-gray-100 bg-gray-50">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0
                        ${userData?.twoFactorEnabled ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
                        <Fingerprint size={22} className={userData?.twoFactorEnabled ? "text-emerald-600" : "text-red-400"} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">Google Authenticator</p>
                        <p className="text-xs text-gray-500 mt-1 max-w-xs">Scan QR code with your authenticator app to generate time-based one-time passwords.</p>
                        <span className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full text-xs font-bold border
                          ${userData?.twoFactorEnabled
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-red-50 text-red-600 border-red-200"}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${userData?.twoFactorEnabled ? "bg-emerald-400" : "bg-red-400"}`} />
                          {userData?.twoFactorEnabled ? "Enabled" : "Disabled"}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate("/user/2fa")}
                      className={`shrink-0 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-colors cursor-pointer
                        ${userData?.twoFactorEnabled ? "bg-red-500 hover:bg-red-600" : "bg-indigo-600 hover:bg-indigo-700"}`}
                    >
                      {userData?.twoFactorEnabled ? "Disable 2FA" : "Enable 2FA"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ── KYC ── */}
            {activeSection === "kyc" && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <SectionHead label="KYC Verification" />
                <div className="p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl border border-gray-100 bg-gray-50">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0
                        ${kycData?.status === "approved" ? "bg-emerald-50 border border-emerald-200" : "bg-amber-50 border border-amber-200"}`}>
                        <ShieldCheck size={22} className={kycData?.status === "approved" ? "text-emerald-600" : "text-amber-500"} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">Identity Verification</p>
                        <p className="text-xs text-gray-500 mt-1">Submit your ID documents to unlock full platform features and higher limits.</p>
                        <KycPill kycData={kycData} />
                      </div>
                    </div>
                    <button
                      onClick={() => navigate("/user/kyc")}
                      className="shrink-0 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition-colors cursor-pointer"
                    >
                      {kycData?.status === "approved" ? "View KYC" : "Complete KYC"}
                    </button>
                  </div>

                  {/* Steps */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {["Submit Documents", "Under Review", "Approved"].map((step, i) => {
                      const done = kycData?.status === "approved" ? true : i === 0 && !!kycData;
                      return (
                        <div key={step} className={`flex items-center gap-3 p-3.5 rounded-xl border ${done ? "border-indigo-100 bg-indigo-50" : "border-gray-100 bg-gray-50"}`}>
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                            ${done ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                            {done ? <Check size={12} /> : i + 1}
                          </div>
                          <span className={`text-xs font-semibold ${done ? "text-indigo-800" : "text-gray-500"}`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ── ANTI-PHISHING ── */}
            {activeSection === "antiphishing" && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <SectionHead label="Anti-Phishing Code" />
                <div className="p-6 space-y-5">
                  <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3.5">
                    <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700 leading-relaxed">
                      This code will appear in all official emails from us. If an email doesn't show your code, it's a phishing attempt — do not click any links.
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Your Secure Phrase</label>
                    <div className="flex items-center gap-0 rounded-xl border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-400 focus-within:border-indigo-400 transition-all">
                      <div className="px-3.5 text-gray-400 shrink-0"><Fish size={15} /></div>
                      <input
                        type="text"
                        value={antiPhishingCode}
                        onChange={e => setAntiPhishingCode(e.target.value)}
                        placeholder="e.g. MySecurePhrase2024"
                        className="flex-1 py-3 pr-3 text-sm bg-white outline-none text-gray-700 placeholder:text-gray-300"
                      />
                      <button
                        onClick={saveAntiPhishing}
                        disabled={loading}
                        className="shrink-0 flex items-center gap-1.5 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold border-l border-indigo-500 transition-colors cursor-pointer"
                      >
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        Save
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── RECOVERY KEY ── */}
            {activeSection === "recovery" && (
              <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
                <SectionHead label="Recovery Key" />
                <div className="p-6 space-y-5">
                  <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3.5">
                    <ShieldCheck size={15} className="text-indigo-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-indigo-700 leading-relaxed">
                      Store this key in a safe place. It can be used to recover your account if you lose access to your 2FA device.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">Your Recovery Key</label>
                    <div className="flex items-center gap-0 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
                      <code className="flex-1 px-4 py-3.5 text-sm font-mono text-gray-700 break-all select-all">
                        {userData?.recoveryKey || "No recovery key generated yet"}
                      </code>
                      {userData?.recoveryKey && (
                        <button
                          onClick={handleCopyKey}
                          className={`shrink-0 flex items-center gap-1.5 px-4 py-3.5 border-l text-sm font-semibold transition-all cursor-pointer
                            ${copied
                              ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                              : "bg-white text-indigo-600 border-gray-200 hover:bg-indigo-50"}`}
                        >
                          {copied ? <Check size={14} /> : <Copy size={14} />}
                          <span className="hidden sm:inline">{copied ? "Copied!" : "Copy"}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-1">
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer">
                      <Key size={14} /> Generate New Key
                    </button>
                    <p className="text-xs text-gray-400 mt-2">Warning: Generating a new key will invalidate the current one.</p>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default UserSettings;

/* ── Section Head ── */
const SectionHead = ({ label }) => (
  <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</p>
  </div>
);

/* ── Field Block ── */
const FieldBlock = ({ label, value, icon }) => (
  <div>
    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-1.5">{label}</label>
    <div className="flex items-center gap-2.5 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3">
      <span className="text-gray-400 shrink-0">{icon}</span>
      <span className="text-sm font-medium text-gray-700 truncate">{value || "—"}</span>
    </div>
  </div>
);

/* ── Password Input ── */
const PwInput = ({ label, placeholder, value, show, onToggle, onChange }) => (
  <div>
    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1.5">{label}</label>
    <div className="flex items-center rounded-xl border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-400 focus-within:border-indigo-400 transition-all bg-white">
      <div className="px-3.5 text-gray-400 shrink-0"><Lock size={14} /></div>
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 py-3 text-sm outline-none text-gray-700 placeholder:text-gray-300 bg-transparent"
      />
      <button type="button" onClick={onToggle} className="px-3.5 text-gray-400 hover:text-gray-600 cursor-pointer shrink-0">
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  </div>
);

/* ── KYC Pill ── */
const KycPill = ({ kycData, small }) => {
  const status = kycData?.status || "Not Submitted";
  const cfg =
    status === "approved"  ? { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400" } :
    status === "pending"   ? { cls: "bg-amber-50 text-amber-700 border-amber-200",       dot: "bg-amber-400"   } :
                             { cls: "bg-gray-50 text-gray-500 border-gray-200",           dot: "bg-gray-300"    };
  return (
    <span className={`inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-full border font-bold capitalize ${small ? "text-[10px]" : "text-xs"} ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      KYC: {status}
    </span>
  );
};

/* ── Info Pill ── */
const InfoPill = ({ label, value, color }) => {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
    amber:   "bg-amber-50 text-amber-700 border-amber-200",
    red:     "bg-red-50 text-red-600 border-red-200",
    indigo:  "bg-indigo-50 text-indigo-700 border-indigo-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${colors[color] || colors.indigo}`}>
      {label}: <span className="font-bold">{value}</span>
    </span>
  );
};
