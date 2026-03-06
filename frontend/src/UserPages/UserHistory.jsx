import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  History, Coins, ArrowDownCircle, ArrowUpCircle, ArrowLeftRight,
  Clock, CheckCircle2, XCircle, AlertCircle, TrendingUp, Lock,
  ChevronRight, Calendar
} from "lucide-react";

const TABS = [
  { label: "ICO",      value: "ICO",               icon: Coins,            color: "indigo" },
  { label: "Deposit",  value: "deposit",            icon: ArrowDownCircle,  color: "emerald" },
  { label: "Withdraw", value: "withdraw",           icon: ArrowUpCircle,    color: "amber" },
  { label: "Transfer", value: "internal-transfer",  icon: ArrowLeftRight,   color: "violet" },
];

const TAB_COLORS = {
  indigo:  { active: "bg-indigo-600 text-white shadow-indigo-200",  dot: "bg-indigo-400",  icon: "bg-indigo-50 text-indigo-600",  ring: "ring-indigo-400"  },
  emerald: { active: "bg-emerald-500 text-white shadow-emerald-200",dot: "bg-emerald-400", icon: "bg-emerald-50 text-emerald-600",ring: "ring-emerald-400" },
  amber:   { active: "bg-amber-500 text-white shadow-amber-200",    dot: "bg-amber-400",   icon: "bg-amber-50 text-amber-600",    ring: "ring-amber-400"   },
  violet:  { active: "bg-violet-600 text-white shadow-violet-200",  dot: "bg-violet-400",  icon: "bg-violet-50 text-violet-600",  ring: "ring-violet-400"  },
};

