import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  HeadphonesIcon, TicketIcon, CircleDot, Clock3, CheckCheck,
  Plus, Eye, Calendar, ChevronRight, MessageSquare, Inbox
} from "lucide-react";

function UserSupport() {
  const [supportData, setSupportData] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState("all");

  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user"));
  const token    = user?.token;

  useEffect(() => {
    const fetchUserSupport = async () => {
      try {
        setLoading(true);
        const data = await axios.get("http://localhost:5000/api/support/tickets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSupportData(data?.data?.tickets || []);
      } catch (err) {
        console.error("fetchUserSupport", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserSupport();
  }, []);

  const openCount    = supportData.filter(t => t.status === "open").length;
  const pendingCount = supportData.filter(t => t.status === "pending").length;
  const closedCount  = supportData.filter(t => t.status === "closed").length;

  const filtered = filter === "all" ? supportData : supportData.filter(t => t.status === filter);

  const FILTERS = [
    { label: "All",        value: "all",     count: supportData.length },
    { label: "Open",       value: "open",    count: openCount          },
    { label: "In Progress",value: "pending", count: pendingCount       },
    { label: "Resolved",   value: "closed",  count: closedCount        },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading tickets…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════════════════════════════════
          BANNER — full-bleed indigo gradient
          with floating stat cards overlapping
      ══════════════════════════════════════ */}
      <div className="relative bg-gradient-to-br from-indigo-900 via-indigo-700 to-indigo-600 overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/[0.04]" />
        <div className="absolute top-6 right-1/3 w-24 h-24 rounded-full bg-white/[0.06]" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-24 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          {/* Left text */}
          <div>
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white mb-4">
              <HeadphonesIcon size={22} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug">
              Support Center
            </h1>
            <p className="mt-2 text-white/60 text-sm max-w-sm leading-relaxed">
              Submit and track your support tickets. Our team typically responds within 24 hours.
            </p>
          </div>

          {/* New ticket button */}
          <button
            onClick={() => navigate("/user/support/ticket")}
            className="self-start sm:self-auto flex items-center gap-2 px-5 py-3 bg-white text-indigo-700 font-bold text-sm rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            <Plus size={16} /> New Ticket
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════
          FLOATING STAT CARDS  (-mt pulls over banner)
      ══════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-12 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FloatCard
            icon={<CircleDot size={18} />}
            label="Open Tickets"
            value={openCount}
            iconCls="bg-amber-50 text-amber-500 border border-amber-100"
            valueCls="text-amber-600"
            bar="bg-amber-400"
            barPct={supportData.length ? (openCount / supportData.length) * 100 : 0}
          />
          <FloatCard
            icon={<Clock3 size={18} />}
            label="In Progress"
            value={pendingCount}
            iconCls="bg-indigo-50 text-indigo-500 border border-indigo-100"
            valueCls="text-indigo-600"
            bar="bg-indigo-500"
            barPct={supportData.length ? (pendingCount / supportData.length) * 100 : 0}
          />
          <FloatCard
            icon={<CheckCheck size={18} />}
            label="Resolved"
            value={closedCount}
            iconCls="bg-emerald-50 text-emerald-500 border border-emerald-100"
            valueCls="text-emerald-600"
            bar="bg-emerald-500"
            barPct={supportData.length ? (closedCount / supportData.length) * 100 : 0}
          />
        </div>
      </div>

      {/* ══════════════════════════════════════
          TICKET LIST
      ══════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5">

        {/* Filter tabs + count */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex gap-2 flex-wrap">
            {FILTERS.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer
                  ${filter === f.value
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                    : "bg-white border border-gray-200 text-gray-500 hover:border-indigo-300 hover:text-indigo-600"
                  }`}
              >
                {f.label}
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full
                  ${filter === f.value ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>
                  {f.count}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 font-medium">
            Showing <span className="font-bold text-gray-700">{filtered.length}</span> ticket{filtered.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-indigo-200">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4">
              <Inbox size={26} className="text-indigo-300" />
            </div>
            <p className="font-bold text-gray-600">No tickets found</p>
            <p className="text-sm text-gray-400 mt-1">Submit a new ticket to get help from our team.</p>
            <button
              onClick={() => navigate("/user/support/ticket")}
              className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Plus size={14} /> Create Ticket
            </button>
          </div>
        )}

        {/* ── Desktop Table ── */}
        {filtered.length > 0 && (
          <>
            <div className="hidden md:block bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="grid grid-cols-[1.4fr_2.2fr_2.4fr_1fr_1.3fr_auto] bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-6">
                {["Ticket ID", "Subject", "Message", "Status", "Date", ""].map((h, i) => (
                  <div key={i} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-indigo-200">{h}</div>
                ))}
              </div>

             <div className="divide-y divide-gray-100">
                  {filtered.map((ticket, i) => (
                    <div
                      key={ticket._id}
                      className={`grid grid-cols-[1fr_1.6fr_2fr_0.9fr_1.1fr_80px] px-6 items-center hover:bg-indigo-50/40 transition-colors duration-150 animate-fadeUp`}
                      style={{ animationDelay: `${i * 45}ms`, animationFillMode: "both" }}
                    >
                      {/* Ticket ID */}
                      <div className="py-4 min-w-0">
                        <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-1 rounded-lg inline-block max-w-full truncate">
                          #{ticket._id?.slice(-6).toUpperCase()}
                        </span>
                      </div>
            
                      {/* Subject */}
                      <div className="py-4 min-w-0 pr-3">
                        <p className="text-sm font-semibold text-gray-900 truncate">{ticket.subject}</p>
                      </div>
            
                      {/* Message preview */}
                      <div className="py-4 min-w-0 pr-3">
                        <p className="text-sm text-gray-500 truncate">{ticket.message}</p>
                      </div>
            
                      {/* Status */}
                      <div className="py-4 min-w-0">
                        <StatusBadge status={ticket.status} />
                      </div>
            
                      {/* Date */}
                      <div className="py-4 min-w-0 flex items-center gap-1.5 text-xs text-gray-400">
                        <Calendar size={11} className="text-gray-300 shrink-0" />
                        <span className="truncate">
                          {new Date(ticket.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit", month: "short", year: "numeric",
                          })}
                        </span>
                      </div>
            
                      {/* Action */}
                      <div className="py-4 flex justify-end">
                        <button
                          onClick={() => navigate(`/user/support/${ticket._id}`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-600 hover:text-white text-xs font-semibold rounded-xl border border-indigo-100 hover:border-indigo-600 transition-all duration-150 cursor-pointer whitespace-nowrap"
                        >
                          <Eye size={12} /> View
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
            </div>

            {/* ── Mobile Cards ── */}
            <div className="md:hidden space-y-3">
              {filtered.map((ticket, i) => (
                <div
                  key={ticket._id}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm animate-fadeUp"
                  style={{ animationDelay: `${i * 50}ms`, animationFillMode: "both" }}
                >
                  {/* Status-colored top strip */}
                  <div className={`h-1 ${
                    ticket.status === "open"    ? "bg-gradient-to-r from-amber-400 to-amber-300"    :
                    ticket.status === "pending" ? "bg-gradient-to-r from-indigo-600 to-indigo-400"  :
                    "bg-gradient-to-r from-emerald-500 to-emerald-400"
                  }`} />

                  <div className="p-4">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                          <TicketIcon size={15} className="text-indigo-500" />
                        </div>
                        <div className="min-w-0 w-[100px] md:w-full">
                          <p className="text-sm font-bold text-gray-900 truncate">{ticket.subject}</p>
                          <span className="text-[10px] font-mono font-bold text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                            #{ticket._id?.slice(-6).toUpperCase()}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={ticket.status} />
                    </div>

                    {/* Message */}
                    <div className="flex items-start gap-2 bg-gray-50 rounded-xl px-3 py-2.5 mb-3">
                      <MessageSquare size={12} className="text-gray-300 shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-500 line-clamp-2">{ticket.message}</p>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Calendar size={11} />
                        {new Date(ticket.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                      </div>
                      <button
                        onClick={() => navigate(`/user/support/${ticket._id}`)}
                        className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                      >
                        View <ChevronRight size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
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

export default UserSupport;

/* ── Floating Stat Card ── */
const FloatCard = ({ icon, label, value, iconCls, valueCls, bar, barPct }) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-xl shadow-indigo-900/10 p-5 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconCls}`}>
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-2xl font-extrabold font-mono ${valueCls} leading-tight`}>{value}</p>
      <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${bar}`} style={{ width: `${barPct}%` }} />
      </div>
    </div>
  </div>
);

/* ── Status Badge ── */
const StatusBadge = ({ status }) => {
  const cfg = {
    open:    { cls: "bg-amber-50 text-amber-700 border-amber-200",    dot: "bg-amber-400",   label: "Open"        },
    pending: { cls: "bg-indigo-50 text-indigo-700 border-indigo-200", dot: "bg-indigo-500",  label: "In Progress" },
    closed:  { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400", label: "Resolved" },
  };
  const c = cfg[status] || { cls: "bg-gray-50 text-gray-600 border-gray-200", dot: "bg-gray-400", label: status };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${c.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
      {c.label}
    </span>
  );
};
