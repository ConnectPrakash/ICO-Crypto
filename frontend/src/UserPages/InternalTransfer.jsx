import axios from "axios";
import { ChevronDown, ArrowRight, Send, User, Coins, CheckCircle2, X, Loader2, AlertCircle, ShieldCheck } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";

function InternalTransfer() {
  const [toInput, setToInput]                   = useState("");
  const [assets, setAssets]                     = useState([]);
  const [selectedAssetSymbol, setSelectedAssetSymbol] = useState(null);
  const [open, setOpen]                         = useState(false);
  const [amount, setAmount]                     = useState("");
  const [receiver, setReceiver]                 = useState(null);
  const [checking, setChecking]                 = useState(false);
  const [loading, setLoading]                   = useState(false);
  const [success, setSuccess]                   = useState(false);
  const [lastTransfer, setLastTransfer]         = useState(null);

  const user  = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  /* ── Fetch Balances ── */
  useEffect(() => {
    const fetchUserBalance = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/balance/balances/${user?.user?.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setAssets(data?.data || []);
      } catch (err) {
        console.error("Balance fetch error:", err);
      }
    };
    if (token) fetchUserBalance();
  }, [token, user?.user?.id]);

  const selectedAsset    = useMemo(() => assets.find(a => a.cryptoSymbol === selectedAssetSymbol), [assets, selectedAssetSymbol]);

  console.log("selectedAsset",selectedAsset)
  const availableBalance = selectedAsset?.balance || 0;

  /* ── Receiver lookup ── */
  useEffect(() => {
    if (!toInput) { setReceiver(null); return; }

    const delay = setTimeout(async () => {
      try {
        setChecking(true);
        let data;
        if (toInput.includes("@")) {
          const res = await axios.get(`http://localhost:5000/api/auth/users/check-email?email=${toInput}`, { headers: { Authorization: `Bearer ${token}` } });
          data = res.data;
        } else {
          const res = await axios.get(`http://localhost:5000/api/auth/singleUser/${toInput}`);
          data = res.data;
        }
        if (data?.email === user?.user?.email) {
          setReceiver(null);
        } else {
          setReceiver({ id: data._id, email: data.email, userName: data.userName });
        }
      } catch {
        setReceiver(null);
      } finally {
        setChecking(false);
      }
    }, 600);

    return () => clearTimeout(delay);
  }, [toInput, token, user?.user?.email]);

  /* ── Transfer ── */
  const handleTransfer = async e => {
    e.preventDefault();
    if (!receiver) return alert("Invalid recipient");
    if (!selectedAssetSymbol) return alert("Select asset");
    if (!amount || amount <= 0) return alert("Invalid amount");
    if (amount > availableBalance) return alert("Insufficient balance");

    try {
      setLoading(true);
      await axios.post(
        "http://localhost:5000/api/internal-transfer",
        { toUserInput: receiver.id, cryptoSymbol: selectedAssetSymbol, amount: Number(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAssets(prev => prev.map(a => a.cryptoSymbol === selectedAssetSymbol ? { ...a, balance: a.balance - Number(amount) } : a));
      setLastTransfer({ amount, symbol: selectedAssetSymbol, to: receiver });
      setSuccess(true);
      setAmount(""); setToInput(""); setReceiver(null); setSelectedAssetSymbol(null);
    } catch (error) {
      alert(error.response?.data?.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  /* ── Step states ── */
  const step1Done = !!receiver;
  const step2Done = !!selectedAssetSymbol;
  const step3Done = amount > 0 && Number(amount) <= availableBalance;
  const isReady   = step1Done && step2Done && step3Done;

  const pct = amount > 0 && availableBalance > 0 ? Math.min((amount / availableBalance) * 100, 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════════ TOP BAR ══════════════ */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-300">
              <Send size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">Internal Transfer</h1>
              <p className="text-xs text-gray-400 mt-0.5">Send crypto instantly to any user</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-indigo-600 text-xs font-semibold px-3 py-1.5 rounded-full">
            <ShieldCheck size={12} /> Secured
          </div>
        </div>
      </div>

      {/* ══════════════ MAIN GRID ══════════════ */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ────────────────────────────────────────
              LEFT: FORM (2 cols)
          ──────────────────────────────────────── */}
          <form onSubmit={handleTransfer} className="lg:col-span-2 space-y-4">

            {/* ── Step 1: Recipient ── */}
            <StepCard
              step={1}
              title="Who are you sending to?"
              done={step1Done}
            >
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                Email address or User ID
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <User size={15} />
                </div>
                <input
                  type="text"
                  value={toInput}
                  onChange={e => setToInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all placeholder:text-gray-300"
                  placeholder="user@example.com or user ID"
                />
                {checking && (
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    <Loader2 size={15} className="text-indigo-400 animate-spin" />
                  </div>
                )}
              </div>

              {/* Feedback */}
              {receiver && (
                <div className="mt-3 flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm shrink-0">
                    {receiver.userName?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-emerald-800 truncate">{receiver.userName}</p>
                    <p className="text-xs text-emerald-600 truncate">{receiver.email}</p>
                  </div>
                  <CheckCircle2 size={16} className="text-emerald-500 ml-auto shrink-0" />
                </div>
              )}

              {!checking && toInput && !receiver && (
                <div className="mt-3 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-xs text-red-600 font-medium">
                  <AlertCircle size={13} /> User not found or cannot transfer to yourself
                </div>
              )}
            </StepCard>

            {/* ── Step 2: Asset ── */}
            <StepCard step={2} title="Choose an asset" done={step2Done}>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-2">
                Select Crypto Asset
              </label>

              <div className="relative">
                <div
                  onClick={() => setOpen(!open)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border bg-white cursor-pointer transition-all
                    ${open ? "border-indigo-400 ring-2 ring-indigo-200" : "border-gray-200 hover:border-indigo-300"}`}
                >
                  {selectedAsset ? (
                    <div className="flex items-center gap-3">
                      <img src={selectedAsset.image} alt="" className="w-7 h-7 rounded-full ring-1 ring-gray-100" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{selectedAsset.cryptoSymbol}</p>
                        <p className="text-xs text-gray-400">Balance: {selectedAsset.balance}</p>
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">Select asset to send</span>
                  )}
                  <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                </div>

                {open && (
                  <div className="absolute w-full bg-white shadow-xl rounded-2xl mt-2 border border-gray-100 z-50 ">
                    <div className="p-2 space-y-0.5 max-h-56 overflow-y-auto">
                      {assets.map(item => (
                        <div
                          key={item.cryptoSymbol}
                          onClick={() => { setSelectedAssetSymbol(item.cryptoSymbol); setOpen(false); }}
                          className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-colors
                            ${item.cryptoSymbol === selectedAssetSymbol ? "bg-indigo-50 border border-indigo-100" : "hover:bg-gray-50"}`}
                        >
                          <div className="flex items-center gap-3">
                            <img src={item.image} alt="" className="w-7 h-7 rounded-full" />
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{item.cryptoSymbol}</p>
                              <p className="text-xs text-gray-400 font-mono">{item.balance}</p>
                            </div>
                          </div>
                          {item.cryptoSymbol === selectedAssetSymbol && (
                            <CheckCircle2 size={15} className="text-indigo-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </StepCard>

            {/* ── Step 3: Amount ── */}
            <StepCard step={3} title="How much to send?" done={step3Done}>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</label>
                {selectedAssetSymbol && (
                  <span className="text-xs text-gray-400 font-mono">
                    Available: <span className="font-semibold text-gray-700">{availableBalance} {selectedAssetSymbol}</span>
                  </span>
                )}
              </div>

              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <Coins size={15} />
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full pl-10 pr-16 py-3 rounded-xl border border-gray-200 bg-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition-all placeholder:text-gray-300"
                  placeholder="0.000000"
                />
                <button
                  type="button"
                  onClick={() => setAmount(availableBalance)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs bg-indigo-100 hover:bg-indigo-200 text-indigo-600 font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  MAX
                </button>
              </div>

              {/* Balance progress bar */}
              {selectedAssetSymbol && (
                <div className="mt-3">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${pct > 90 ? "bg-red-400" : "bg-gradient-to-r from-indigo-500 to-indigo-400"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-[10px] text-gray-400">0</span>
                    <span className="text-[10px] text-gray-400">{availableBalance} {selectedAssetSymbol}</span>
                  </div>
                </div>
              )}

              {amount > availableBalance && availableBalance > 0 && (
                <div className="mt-2 flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-xs text-red-600 font-medium">
                  <AlertCircle size={12} /> Amount exceeds available balance
                </div>
              )}
            </StepCard>

            {/* ── Submit ── */}
            <button
              type="submit"
              disabled={loading || !isReady}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 cursor-pointer
                ${isReady && !loading
                  ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 hover:-translate-y-0.5"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Processing…</>
                : <><Send size={15} /> Confirm Transfer</>
              }
            </button>
          </form>

          {/* ────────────────────────────────────────
              RIGHT: SUMMARY PANEL
          ──────────────────────────────────────── */}
          <div className="space-y-4">

            {/* Transfer summary */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-900 to-indigo-600 px-5 py-4">
                <p className="text-xs font-semibold text-indigo-200 uppercase tracking-widest">Transfer Summary</p>
              </div>

              <div className="p-5 space-y-4">
                {/* From */}
                <SummaryRow
                  label="From"
                  value={user?.user?.email || "—"}
                  sub="Your account"
                  icon={<User size={13} />}
                  iconCls="bg-indigo-50 text-indigo-600"
                />

                {/* Arrow */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-px bg-gray-100" />
                  <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center">
                    <ArrowRight size={13} className="text-white" />
                  </div>
                  <div className="flex-1 h-px bg-gray-100" />
                </div>

                {/* To */}
                <SummaryRow
                  label="To"
                  value={receiver?.userName || "—"}
                  sub={receiver?.email || "Not selected"}
                  icon={<User size={13} />}
                  iconCls={receiver ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-400"}
                />

                <div className="border-t border-gray-100 pt-4 space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Asset</span>
                    <span className="font-semibold text-gray-800 font-mono">{selectedAssetSymbol || "—"}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Amount</span>
                    <span className="font-semibold text-gray-800 font-mono">{amount || "0"} {selectedAssetSymbol || ""}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm border-t border-dashed border-gray-100 pt-2.5">
                    <span className="text-gray-600 font-semibold">Total Deducted</span>
                    <span className="font-bold text-indigo-700 font-mono">{amount || "0"} {selectedAssetSymbol || ""}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Steps checklist */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">Checklist</p>
              <div className="space-y-3">
                {[
                  { label: "Recipient verified",  done: step1Done },
                  { label: "Asset selected",      done: step2Done },
                  { label: "Valid amount entered", done: step3Done },
                ].map(({ label, done }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors
                      ${done ? "bg-indigo-600" : "bg-gray-100 border border-gray-200"}`}>
                      {done && <CheckCircle2 size={12} className="text-white" />}
                    </div>
                    <span className={`text-sm transition-colors ${done ? "text-gray-900 font-medium" : "text-gray-400"}`}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Info note */}
            <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-100 rounded-2xl px-4 py-3.5">
              <ShieldCheck size={15} className="text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-xs text-indigo-700 leading-relaxed">
                Internal transfers are instant and fee-free between platform accounts.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════ SUCCESS MODAL ══════════════ */}
      {success && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-fadeUp">
            {/* Top strip */}
            <div className="h-1.5 bg-gradient-to-r from-indigo-600 to-emerald-400" />

            <div className="p-8 text-center">
              {/* Icon */}
              <div className="w-16 h-16 bg-emerald-50 border-4 border-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
                <CheckCircle2 size={32} className="text-emerald-500" />
              </div>

              <h3 className="text-xl font-extrabold text-gray-900 mb-1">Transfer Complete!</h3>
              <p className="text-sm text-gray-400 mb-6">Your transfer was processed successfully.</p>

              {/* Receipt */}
              <div className="bg-gray-50 rounded-2xl p-4 text-left space-y-2.5 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Sent to</span>
                  <span className="font-semibold text-gray-800">{lastTransfer?.to?.userName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Amount</span>
                  <span className="font-bold font-mono text-indigo-700">{lastTransfer?.amount} {lastTransfer?.symbol}</span>
                </div>
              </div>

              <button
                onClick={() => setSuccess(false)}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors text-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-fadeUp { animation: fadeUp .3s ease both; }
      `}</style>
    </div>
  );
}

export default InternalTransfer;

/* ── Step Card ── */
const StepCard = ({ step, title, done, children }) => (
  <div className={`bg-white rounded-2xl border transition-all duration-200 
    ${done ? "border-indigo-200 shadow-sm shadow-indigo-100" : "border-gray-200"}`}>
    {/* Card header */}
    <div className={`flex items-center gap-3 px-5 py-4 border-b ${done ? "border-indigo-100 bg-indigo-50/50" : "border-gray-100"}`}>
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors
        ${done ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500"}`}>
        {done ? <CheckCircle2 size={14} /> : step}
      </div>
      <h3 className={`text-sm font-bold ${done ? "text-indigo-900" : "text-gray-700"}`}>{title}</h3>
      {done && <span className="ml-auto text-[10px] font-bold text-indigo-500 bg-indigo-100 px-2 py-0.5 rounded-full uppercase tracking-wider">Done</span>}
    </div>
    <div className="px-5 py-4">{children}</div>
  </div>
);

/* ── Summary Row ── */
const SummaryRow = ({ label, value, sub, icon, iconCls }) => (
  <div className="flex items-center gap-3">
    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconCls}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
      <p className="text-sm font-semibold text-gray-900 truncate leading-tight">{value}</p>
      <p className="text-xs text-gray-400 truncate">{sub}</p>
    </div>
  </div>
);
