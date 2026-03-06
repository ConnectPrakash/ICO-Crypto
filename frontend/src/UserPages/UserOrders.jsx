import axios from "axios";
import React, { useEffect, useState } from "react";
import { ShoppingBag, Lock, CheckCircle2, Receipt, CalendarDays, Coins } from "lucide-react";

function UserOrders() {
  const [orders, setOrders]         = useState([]);
  const [summary, setSummary]       = useState(null);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    const user  = JSON.parse(localStorage.getItem("user"));
    const token = user?.token;
    if (!token) return;

    const fetchOrders = async (pageNo) => {
      try {
        setLoading(true);
        const res = await axios.get(
          `http://localhost:5000/api/ico/getIcoPurchases?page=${pageNo}&limit=10`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setOrders(res.data.orders || []);
        setSummary(res.data.summary || null);
        setTotalPages(res.data.pagination?.totalPages || 1);
      } catch (err) {
        console.error("Failed to fetch orders", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders(page);
  }, [page]);

  /* ── Loading spinner ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading your purchases…</p>
      </div>
    );
  }

  const totalTokens = (summary?.lockedTokens || 0) + (summary?.allocatedTokens || 0);
  const totalAmount = (summary?.lockedAmount  || 0) + (summary?.allocatedAmount  || 0);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════════════════════════════════
          HERO BANNER
      ══════════════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-indigo-900 via-indigo-700 to-indigo-600 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 left-1/3 w-56 h-56 rounded-full bg-white/[0.04]" />
        <div className="absolute top-8 right-1/4 w-32 h-32 rounded-full bg-white/[0.06]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-14 md:py-16 flex flex-col md:flex-row md:items-center md:justify-between gap-10">

          {/* Left */}
          <div>
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white mb-5">
              <ShoppingBag size={22} />
            </div>
            <h1 className="font-bold text-3xl md:text-4xl text-white tracking-tight leading-snug">
              My Token Purchases
            </h1>
            <p className="mt-3 text-white/60 text-sm md:text-base max-w-md leading-relaxed">
              Track all your ICO token acquisitions, vesting status, and total portfolio investment in one place.
            </p>
          </div>

          {/* Right – stat chips */}
          <div className="flex gap-3 flex-wrap shrink-0">
            {[
              { val: orders.length,                           lbl: "Orders"    },
              { val: totalTokens.toLocaleString(),            lbl: "Tokens",   highlight: true },
              { val: `${Number(totalAmount).toFixed(2)} USDT`, lbl: "Invested" },
              { val: totalPages,                              lbl: "Pages"     },
            ].map(({ val, lbl, highlight }) => (
              <div
                key={lbl}
                className="bg-white/10 border border-white/20 backdrop-blur-sm rounded-xl px-5 py-3 text-center min-w-[100px]"
              >
                <span className={`block font-bold text-xl leading-none ${highlight ? "text-emerald-300" : "text-white"}`}>
                  {val}
                </span>
                <span className="block text-[11px] text-white/55 uppercase tracking-widest mt-1.5">{lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════
          MAIN CONTENT  (pulls up over hero)
      ══════════════════════════════════════ */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 pb-20 relative z-10">

        {/* ── Summary Cards ── */}
        {summary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <SummaryCard
              title="Locked Tokens"
              tokens={summary.lockedTokens}
              amount={summary.lockedAmount}
              icon={<Lock size={17} />}
              cardCls="bg-gradient-to-br from-amber-500 to-amber-400 border-amber-300"
              badgeCls="bg-white/20 text-white border-white/30"
              badge="LOCKED"
              primary
            />
            <SummaryCard
              title="Allocated Tokens"
              tokens={summary.allocatedTokens}
              amount={summary.allocatedAmount}
              icon={<CheckCircle2 size={17} />}
              cardCls="bg-gradient-to-br from-indigo-700 to-indigo-600 border-indigo-500"
              badgeCls="bg-white/20 text-white border-white/30"
              badge="ALLOCATED"
              primary
            />
          </div>
        )}

        {/* ── Section Header ── */}
        {orders.length > 0 && (
          <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Receipt size={17} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 leading-none">Purchase History</h2>
                <p className="text-xs text-gray-400 mt-1">All your ICO token transactions</p>
              </div>
            </div>
            <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold px-3 py-1.5 rounded-full">
              {orders.length} Order{orders.length !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        {/* ── Empty ── */}
        {!orders.length && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-indigo-200">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-5">
              <ShoppingBag size={28} className="text-indigo-400" />
            </div>
            <p className="text-base font-semibold text-gray-600">No purchases yet</p>
            <p className="text-sm text-gray-400 mt-1">Your ICO token purchases will appear here once made.</p>
          </div>
        )}

        {/* ── Desktop Table ── */}
        {orders.length > 0 && (
          <>
            <div className="hidden md:block bg-white rounded-2xl shadow-xl shadow-indigo-900/10 border border-gray-200 overflow-hidden mb-6">
              {/* Head */}
              <div className="grid grid-cols-[2.2fr_1.2fr_1.2fr_1fr_1.3fr] bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-6">
                {["Token", "Paid Amount", "Tokens", "Status", "Date"].map((h) => (
                  <div key={h} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-indigo-200">{h}</div>
                ))}
              </div>

              {/* Body */}
              <div className="divide-y divide-gray-100">
                {orders.map((order, i) => (
                  <div
                    key={order._id}
                    className="grid grid-cols-[2.2fr_1.2fr_1.2fr_1fr_1.3fr] px-6 hover:bg-indigo-50/40 transition-colors duration-150 animate-fadeUp"
                    style={{ animationDelay: `${i * 45}ms`, animationFillMode: "both" }}
                  >
                    {/* Token */}
                    <div className="py-4 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                        <Coins size={14} className="text-indigo-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm leading-tight">{order.projectId?.name}</p>
                        <span className="text-xs font-mono font-medium text-indigo-500 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                          {order.projectId?.symbol}
                        </span>
                      </div>
                    </div>

                    {/* Paid */}
                    <div className="py-4 flex items-center">
                      <span className="text-sm font-mono font-semibold text-gray-800">
                        {order.paidAmount}&nbsp;<span className="text-gray-400 text-xs font-normal">USDT</span>
                      </span>
                    </div>

                    {/* Tokens */}
                    <div className="py-4 flex items-center text-sm font-mono font-medium text-gray-700">
                      {order.tokenAmount}
                    </div>

                    {/* Status */}
                    <div className="py-4 flex items-center">
                      <StatusBadge status={order.status} />
                    </div>

                    {/* Date */}
                    <div className="py-4 flex items-center gap-1.5 text-sm text-gray-400">
                      <CalendarDays size={13} className="text-gray-300" />
                      {new Date(order.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Mobile Cards ── */}
            <div className="md:hidden space-y-4 mb-6">
              {orders.map((order, i) => (
                <div
                  key={order._id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fadeUp"
                  style={{ animationDelay: `${i * 55}ms`, animationFillMode: "both" }}
                >
                  {/* Top accent strip */}
                  <div className={`h-1 ${order.status === "LOCKED" ? "bg-gradient-to-r from-amber-400 to-amber-300" : "bg-gradient-to-r from-indigo-600 to-indigo-400"}`} />

                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center">
                          <Coins size={16} className="text-indigo-500" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{order.projectId?.name}</p>
                          <span className="text-xs font-mono text-indigo-400 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                            {order.projectId?.symbol}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>

                    {/* Stats chips */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <MetaChip label="Paid" value={`${order.paidAmount} USDT`} />
                      <MetaChip label="Tokens" value={order.tokenAmount} highlight />
                      <MetaChip
                        label="Date"
                        value={new Date(order.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                        full
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Pagination ── */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-5 py-2.5 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-sm font-semibold hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                ← Prev
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer
                      ${p === page
                        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-300"
                        : "bg-white border border-indigo-200 text-indigo-500 hover:bg-indigo-50"
                      }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-5 py-2.5 rounded-xl border border-indigo-200 bg-white text-indigo-600 text-sm font-semibold hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                Next →
              </button>
            </div>
          </>
        )}
      </main>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeUp { animation: fadeUp .38s ease both; }
      `}</style>
    </div>
  );
}

export default UserOrders;

/* ── Summary Card ── */
const SummaryCard = ({ title, tokens, amount, icon, cardCls, badgeCls, badge }) => (
  <div className={`relative overflow-hidden rounded-2xl border p-6 shadow-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl ${cardCls}`}>
    {/* Decorative circle */}
    <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10" />

    <div className="flex items-start justify-between mb-4 relative">
      <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/25 flex items-center justify-center text-white">
        {icon}
      </div>
      <span className={`text-xs font-bold tracking-wider border rounded-full px-3 py-1 ${badgeCls}`}>
        {badge}
      </span>
    </div>

    <p className="text-xs font-medium text-white/60 uppercase tracking-widest mb-1">{title}</p>
    <p className="text-3xl font-extrabold font-mono tracking-tight text-white leading-none">
      {tokens?.toLocaleString()}
    </p>
    <p className="text-xs text-white/50 mt-2">
      <span className="font-semibold text-white/80">{Number(amount).toFixed(2)} USDT</span> invested
    </p>
  </div>
);

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const cls = {
    LOCKED:    "bg-amber-50 text-amber-700 border-amber-200",
    ALLOCATED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  };
  const dot = {
    LOCKED:    "bg-amber-400",
    ALLOCATED: "bg-indigo-500",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${cls[status] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot[status] || "bg-gray-400"}`} />
      {status}
    </span>
  );
};

/* ── Meta Chip ── */
const MetaChip = ({ label, value, full, highlight }) => (
  <div className={`rounded-xl px-3 py-2.5 ${full ? "col-span-2" : ""} ${highlight ? "bg-indigo-50 border border-indigo-100" : "bg-gray-50"}`}>
    <p className={`text-[10px] font-semibold uppercase tracking-wider ${highlight ? "text-indigo-400" : "text-gray-400"}`}>{label}</p>
    <p className={`text-sm font-semibold font-mono mt-0.5 ${highlight ? "text-indigo-700" : "text-gray-800"}`}>{value}</p>
  </div>
);
