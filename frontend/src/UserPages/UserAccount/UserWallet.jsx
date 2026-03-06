import React, { useEffect, useState, useMemo, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, Plus, Minus, Activity } from "lucide-react";

function UserWallet() {
  const [assets, setAssets]                   = useState([]);
  const [wallets, setWallets]                 = useState([]);
  const [withdraws, setWithdraws]             = useState([]);
  const [prices, setPrices]                   = useState({});
  const [totalBalance, setTotalBalance]       = useState(0);
  const [totalDepositValue, setTotalDepositValue]   = useState(0);
  const [totalWithdrawValue, setTotalWithdrawValue] = useState(0);
  const [loading, setLoading]                 = useState(true);

  const socketRef = useRef(null);
  const navigate  = useNavigate();

  const user  = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  /* ── Fetch ── */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [assetRes, walletRes, withdrawRes] = await Promise.all([
          axios.get("http://localhost:5000/api/admin/assets", { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`http://localhost:5000/api/balance/balances/${user?.user?.id}`),
          axios.get("http://localhost:5000/api/withdraw", { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setAssets(assetRes?.data || []);
        setWallets(walletRes?.data?.data || []);
        setWithdraws(withdrawRes?.data?.data || []);
        console.log("userWallets",assetRes?.data);

      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchData();
  }, [token, user?.user?.id]);

  const enabledAssets = useMemo(() => assets.filter((a) => a.enabled), [assets]);

  /* ── Live Prices ── */
  useEffect(() => {
    const symbols = enabledAssets.map((a) => a.symbol?.toUpperCase());
    if (!symbols.length) return;
    if (socketRef.current) socketRef.current.close();
    const streams = symbols.map((s) => `${s.toLowerCase()}usdt@ticker`).join("/");
    const socket  = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
    socketRef.current = socket;
    socket.onmessage = (event) => {
      const { data } = JSON.parse(event.data);
      if (!data) return;
      const symbol = data.s.replace("USDT", "");
      setPrices((prev) => ({ ...prev, [symbol]: parseFloat(data.c) }));
    };
    return () => socket.close();
  }, [enabledAssets]);

  const getUserBalance = (symbol) =>
    wallets.find((w) => w.cryptoSymbol?.toUpperCase() === symbol?.toUpperCase())?.balance || 0;

  useEffect(() => {
    let p = 0;
    enabledAssets.forEach((a) => { const s = a.symbol?.toUpperCase(); p += getUserBalance(s) * (prices[s] || 0); });
    setTotalBalance(p);
  }, [prices, wallets, enabledAssets]);

  useEffect(() => {
    let t = 0;
    withdraws.forEach((tx) => {
      if (tx.status !== "completed") return;
      const s = tx.cryptoSymbol?.toUpperCase();
      t += Math.abs(tx.amount || 0) * (prices[s] || 0);
    });
    setTotalWithdrawValue(t);
  }, [withdraws, prices]);

  useEffect(() => {
    let t = 0;
    wallets.forEach((w) => { const s = w.cryptoSymbol?.toUpperCase(); t += (w.balance || 0) * (prices[s] || 0); });
    setTotalDepositValue(t + totalWithdrawValue);
  }, [wallets, prices, totalWithdrawValue]);

  const handleDeposit  = (asset) => navigate("/user/deposit",  { state: { asset } });
  const handleWithdraw = (asset) => navigate("/user/withdraw", { state: { asset } });

  /* ── Loading spinner ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading Wallet…</p>
      </div>
    );
  }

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
              <Wallet size={22} />
            </div>
            <h1 className="font-bold text-3xl md:text-4xl text-white tracking-tight leading-snug">
              My Wallet
            </h1>
            <p className="mt-3 text-white/60 text-sm md:text-base max-w-md leading-relaxed">
              Manage your crypto assets with live prices, portfolio tracking, and instant deposit or withdrawal.
            </p>
          </div>

          {/* Right – stat chips */}
          <div className="flex gap-3 flex-wrap shrink-0">
            {[
              { val: `$${totalBalance.toFixed(2)}`,       lbl: "Portfolio",  highlight: true },
              { val: `$${totalDepositValue.toFixed(2)}`,  lbl: "Deposited"  },
              { val: `$${totalWithdrawValue.toFixed(2)}`, lbl: "Withdrawn"  },
              { val: enabledAssets.length,                lbl: "Assets"     },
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard
            icon={<TrendingUp size={18} />}
            label="Portfolio Value"
            value={`$${totalBalance.toFixed(2)}`}
            primary
          />
          <StatCard
            icon={<ArrowDownCircle size={18} />}
            label="Total Deposited"
            value={`$${totalDepositValue.toFixed(2)}`}
          />
          <StatCard
            icon={<ArrowUpCircle size={18} />}
            label="Total Withdrawn"
            value={`$${totalWithdrawValue.toFixed(2)}`}
          />
        </div>

        {/* ── Section Header ── */}
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Activity size={17} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-none">Your Assets</h2>
              <p className="text-xs text-gray-400 mt-1">Live prices via Binance WebSocket</p>
            </div>
          </div>
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold px-3 py-1.5 rounded-full">
            {enabledAssets.length} Asset{enabledAssets.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* ── Empty ── */}
        {enabledAssets.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-2xl border-2 border-dashed border-indigo-200">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-5">
              <Wallet size={28} className="text-indigo-400" />
            </div>
            <p className="text-base font-semibold text-gray-600">No Assets Available</p>
            <p className="text-sm text-gray-400 mt-1">Enabled assets will appear here.</p>
          </div>
        )}

        {/* ── Desktop Table ── */}
        {enabledAssets.length > 0 && (
          <>
            <div className="hidden md:block bg-white rounded-2xl shadow-xl shadow-indigo-900/10 border border-gray-200 overflow-hidden mb-6">
              {/* Head */}
              <div className="grid grid-cols-[2.2fr_1.2fr_1.2fr_1.2fr_1.6fr] bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-600 px-6">
                {["Asset", "Balance", "Live Price", "Value (USD)", "Actions"].map((h) => (
                  <div key={h} className="py-3.5 text-xs font-semibold tracking-widest uppercase text-indigo-200">{h}</div>
                ))}
              </div>

              {/* Body */}
              <div className="divide-y divide-gray-100">
                {enabledAssets.map((asset, i) => {
                  const symbol  = asset.symbol?.toUpperCase();
                  const balance = getUserBalance(symbol);
                  const price   = prices[symbol] || 0;
                  const value   = balance * price;

                  return (
                    <div
                      key={asset._id}
                      className="grid grid-cols-[2.2fr_1.2fr_1.2fr_1.2fr_1.6fr] px-6 hover:bg-indigo-50/40 transition-colors duration-150 animate-fadeUp"
                      style={{ animationDelay: `${i * 55}ms`, animationFillMode: "both" }}
                    >
                      {/* Asset */}
                      <div className="py-4 flex items-center gap-3">
                        <img src={asset.image} alt={asset.name} className="w-9 h-9 rounded-full ring-2 ring-indigo-100 shrink-0" />
                        <div>
                          <p className="font-semibold text-gray-900 text-sm leading-tight">{asset.name}</p>
                          <span className="text-xs font-mono font-medium text-indigo-400">{symbol}</span>
                        </div>
                      </div>

                      {/* Balance */}
                      <div className="py-4 flex items-center text-sm font-mono text-gray-600">
                        {balance.toFixed(6)}
                      </div>

                      {/* Price */}
                      <div className="py-4 flex items-center">
                        <span className="inline-flex items-center gap-1 text-sm font-mono font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg">
                          ${price.toFixed(2)}
                        </span>
                      </div>

                      {/* Value */}
                      <div className="py-4 flex items-center text-sm font-mono font-bold text-gray-900">
                        ${value.toFixed(2)}
                      </div>

                      {/* Actions */}
                      <div className="py-4 flex items-center gap-2">
                        <button
                          onClick={() => handleDeposit(asset)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors duration-150 shadow-sm shadow-indigo-200 cursor-pointer"
                        >
                          <Plus size={12} /> Deposit
                        </button>
                        <button
                          onClick={() => handleWithdraw(asset)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-indigo-50 text-indigo-600 text-xs font-semibold rounded-xl border border-indigo-200 hover:border-indigo-400 transition-all duration-150 cursor-pointer"
                        >
                          <Minus size={12} /> Withdraw
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Mobile Cards ── */}
            <div className="md:hidden space-y-4">
              {enabledAssets.map((asset, i) => {
                const symbol  = asset.symbol?.toUpperCase();
                const balance = getUserBalance(symbol);
                const price   = prices[symbol] || 0;
                const value   = balance * price;

                return (
                  <div
                    key={asset._id}
                    className="bg-white rounded-2xl border border-gray-200 shadow-sm shadow-indigo-900/5 overflow-hidden animate-fadeUp"
                    style={{ animationDelay: `${i * 55}ms`, animationFillMode: "both" }}
                  >
                    {/* Card top strip */}
                    <div className="h-1 bg-gradient-to-r from-indigo-600 to-indigo-400" />

                    <div className="p-4">
                      {/* Header row */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <img src={asset.image} alt={asset.name} className="w-11 h-11 rounded-full ring-2 ring-indigo-100" />
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{asset.name}</p>
                            <span className="text-xs font-mono text-indigo-400">{symbol}</span>
                          </div>
                        </div>
                        {/* Live price badge */}
                        <span className="text-sm font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl">
                          ${price.toFixed(2)}
                        </span>
                      </div>

                      {/* Stats chips */}
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="bg-gray-50 rounded-xl px-3 py-2.5">
                          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Balance</p>
                          <p className="text-sm font-semibold font-mono text-gray-800 mt-0.5">{balance.toFixed(6)}</p>
                        </div>
                        <div className="bg-indigo-50 rounded-xl px-3 py-2.5">
                          <p className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider">Value (USD)</p>
                          <p className="text-sm font-bold font-mono text-indigo-700 mt-0.5">${value.toFixed(2)}</p>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDeposit(asset)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors duration-150 cursor-pointer"
                        >
                          <Plus size={14} /> Deposit
                        </button>
                        <button
                          onClick={() => handleWithdraw(asset)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-white hover:bg-indigo-50 text-indigo-600 text-sm font-semibold rounded-xl border border-indigo-200 hover:border-indigo-400 transition-all duration-150 cursor-pointer"
                        >
                          <Minus size={14} /> Withdraw
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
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

export default UserWallet;

/* ── Stat Card ── */
const StatCard = ({ icon, label, value, primary }) => (
  <div className={`relative overflow-hidden rounded-2xl shadow-xl shadow-indigo-900/10 border p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl
    ${primary ? "bg-gradient-to-br from-indigo-700 to-indigo-600 border-indigo-500" : "bg-white border-gray-200"}`}>
    {primary && <div className="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10" />}
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4
      ${primary ? "bg-white/20 text-white" : "bg-indigo-50 text-indigo-600"}`}>
      {icon}
    </div>
    <p className={`text-xs font-medium uppercase tracking-widest mb-1 ${primary ? "text-indigo-200" : "text-gray-400"}`}>{label}</p>
    <p className={`text-2xl font-extrabold font-mono tracking-tight ${primary ? "text-white" : "text-gray-900"}`}>{value}</p>
  </div>
);
