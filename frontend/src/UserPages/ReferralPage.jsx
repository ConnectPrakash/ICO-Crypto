import axios from "axios";
import React, { useEffect, useState } from "react";
import { Copy, Check, Users, TrendingUp, Gift, UserCheck, Link2, Hash, ChevronRight, Clock } from "lucide-react";

function ReferralPage() {
  const [userData, setUserData] = useState({});
  const [copied, setCopied]     = useState("");

  const user   = JSON.parse(localStorage.getItem("user"));
  const userId = user?.user?.id;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/auth/singleUser/${userId}`);
        setUserData(res?.data);
      } catch (err) {
        console.error(err);
      }
    };
    if (userId) fetchUser();
  }, [userId]);

  const referralLink = `http://localhost:5173/signup?ref=${userData?.referralCode || ""}`;

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(""), 2000);
  };

  return (
    <div className="min-h-screen bg-white">

      {/* ══════════════════════════════════════
          SPLIT TOP SECTION
          Left: indigo panel | Right: share cards
      ══════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 min-h-[420px]">

        {/* ── Left Indigo Panel ── */}
        <div className="lg:col-span-2 bg-gradient-to-b from-indigo-900 to-indigo-700 px-8 py-12 flex flex-col justify-between relative overflow-hidden">
          {/* Decorative */}
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-tl-full bg-white/5" />
          <div className="absolute top-1/2 -left-10 w-32 h-32 rounded-full bg-white/[0.04]" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white/70 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 uppercase tracking-widest">
              <Gift size={12} /> Referral Program
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight tracking-tight">
              Invite Friends.<br />
              <span className="text-indigo-300">Earn Together.</span>
            </h1>

            <p className="mt-4 text-white/50 text-sm leading-relaxed max-w-xs">
              Share your unique link or code. Every person who joins through you earns you ICO token rewards automatically.
            </p>

            {/* Progress bar visual */}
            <div className="mt-8">
              <div className="flex justify-between text-xs text-white/40 mb-1.5">
                <span>Referral Progress</span>
                <span>1 / 10</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-[10%] bg-gradient-to-r from-indigo-300 to-emerald-300 rounded-full" />
              </div>
            </div>
          </div>

          {/* Bottom stat row */}
          <div className="relative z-10 mt-10 grid grid-cols-2 gap-3">
            {[
              { val: "100", lbl: "ICO Earned" },
              { val: "1",   lbl: "Direct Downlines" },
            ].map(({ val, lbl }) => (
              <div key={lbl} className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
                <p className="text-xl font-extrabold text-white">{val}</p>
                <p className="text-[11px] text-white/45 mt-0.5 uppercase tracking-wider">{lbl}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: Share Cards ── */}
        <div className="lg:col-span-3 bg-gray-50 border-l border-gray-100 px-6 sm:px-10 py-10 flex flex-col justify-center gap-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Your Referral Details</h2>
            <p className="text-sm text-gray-400 mt-0.5">Copy your link or code to start sharing</p>
          </div>

          {/* Referral Link */}
          <CopyField
            icon={<Link2 size={15} className="text-indigo-500" />}
            label="Referral URL"
            value={referralLink}
            type="url"
            copied={copied}
            onCopy={handleCopy}
          />

          {/* Referral Code */}
          <CopyField
            icon={<Hash size={15} className="text-indigo-500" />}
            label="Referral Code"
            value={userData?.referralCode || "—"}
            type="id"
            copied={copied}
            onCopy={handleCopy}
            mono
          />

          {/* Share tip */}
          <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-100 rounded-2xl px-4 py-3.5">
            <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
              <Gift size={13} className="text-indigo-600" />
            </div>
            <p className="text-xs text-indigo-700 leading-relaxed">
              <span className="font-bold">How it works:</span> When someone signs up using your link, you automatically receive ICO token rewards once their account is verified.
            </p>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          STATS ROW
      ══════════════════════════════════════ */}
      <div className="border-y border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 divide-x divide-gray-100">
          {[
            { icon: <UserCheck size={16} />, label: "Your Sponsor",    value: "None",               sub: "No referrer"         },
            { icon: <Users size={16} />,     label: "Direct Downline", value: "1",                  sub: "Active referrals"    },
            { icon: <TrendingUp size={16} />,label: "Total Earnings",  value: "100 ICO",            sub: "≈ 0.00 USD"          },
            { icon: <Gift size={16} />,      label: "Earned Today",    value: "0 ICO",              sub: "≈ 0.00 USD"          },
          ].map(({ icon, label, value, sub }) => (
            <div key={label} className="px-4 sm:px-8 py-2 first:pl-0 last:pr-0 flex items-center gap-4">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                {icon}
              </div>
              <div>
                <p className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">{label}</p>
                <p className="text-base font-bold text-gray-900 leading-tight">{value}</p>
                <p className="text-[11px] text-gray-400">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════
          TABLES SECTION
      ══════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">

        {/* Downline Table */}
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Users size={15} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 leading-none">Downline Information</h2>
                <p className="text-xs text-gray-400 mt-0.5">People who joined using your referral</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">1 Member</span>
          </div>

          {/* Desktop */}
          <div className="hidden sm:block rounded-2xl border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-4 bg-indigo-600 px-6">
              {["Full Name", "Total Downline", "Total Earned", "Status"].map((h) => (
                <div key={h} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-indigo-200">{h}</div>
              ))}
            </div>
            <div className="divide-y divide-gray-100 bg-white">
              <div className="grid grid-cols-4 px-6 hover:bg-indigo-50/40 transition-colors duration-150">
                <div className="py-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">C</div>
                  <span className="text-sm font-medium text-gray-800">cryptoape user</span>
                </div>
                <div className="py-4 flex items-center text-sm text-gray-600 font-mono">0</div>
                <div className="py-4 flex items-center text-sm font-semibold text-indigo-700 font-mono">100 ICO</div>
                <div className="py-4 flex items-center">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" /> Not Verified
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile */}
          <div className="sm:hidden bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-indigo-600 to-indigo-400" />
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">C</div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">cryptoape user</p>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" /> Not Verified
                  </span>
                </div>
              </div>
              <ChevronRight size={16} className="text-gray-300" />
            </div>
            <div className="grid grid-cols-2 gap-2 px-4 pb-4">
              <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Downline</p>
                <p className="text-sm font-semibold font-mono text-gray-800 mt-0.5">0</p>
              </div>
              <div className="bg-indigo-50 rounded-xl px-3 py-2.5">
                <p className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">Earned</p>
                <p className="text-sm font-semibold font-mono text-indigo-700 mt-0.5">100 ICO</p>
              </div>
            </div>
          </div>
        </div>

        {/* Referral History */}
        <div>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Clock size={15} />
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 leading-none">Referral History</h2>
                <p className="text-xs text-gray-400 mt-0.5">All bonus transactions from referrals</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full">1 Record</span>
          </div>

          {/* Desktop */}
          <div className="hidden sm:block rounded-2xl border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-4 bg-indigo-600 px-6">
              {["Date & Time", "Referral", "Bonus", "Status"].map((h) => (
                <div key={h} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-indigo-200">{h}</div>
              ))}
            </div>
            <div className="divide-y divide-gray-100 bg-white">
              <div className="grid grid-cols-4 px-6 hover:bg-indigo-50/40 transition-colors duration-150">
                <div className="py-4 flex items-center gap-1.5 text-sm text-gray-500">
                  <Clock size={13} className="text-gray-300" /> 22 Sep 2025, 20:52
                </div>
                <div className="py-4 flex items-center text-sm font-medium text-gray-800">cryptoape user</div>
                <div className="py-4 flex items-center text-sm font-bold font-mono text-indigo-700">100 ICO</div>
                <div className="py-4 flex items-center">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Credited
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile */}
          <div className="sm:hidden bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-emerald-500 to-indigo-500" />
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900 text-sm">cryptoape user</p>
                  <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                    <Clock size={11} /> 22 Sep 2025, 20:52
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" /> Credited
                </span>
              </div>
              <div className="bg-indigo-50 rounded-xl px-3 py-2.5">
                <p className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">Bonus Received</p>
                <p className="text-base font-bold font-mono text-indigo-700 mt-0.5">100 ICO</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ReferralPage;

/* ── Copy Field ── */
const CopyField = ({ icon, label, value, type, copied, onCopy, mono }) => (
  <div>
    <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">
      {icon} {label}
    </label>
    <div className="flex items-center gap-0 rounded-xl border border-gray-200 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-indigo-400 focus-within:border-indigo-400 transition-all">
      <input
        value={value}
        readOnly
        className={`flex-1 px-4 py-3 text-sm text-gray-700 bg-transparent outline-none min-w-0 ${mono ? "font-mono tracking-widest" : ""}`}
      />
      <button
        onClick={() => onCopy(value, type)}
        className={`shrink-0 flex items-center gap-2 px-4 py-3 text-sm font-semibold border-l transition-all duration-200 cursor-pointer
          ${copied === type
            ? "bg-emerald-50 text-emerald-600 border-emerald-200"
            : "bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-600 hover:text-white hover:border-indigo-600"
          }`}
      >
        {copied === type ? <Check size={14} /> : <Copy size={14} />}
        <span className="hidden sm:inline">{copied === type ? "Copied!" : "Copy"}</span>
      </button>
    </div>
  </div>
);