function UserHistory() {
  const [history, setHistory]     = useState([]);
  const [summary, setSummary]     = useState(null);
  const [activeTab, setActiveTab] = useState("ICO");
  const [loading, setLoading]     = useState(true);

  const user  = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const currentTab  = TABS.find(t => t.value === activeTab);
  const colorKey    = currentTab?.color || "indigo";
  const colors      = TAB_COLORS[colorKey];
  const TabIcon     = currentTab?.icon || Coins;

  useEffect(() => {
    if (!token) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        setHistory([]);
        if (activeTab === "ICO") {
          const res = await axios.get("http://localhost:5000/api/ico/getIcoPurchases", { headers: { Authorization: `Bearer ${token}` } });
          setSummary(res?.data?.summary || null);
          setHistory(res?.data?.orders || []);
        } else {
          const res = await axios.get(`http://localhost:5000/api/deposits/transactions?type=${activeTab}`, { headers: { Authorization: `Bearer ${token}` } });
          setHistory(res?.data?.transactions || []);
          setSummary(null);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [activeTab, token]);

  /* Loading spinner */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading history…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════════════════════════════════
          PAGE HEADER STRIP
      ══════════════════════════════════════ */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-200">
              <History size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-none">Transaction History</h1>
              <p className="text-xs text-gray-400 mt-0.5">All your platform activity in one place</p>
            </div>
          </div>

          {/* Tab pills */}
          <div className="flex gap-2 flex-wrap">
            {TABS.map((tab) => {
              const Icon    = tab.icon;
              const isActive = activeTab === tab.value;
              const tc       = TAB_COLORS[tab.color];
              return (
                <button
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer
                    ${isActive ? `${tc.active} shadow-lg` : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                >
                  {isActive && <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60" /><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" /></span>}
                  <Icon size={13} />
                  {tab.label}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? "bg-white/20 text-white" : "bg-white text-gray-500"}`}>
                    {activeTab === tab.value ? history.length : ""}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">

        {/* ── ICO Summary Cards ── */}
        {activeTab === "ICO" && summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Allocated Tokens", value: summary.allocatedTokens || 0,              icon: <CheckCircle2 size={15} />, cls: "text-indigo-600 bg-indigo-50" },
              { label: "Allocated Amount", value: `${summary.allocatedAmount || 0} USDT`,    icon: <TrendingUp size={15} />,   cls: "text-indigo-600 bg-indigo-50" },
              { label: "Locked Tokens",    value: summary.lockedTokens || 0,                 icon: <Lock size={15} />,          cls: "text-amber-600 bg-amber-50"   },
              { label: "Locked Amount",    value: `${summary.lockedAmount || 0} USDT`,       icon: <Lock size={15} />,          cls: "text-amber-600 bg-amber-50"   },
            ].map(({ label, value, icon, cls }) => (
              <div key={label} className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>{icon}</div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider truncate">{label}</p>
                  <p className="text-base font-extrabold font-mono text-gray-900 leading-tight truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Section label ── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colors.icon}`}>
              <TabIcon size={15} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 leading-none">{currentTab?.label} Transactions</h2>
              <p className="text-xs text-gray-400 mt-0.5">{history.length} record{history.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
        </div>

        {/* ── Empty ── */}
        {!loading && history.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center mb-4">
              <TabIcon size={24} className="text-gray-300" />
            </div>
            <p className="font-semibold text-gray-500 text-sm">No {currentTab?.label} transactions found</p>
            <p className="text-xs text-gray-400 mt-1">Activity will appear here once you start transacting.</p>
          </div>
        )}

        {/* ── ICO Desktop Table ── */}
        {activeTab === "ICO" && history.length > 0 && (
          <>
            <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="grid grid-cols-[2.2fr_1.2fr_1.2fr_1fr_1.4fr] bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-6">
                {["Project", "Paid", "Tokens", "Status", "Date"].map(h => (
                  <div key={h} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-indigo-200">{h}</div>
                ))}
              </div>
              <div className="divide-y divide-gray-100">
                {history.map((tx, i) => (
                  <div
                    key={tx._id}
                    className="grid grid-cols-[2.2fr_1.2fr_1.2fr_1fr_1.4fr] px-6 hover:bg-indigo-50/40 transition-colors duration-150 animate-fadeUp"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: "both" }}
                  >
                    <div className="py-4 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                        <Coins size={13} className="text-indigo-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{tx?.projectId?.name}</p>
                        <span className="text-xs font-mono text-indigo-400">{tx?.projectId?.symbol}</span>
                      </div>
                    </div>
                    <div className="py-4 flex items-center text-sm font-mono font-medium text-gray-700">
                      {tx?.paidAmount?.toLocaleString()} <span className="text-gray-400 text-xs ml-1">USDT</span>
                    </div>
                    <div className="py-4 flex items-center text-sm font-mono font-medium text-gray-700">
                      {tx?.tokenAmount}
                    </div>
                    <div className="py-4 flex items-center">
                      <StatusBadge status={tx.status} />
                    </div>
                    <div className="py-4 flex items-center gap-1.5 text-sm text-gray-400">
                      <Calendar size={12} className="text-gray-300" />
                      {new Date(tx?.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ICO Mobile Timeline */}
            <div className="md:hidden space-y-3">
              {history.map((tx, i) => (
                <MobileCard
                  key={tx._id}
                  i={i}
                  topStrip="bg-gradient-to-r from-indigo-600 to-indigo-400"
                  header={
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                        <Coins size={14} className="text-indigo-500" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{tx?.projectId?.name}</p>
                        <span className="text-xs font-mono text-indigo-400">{tx?.projectId?.symbol}</span>
                      </div>
                    </div>
                  }
                  badge={<StatusBadge status={tx.status} />}
                  chips={[
                    { label: "Paid",   value: `${tx?.paidAmount} USDT`,  highlight: false },
                    { label: "Tokens", value: tx?.tokenAmount,           highlight: true  },
                  ]}
                  date={new Date(tx?.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                />
              ))}
            </div>
          </>
        )}

        {/* ── Transaction Desktop Table ── */}
        {activeTab !== "ICO" && history.length > 0 && (
          <>
            <div className="hidden md:block bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              {/* Dynamic gradient header per tab */}
              <div className={`grid grid-cols-[1.2fr_2fr_1.2fr_1fr_1.4fr] px-6
                ${activeTab === "deposit"           ? "bg-gradient-to-r from-emerald-700 to-emerald-500"  : ""}
                ${activeTab === "withdraw"          ? "bg-gradient-to-r from-amber-600 to-amber-400"      : ""}
                ${activeTab === "internal-transfer" ? "bg-gradient-to-r from-violet-800 to-violet-500"    : ""}
              `}>
                {["Asset", "Details", "Amount", "Status", "Date"].map(h => (
                  <div key={h} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-white/70">{h}</div>
                ))}
              </div>
              <div className="divide-y divide-gray-100">
                {history.map((tx, i) => {
                  const isTransfer = tx.type === "internal-transfer";
                  const isSent     = tx.amount < 0;
                  return (
                    <div
                      key={tx._id}
                      className="grid grid-cols-[1.2fr_2fr_1.2fr_1fr_1.4fr] px-6 hover:bg-gray-50/80 transition-colors duration-150 animate-fadeUp"
                      style={{ animationDelay: `${i * 40}ms`, animationFillMode: "both" }}
                    >
                      <div className="py-4 flex items-center">
                        <span className={`inline-flex items-center gap-1.5 text-sm font-mono font-bold px-2.5 py-1 rounded-xl border
                          ${activeTab === "deposit"           ? "bg-emerald-50 text-emerald-700 border-emerald-100"  : ""}
                          ${activeTab === "withdraw"          ? "bg-amber-50 text-amber-700 border-amber-100"        : ""}
                          ${activeTab === "internal-transfer" ? "bg-violet-50 text-violet-700 border-violet-100"     : ""}
                        `}>
                          {tx.cryptoSymbol}
                        </span>
                      </div>
                      <div className="py-4 flex items-center">
                        {isTransfer ? (
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{isSent ? "Sent to" : "Received from"}</p>
                            <p className="text-xs text-gray-400">{tx?.toUser?.name || tx?.toUser?.email || "User"}</p>
                          </div>
                        ) : (
                          <span className="text-sm font-medium text-gray-700 capitalize">{tx.type}</span>
                        )}
                      </div>
                      <div className={`py-4 flex items-center text-sm font-mono font-bold ${tx.amount < 0 ? "text-red-500" : "text-emerald-600"}`}>
                        {tx.amount > 0 ? "+" : ""}{tx.amount}
                      </div>
                      <div className="py-4 flex items-center">
                        <StatusBadge status={tx.status} />
                      </div>
                      <div className="py-4 flex items-center gap-1.5 text-sm text-gray-400">
                        <Calendar size={12} className="text-gray-300" />
                        {new Date(tx?.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Transaction Mobile Timeline */}
            <div className="md:hidden space-y-3">
              {history.map((tx, i) => {
                const isTransfer = tx.type === "internal-transfer";
                const isSent     = tx.amount < 0;
                const stripColor =
                  activeTab === "deposit"           ? "bg-gradient-to-r from-emerald-500 to-emerald-400"  :
                  activeTab === "withdraw"          ? "bg-gradient-to-r from-amber-500 to-amber-400"      :
                  "bg-gradient-to-r from-violet-600 to-violet-400";

                return (
                  <MobileCard
                    key={tx._id}
                    i={i}
                    topStrip={stripColor}
                    header={
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border ${colors.icon}`}>
                          {tx.cryptoSymbol?.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm font-mono">{tx.cryptoSymbol}</p>
                          <p className="text-xs text-gray-400 capitalize">
                            {isTransfer ? (isSent ? "Sent to " : "Received from ") + (tx?.toUser?.name || tx?.toUser?.email || "User") : tx.type}
                          </p>
                        </div>
                      </div>
                    }
                    badge={<StatusBadge status={tx.status} />}
                    chips={[
                      {
                        label: "Amount",
                        value: `${tx.amount > 0 ? "+" : ""}${tx.amount}`,
                        highlight: true,
                        amountColor: tx.amount < 0 ? "text-red-600" : "text-emerald-600",
                      },
                    ]}
                    date={new Date(tx?.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeUp { animation: fadeUp .35s ease both; }
      `}</style>
    </div>
  );
}

export default UserHistory;

/* ── Mobile Card ── */
function MobileCard({ i, topStrip, header, badge, chips, date }) {
  return (
    <div
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm animate-fadeUp"
      style={{ animationDelay: `${i * 50}ms`, animationFillMode: "both" }}
    >
      <div className={`h-1 ${topStrip}`} />
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          {header}
          {badge}
        </div>
        <div className={`grid gap-2 mb-3 ${chips.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
          {chips.map(({ label, value, highlight, amountColor }) => (
            <div key={label} className={`rounded-xl px-3 py-2.5 ${highlight ? "bg-indigo-50 border border-indigo-100" : "bg-gray-50"}`}>
              <p className={`text-[10px] font-semibold uppercase tracking-wider ${highlight ? "text-indigo-400" : "text-gray-400"}`}>{label}</p>
              <p className={`text-sm font-bold font-mono mt-0.5 ${amountColor || (highlight ? "text-indigo-700" : "text-gray-800")}`}>{value}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <Calendar size={11} /> {date}
        </div>
      </div>
    </div>
  );
}

/* ── Status Badge ── */
function StatusBadge({ status }) {
  const s = status?.toLowerCase();
  const cfg =
    s === "completed" || s === "allocated" ? { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400" } :
    s === "pending"                         ? { cls: "bg-amber-50 text-amber-700 border-amber-200",       dot: "bg-amber-400"   } :
    s === "locked"                          ? { cls: "bg-indigo-50 text-indigo-700 border-indigo-200",    dot: "bg-indigo-400"  } :
                                              { cls: "bg-red-50 text-red-600 border-red-200",             dot: "bg-red-400"     };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border capitalize ${cfg.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {status}
    </span>
  );
}
