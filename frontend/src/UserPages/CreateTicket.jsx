import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  TicketIcon, Tag, MessageSquare, Send, ArrowLeft,
  Wallet, ShieldCheck, HelpCircle, Zap, Clock3, CheckCircle2,
  Loader2, ChevronDown
} from "lucide-react";

const CATEGORIES = [
  { value: "general", label: "General",  icon: HelpCircle,   color: "text-indigo-500",  bg: "bg-indigo-50"  },
  { value: "kyc",     label: "KYC",      icon: ShieldCheck,  color: "text-emerald-500", bg: "bg-emerald-50" },
  { value: "wallet",  label: "Wallet",   icon: Wallet,       color: "text-amber-500",   bg: "bg-amber-50"   },
];

const TIPS = [
  { icon: <Zap size={14} />,      text: "Provide your account email for faster lookup"         },
  { icon: <Clock3 size={14} />,   text: "Include timestamps for transaction-related issues"    },
  { icon: <CheckCircle2 size={14} />, text: "One issue per ticket keeps things resolved faster" },
];

function CreateTicket() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [form, setForm] = useState({ subject: "", category: "general", message: "" });
  const [catOpen, setCatOpen] = useState(false);
  const [supportError, setSupportError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;
    try {
      setLoading(true);
      const user  = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;
      await axios.post("http://localhost:5000/api/support/tickets", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSubmitted(true);
    } catch (error) {
      setSupportError(error?.response?.data?.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const selectedCat = CATEGORIES.find(c => c.value === form.category);
  const CatIcon     = selectedCat?.icon || HelpCircle;

  /* ── Success screen ── */
  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl shadow-indigo-900/10 p-10 max-w-md w-full text-center animate-fadeUp">
          <div className="w-20 h-20 bg-emerald-50 border-4 border-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={36} className="text-emerald-500" />
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Ticket Submitted!</h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-8">
            Our support team has received your request and will respond within 24 hours. Check your tickets for updates.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => { setSubmitted(false); setForm({ subject: "", category: "general", message: "" }); setCharCount(0); }}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              New Ticket
            </button>
            <button
              onClick={() => navigate("/user/support")}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              View Tickets
            </button>
          </div>
        </div>
        <style>{`.animate-fadeUp{animation:fadeUp .4s ease both}@keyframes fadeUp{from{opacity:0;transform:translateY(20px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">

      {/* ══════════ TOP NAV BAR ══════════ */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-500 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
              <TicketIcon size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">New Support Ticket</h1>
              <p className="text-xs text-gray-400 mt-0.5">Describe your issue and we'll help you</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════ MAIN CONTENT ══════════ */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* ────────────────────────────────
              FORM  (2 cols)
          ──────────────────────────────── */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            {/* Form header strip */}
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-6 py-4">
              <p className="text-xs font-semibold text-indigo-200 uppercase tracking-widest">Ticket Details</p>
              <p className="text-sm text-white font-bold mt-0.5">Fill in the details below to submit your request</p>
            </div>

            <div className="p-6 space-y-6">

              {/* Subject */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  <Tag size={12} /> Subject <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.subject}
                  placeholder="e.g. Wallet balance not updating after deposit"
                  onChange={e => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder:text-gray-300 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all"
                />
              </div>

              {/* Category — custom dropdown */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  <HelpCircle size={12} /> Category <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCatOpen(!catOpen)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border bg-gray-50 text-sm transition-all cursor-pointer
                      ${catOpen ? "border-indigo-400 ring-2 ring-indigo-200 bg-white" : "border-gray-200 hover:border-indigo-300"}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${selectedCat?.bg}`}>
                        <CatIcon size={14} className={selectedCat?.color} />
                      </div>
                      <span className="font-semibold text-gray-800">{selectedCat?.label}</span>
                    </div>
                    <ChevronDown size={15} className={`text-gray-400 transition-transform duration-200 ${catOpen ? "rotate-180" : ""}`} />
                  </button>

                  {catOpen && (
                    <div className="absolute w-full mt-2 bg-white rounded-2xl border border-gray-100 shadow-xl z-30 overflow-hidden">
                      {CATEGORIES.map(cat => {
                        const Icon = cat.icon;
                        return (
                          <button
                            key={cat.value}
                            type="button"
                            onClick={() => { setForm({ ...form, category: cat.value }); setCatOpen(false); }}
                            className={`w-full flex items-center gap-3 px-4 py-3.5 text-sm text-left transition-colors cursor-pointer
                              ${form.category === cat.value ? "bg-indigo-50" : "hover:bg-gray-50"}`}
                          >
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${cat.bg}`}>
                              <Icon size={15} className={cat.color} />
                            </div>
                            <div>
                              <p className={`font-semibold ${form.category === cat.value ? "text-indigo-700" : "text-gray-800"}`}>{cat.label}</p>
                              <p className="text-xs text-gray-400">
                                {cat.value === "general" && "General platform questions"}
                                {cat.value === "kyc" && "Identity verification issues"}
                                {cat.value === "wallet" && "Deposits, withdrawals, balances"}
                              </p>
                            </div>
                            {form.category === cat.value && <CheckCircle2 size={15} className="text-indigo-500 ml-auto" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Message */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <MessageSquare size={12} /> Message <span className="text-red-400">*</span>
                  </label>
                  <span className={`text-[10px] font-semibold ${charCount > 900 ? "text-red-400" : "text-gray-400"}`}>
                    {charCount} / 1000
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={form.message}
                  maxLength={1000}
                  placeholder="Describe your issue in detail. Include any relevant transaction IDs, dates, or error messages you've seen…"
                  onChange={e => { setForm({ ...form, message: e.target.value }); setCharCount(e.target.value.length); }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder:text-gray-300 outline-none resize-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all leading-relaxed"
                />
                {/* Char progress bar */}
                <div className="mt-2 h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${charCount > 900 ? "bg-red-400" : charCount > 600 ? "bg-amber-400" : "bg-indigo-400"}`}
                    style={{ width: `${(charCount / 1000) * 100}%` }}
                  />
                </div>
              </div>
{
  supportError && <span className="text-red-600 text-xs">*{supportError}</span>
}
              {/* Submit */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-gray-100">
                <p className="text-xs text-gray-400 flex items-center gap-1.5">
                  <Clock3 size={11} /> Average response time: <span className="font-semibold text-gray-600">~2 hours</span>
                </p>
                <button
                  type="submit"
                  disabled={loading || !form.subject.trim() || !form.message.trim()}
                  className={`flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer
                    ${!loading && form.subject.trim() && form.message.trim()
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 hover:-translate-y-0.5"
                      : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                >
                  {loading
                    ? <><Loader2 size={15} className="animate-spin" /> Submitting…</>
                    : <><Send size={14} /> Submit Ticket</>
                  }
                </button>
              </div>
            </div>
          </form>

          {/* ────────────────────────────────
              RIGHT INFO PANEL  (1 col)
          ──────────────────────────────── */}
          <div className="space-y-4">

            {/* Category preview */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/60">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Selected Category</p>
              </div>
              <div className="p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${selectedCat?.bg}`}>
                  <CatIcon size={22} className={selectedCat?.color} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{selectedCat?.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {form.category === "general" && "General platform questions"}
                    {form.category === "kyc" && "Identity verification issues"}
                    {form.category === "wallet" && "Deposits, withdrawals, balances"}
                  </p>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/60">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Tips for faster support</p>
              </div>
              <div className="p-5 space-y-3.5">
                {TIPS.map((tip, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0 mt-0.5">
                      {tip.icon}
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">{tip.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Response SLA card */}
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-500 rounded-2xl p-5 relative overflow-hidden">
              <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10" />
              <div className="relative z-10">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                  <Clock3 size={17} className="text-white" />
                </div>
                <p className="text-xs font-semibold text-indigo-200 uppercase tracking-widest mb-1">Response Time</p>
                <p className="text-2xl font-extrabold text-white">~2 Hours</p>
                <p className="text-xs text-indigo-200 mt-1.5 leading-relaxed">Mon – Fri, 9am to 6pm. Urgent issues are prioritized.</p>
              </div>
            </div>

          </div>
        </div>
      </div>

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

export default CreateTicket;
