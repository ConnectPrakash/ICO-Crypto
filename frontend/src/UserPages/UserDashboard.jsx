import React, { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import {
  Lock, Unlock, Coins, ShieldAlert, ShieldCheck,
  Clock, TrendingUp, Wallet, Activity, Shield,
} from "lucide-react";
import axios from "axios";
import { useKYC } from "../context/KycContext";
import { useNavigate } from "react-router-dom";
import LivePrices from "./LivePrices";

ChartJS.register(ArcElement, Tooltip, Legend);

/* ══════════════════════════════════════════════
   LIVE PRICE HOOK
══════════════════════════════════════════════ */
export const useLivePrice = (symbol) => {
  const [price, setPrice] = useState(0);
  useEffect(() => {
    if (!symbol) return;
    const ws = new WebSocket(
      `wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}usdt@trade`
    );
    ws.onmessage = (e) => {
      const p = parseFloat(JSON.parse(e.data).p);
      if (!isNaN(p)) setPrice(p);
    };
    return () => ws.close();
  }, [symbol]);
  return price;
};

/* ══════════════════════════════════════════════
   CSS
══════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Lexend:wght@400;500;600;700&display=swap');

:root {
  --indigo-50:  #eef2ff;
  --indigo-100: #e0e7ff;
  --indigo-200: #c7d2fe;
  --indigo-300: #a5b4fc;
  --indigo-400: #818cf8;
  --indigo-500: #6366f1;
  --indigo-600: #4f46e5;
  --indigo-700: #4338ca;
  --indigo-800: #3730a3;
  --indigo-900: #312e81;
  --indigo-950: #1e1b4b;

  --indigo-900-20: rgba(49,46,129,0.20);
  --indigo-600-10: rgba(79,70,229,0.10);
  --indigo-600-15: rgba(79,70,229,0.15);

  --white:   #ffffff;
  --gray-50: #f9fafb;
  --gray-100:#f3f4f6;
  --gray-200:#e5e7eb;
  --gray-300:#d1d5db;
  --gray-400:#9ca3af;
  --gray-500:#6b7280;
  --gray-600:#4b5563;
  --gray-700:#374151;
  --gray-900:#111827;

  --ok:   #059669;
  --ok-bg:#d1fae5;
  --err:  #dc2626;
  --err-bg:#fee2e2;
  --warn: #d97706;
  --warn-bg:#fef3c7;

  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow:    0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.08), 0 4px 6px rgba(0,0,0,0.05);
  --shadow-indigo: 0 4px 14px rgba(79,70,229,0.25);
}

.ud-root {
  min-height: 100vh;
  background: var(--gray-50);
  font-family: 'Inter', sans-serif;
  color: var(--gray-900);
}

/* ── TOPBAR ── */
.ud-topbar {
  background: var(--white);
  border-bottom: 1px solid var(--gray-200);
  padding: 0 32px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 50;
}
.ud-topbar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ud-topbar-logo {
  width: 34px; height: 34px;
  background: var(--indigo-600);
  border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
}
.ud-topbar-logo svg { color: white; }
.ud-topbar-name {
  font-family: 'Lexend', sans-serif;
  font-size: 17px;
  font-weight: 600;
  color: var(--gray-900);
  letter-spacing: -0.02em;
}
.ud-topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.ud-topbar-badge {
  background: var(--indigo-50);
  color: var(--indigo-700);
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  border: 1px solid var(--indigo-200);
}

/* ── LAYOUT ── */
.ud-body {
  padding: 28px 32px 48px;
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ── PAGE HEADING ── */
.ud-page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.ud-page-title {
  font-family: 'Lexend', sans-serif;
  font-size: 26px;
  font-weight: 700;
  color: var(--gray-900);
  letter-spacing: -0.03em;
}
.ud-page-sub {
  font-size: 14px;
  color: var(--gray-500);
  margin-top: 3px;
}
.ud-date-chip {
  font-size: 12px;
  color: var(--gray-500);
  background: var(--white);
  border: 1px solid var(--gray-200);
  padding: 6px 14px;
  border-radius: 8px;
  font-weight: 500;
}

/* ── STAT STRIP ── */
.ud-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
@media(max-width:900px){ .ud-stats { grid-template-columns: repeat(2,1fr); } }
@media(max-width:520px){ .ud-stats { grid-template-columns: 1fr; } }

.ud-stat {
  background: var(--white);
  border: 1px solid var(--gray-200);
  border-radius: 14px;
  padding: 20px 22px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
  transition: box-shadow .2s, transform .2s;
  animation: fadeUp .4s ease both;
}
.ud-stat:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
.ud-stat-icon {
  width: 48px; height: 48px;
  border-radius: 12px;
  background: var(--indigo-50);
  display: flex; align-items: center; justify-content: center;
  color: var(--indigo-600);
  flex-shrink: 0;
}
.ud-stat-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: .08em;
  color: var(--gray-400);
  font-weight: 600;
  margin-bottom: 4px;
}
.ud-stat-value {
  font-family: 'Lexend', sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: var(--gray-900);
  letter-spacing: -0.02em;
  line-height: 1;
}
.ud-stat-sub {
  font-size: 11px;
  color: var(--gray-400);
  margin-top: 4px;
}

/* ── MID ROW: Chart + Wallet ── */
.ud-mid {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 20px;
}
@media(max-width:1080px){ .ud-mid { grid-template-columns: 1fr; } }

/* ── CARD (shared) ── */
.ud-card {
  background: var(--white);
  border: 1px solid var(--gray-200);
  border-radius: 16px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  animation: fadeUp .4s ease both;
  transition: box-shadow .2s;
}
.ud-card:hover { box-shadow: var(--shadow-md); }

.ud-card-head {
  padding: 22px 24px 18px;
  border-bottom: 1px solid var(--gray-100);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.ud-card-title {
  font-family: 'Lexend', sans-serif;
  font-size: 15px;
  font-weight: 600;
  color: var(--gray-900);
  letter-spacing: -0.01em;
}
.ud-card-sub {
  font-size: 12px;
  color: var(--gray-400);
  margin-top: 2px;
}
.ud-card-body { padding: 24px; }

/* ── INDIGO BADGE ── */
.ud-ibadge {
  background: var(--indigo-50);
  color: var(--indigo-600);
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--indigo-100);
}

/* ── CHART PANEL ── */
.ud-chart-wrap {
  display: flex;
  align-items: center;
  gap: 24px;
}
.ud-doughnut-wrap {
  position: relative;
  width: 200px; height: 200px;
  flex-shrink: 0;
}
.ud-doughnut-center {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  pointer-events: none;
}
.ud-doughnut-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: .1em;
  color: var(--gray-400);
  font-weight: 600;
}
.ud-doughnut-amount {
  font-family: 'Lexend', sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: var(--indigo-700);
  margin-top: 4px;
  letter-spacing: -0.02em;
}
.ud-legend {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ud-legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  transition: background .15s;
}
.ud-legend-item:hover { background: var(--gray-50); }
.ud-legend-dot {
  width: 10px; height: 10px;
  border-radius: 3px;
  flex-shrink: 0;
}
.ud-legend-name { font-size: 13px; color: var(--gray-600); flex: 1; font-weight: 500; }
.ud-legend-val { font-size: 13px; color: var(--gray-900); font-weight: 600; }

/* ── WALLET GRID ── */
.ud-wallet-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}
@media(max-width:560px){ .ud-wallet-grid { grid-template-columns: 1fr; } .ud-legend 
{
 gap:0px
} }

.ud-wallet-card {
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  padding: 16px;
  background: var(--gray-50);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  transition: all .2s;
  cursor: default;
}
.ud-wallet-card:hover {
  background: var(--white);
  border-color: var(--indigo-300);
  box-shadow: 0 0 0 3px var(--indigo-600-10);
  transform: translateY(-1px);
}
.ud-wc-left { display: flex; align-items: center; gap: 12px; }
.ud-wc-img-wrap { position: relative; }
.ud-wc-img {
  width: 44px; height: 44px;
  border-radius: 50%;
  border: 2px solid var(--gray-200);
  object-fit: cover;
  background: var(--white);
}
.ud-wc-badge {
  position: absolute;
  bottom: -3px; right: -6px;
  background: var(--indigo-600);
  color: #fff;
  font-size: 8px;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
  letter-spacing: .03em;
}
.ud-wc-name { font-size: 13px; font-weight: 600; color: var(--gray-800); }
.ud-wc-price { font-size: 11px; color: var(--gray-400); margin-top: 2px; }
.ud-wc-right { text-align: right; }
.ud-wc-amount { font-size: 13px; font-weight: 600; color: var(--gray-700); }
.ud-wc-usd { font-size: 14px; font-weight: 700; color: var(--indigo-600); margin-top: 3px; }

/* ── SECURITY GRID ── */
.ud-security-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}
@media(max-width:900px){ .ud-security-grid { grid-template-columns: repeat(2,1fr); } }
@media(max-width:540px){ .ud-security-grid { grid-template-columns: 1fr; } }

.ud-sec-card {
  border-radius: 14px;
  padding: 20px;
  border: 1.5px solid var(--gray-200);
  background: var(--white);
  cursor: pointer;
  transition: all .2s;
  display: flex;
  align-items: center;
  gap: 14px;
}
.ud-sec-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-lg); }
.ud-sec-card.verified {
  border-color: rgba(5,150,105,.3);
  background: #f0fdf8;
}
.ud-sec-card.pending {
  border-color: rgba(217,119,6,.3);
  background: #fffbeb;
}
.ud-sec-card.unverified {
  border-color: rgba(220,38,38,.2);
  background: #fff5f5;
}
.ud-sec-icon {
  width: 46px; height: 46px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.ud-sec-icon.verified   { background: #d1fae5; color: var(--ok); }
.ud-sec-icon.pending    { background: #fef3c7; color: var(--warn); }
.ud-sec-icon.unverified { background: #fee2e2; color: var(--err); }
.ud-sec-title { font-size: 13px; font-weight: 600; color: var(--gray-800); }
.ud-sec-status {
  font-size: 11px;
  font-weight: 600;
  margin-top: 3px;
  text-transform: uppercase;
  letter-spacing: .07em;
}
.ud-sec-status.verified   { color: var(--ok); }
.ud-sec-status.pending    { color: var(--warn); }
.ud-sec-status.unverified { color: var(--err); }

/* ── TABLES ── */
.ud-tables {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
@media(max-width:900px){ .ud-tables { grid-template-columns: 1fr; } }

.ud-table-wrap { overflow-x: auto; max-height: 360px; overflow-y: auto; }
.ud-table-wrap::-webkit-scrollbar { width: 4px; height: 4px; }
.ud-table-wrap::-webkit-scrollbar-thumb { background: var(--gray-200); border-radius: 4px; }

.ud-table { width: 100%; border-collapse: collapse; }
.ud-table thead tr { background: var(--gray-50); border-bottom: 1px solid var(--gray-200); position: sticky; top: 0; }
.ud-table thead th {
  padding: 10px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .07em;
  color: var(--gray-400);
  white-space: nowrap;
}
.ud-table tbody tr { border-bottom: 1px solid var(--gray-100); transition: background .14s; }
.ud-table tbody tr:hover { background: var(--indigo-50); }
.ud-table tbody td {
  padding: 12px 16px;
  font-size: 12px;
  color: var(--gray-600);
  white-space: nowrap;
  vertical-align: middle;
}
.ud-truncate {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
  color: var(--gray-500);
  font-family: 'Courier New', monospace;
  font-size: 11px;
}

/* ── BADGES ── */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .07em;
}
.badge-green { background: var(--ok-bg);   color: var(--ok); }
.badge-red   { background: var(--err-bg);  color: var(--err); }
.badge-indigo{ background: var(--indigo-100); color: var(--indigo-700); }

/* ── EMPTY ── */
.ud-empty {
  padding: 48px 20px;
  text-align: center;
  color: var(--gray-400);
  font-size: 13px;
}

/* ── DIVIDER ── */
.ud-divider { height: 1px; background: var(--gray-100); margin: 0; }

/* ── ACCENT LEFT BORDER ── */
.ud-card.indigo-accent { border-left: 4px solid var(--indigo-600); }

/* ── INDIGO HERO STRIP (above chart) ── */
.ud-indigo-strip {
  background: linear-gradient(135deg, var(--indigo-900) 0%, var(--indigo-700) 50%, var(--indigo-600) 100%);
  border-radius: 16px;
  padding: 28px 30px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  position: relative;
  overflow: hidden;
  animation: fadeUp .4s ease both;
}
.ud-indigo-strip::before {
  content: '';
  position: absolute;
  top: -40px; right: -40px;
  width: 200px; height: 200px;
  background: rgba(255,255,255,0.06);
  border-radius: 50%;
}
.ud-indigo-strip::after {
  content: '';
  position: absolute;
  bottom: -60px; right: 80px;
  width: 160px; height: 160px;
  background: rgba(255,255,255,0.04);
  border-radius: 50%;
}
.ud-strip-left {}
.ud-strip-greeting {
  font-size: 13px;
  opacity: .7;
  margin-bottom: 6px;
  font-weight: 500;
}
.ud-strip-title {
  font-family: 'Lexend', sans-serif;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.ud-strip-desc {
  font-size: 13px;
  opacity: .65;
  margin-top: 6px;
  max-width: 360px;
}
.ud-strip-stats {
  display: flex;
  gap: 28px;
  flex-wrap: wrap;
}
.ud-strip-stat {
  text-align: center;
  background: rgba(255,255,255,0.10);
  border: 1px solid rgba(255,255,255,0.15);
  padding: 12px 20px;
  border-radius: 12px;
  min-width: 100px;
  backdrop-filter: blur(4px);
}
.ud-strip-stat-val {
  font-family: 'Lexend', sans-serif;
  font-size: 20px;
  font-weight: 700;
  display: block;
}
.ud-strip-stat-lbl {
  font-size: 11px;
  opacity: .65;
  text-transform: uppercase;
  letter-spacing: .08em;
  display: block;
  margin-top: 3px;
}

/* ── ANIMATIONS ── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
.ud-stat:nth-child(1) { animation-delay: .05s; }
.ud-stat:nth-child(2) { animation-delay: .10s; }
.ud-stat:nth-child(3) { animation-delay: .15s; }
.ud-stat:nth-child(4) { animation-delay: .20s; }

/* ── RESPONSIVE TOPBAR ── */
@media(max-width:640px){
  .ud-topbar { padding: 0 0px; }
  .ud-body { padding: 20px 16px 48px; }
  .ud-topbar-name { font-size: 13px; }
  .ud-topbar-badge{font-size:10px}
  .ud-chart-wrap{flex-direction:column}
}
`;

/* ══════════════════════════════════════════════
   MAIN DASHBOARD
══════════════════════════════════════════════ */
function UserDashboard() {
  const { kyc } = useKYC();
  const [deposits, setDeposits] = useState([]);
  const [icoSummary, setIcoSummary] = useState(null);
  const [recentTransaction, setRecentTransaction] = useState([]);
  const [logins, setLogins] = useState([]);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [antiPhishing, setAntiPhishing] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/balance/balances/${user?.user?.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((r) => setDeposits(r.data?.data))
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/auth/getIcoDashboardSummary", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((r) => {
        setIcoSummary(r.data);
        setRecentTransaction(r.data.RecentTransaction);
        setLogins(r.data.recentLogin);
      })
      .catch(console.error);
  }, [token]);

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/auth/singleUser/${user?.user?.id}`)
      .then((r) => {
        setIs2FAEnabled(r.data?.twoFactorEnabled);
        setAntiPhishing(r.data?.antiPhishingCode);
      })
      .catch(console.error);
  }, []);

  const chartColors = [
    "#4f46e5","#6366f1","#818cf8",
    "#a5b4fc","#312e81","#4338ca","#c7d2fe",
  ];

  const doughnutData = {
    labels: icoSummary?.chart?.map((i) => i._id) || [],
    datasets: [{
      data: icoSummary?.chart?.map((i) => i.value) || [],
      backgroundColor: chartColors,
      borderWidth: 0,
      cutout: "76%",
    }],
  };

  const doughnutOptions = {
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => `$${c.raw.toLocaleString()}` } },
    },
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <>
      <style>{CSS}</style>
      <div className="ud-root">

        {/* ── TOP BAR ── */}
        <header className="ud-topbar">
          <div className="ud-topbar-brand">
            <div className="ud-topbar-logo">
              <TrendingUp size={18} />
            </div>
            <span className="ud-topbar-name">ICO Dashboard</span>
          </div>
          <div className="ud-topbar-right">
            <span className="ud-topbar-badge">
              {user?.user?.email || "User"}
            </span>
          </div>
        </header>

        <main className="ud-body">

          {/* ── HERO STRIP ── */}
          <div className="ud-indigo-strip">
            <div className="ud-strip-left">
              <p className="ud-strip-greeting">Welcome back 👋</p>
              <h1 className="ud-strip-title">
                {user?.user?.fullName || "Investor Dashboard"}
              </h1>
              <p className="ud-strip-desc">
                Here's a full overview of your portfolio, wallet balances, and account security.
              </p>
            </div>
            <div className="ud-strip-stats">
              <div className="ud-strip-stat">
                <span className="ud-strip-stat-val">
                  ${icoSummary?.totalInvested?.toLocaleString() || "0"}
                </span>
                <span className="ud-strip-stat-lbl">Total Invested</span>
              </div>
              <div className="ud-strip-stat">
                <span className="ud-strip-stat-val">
                  {icoSummary?.totalTokens || "0"}
                </span>
                <span className="ud-strip-stat-lbl">Total Tokens</span>
              </div>
              <div className="ud-strip-stat">
                <span className="ud-strip-stat-val">
                  {icoSummary?.availableTokens || "0"}
                </span>
                <span className="ud-strip-stat-lbl">Available</span>
              </div>
            </div>
          </div>

          {/* ── STAT STRIP ── */}
          <div className="ud-stats">
            <StatCard
              icon={<Coins size={20} />}
              label="Total Tokens"
              value={icoSummary?.totalTokens || 0}
              sub="All issued tokens"
            />
            <StatCard
              icon={<Lock size={20} />}
              label="Locked Tokens"
              value={icoSummary?.lockedTokens || 0}
              sub="In vesting period"
              valueColor="#4f46e5"
            />
            <StatCard
              icon={<Unlock size={20} />}
              label="Available"
              value={icoSummary?.availableTokens || 0}
              sub="Ready to use"
              valueColor="#059669"
            />
            <StatCard
              icon={<Wallet size={20} />}
              label="Wallets"
              value={deposits.length || 0}
              sub="Connected assets"
            />
          </div>

          {/* ── MID ROW: Doughnut + Wallet ── */}
          <div className="ud-mid">

            {/* Token Balance Chart */}
            <div className="ud-card indigo-accent">
              <div className="ud-card-head">
                <div>
                  <p className="ud-card-title">Token Balance</p>
                  <p className="ud-card-sub">Portfolio breakdown</p>
                </div>
                <span className="ud-ibadge">Live</span>
              </div>
              <div className="ud-card-body">
                {icoSummary ? (
                  <div className="ud-chart-wrap">
                    <div className="ud-doughnut-wrap">
                      <Doughnut data={doughnutData} options={doughnutOptions} />
                      <div className="ud-doughnut-center">
                        <span className="ud-doughnut-label">Invested</span>
                        <span className="ud-doughnut-amount">
                          ${icoSummary?.totalInvested?.toLocaleString() || 0}
                        </span>
                      </div>
                    </div>
                    <div className="ud-legend">
                      {icoSummary?.chart?.map((item, i) => (
                        <div key={i} className="ud-legend-item">
                          <span
                            className="ud-legend-dot"
                            style={{ backgroundColor: chartColors[i] }}
                          />
                          <span className="ud-legend-name">{item._id}</span>
                          <span className="ud-legend-val">${item.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="ud-empty">No portfolio data</div>
                )}
              </div>
            </div>

            {/* Wallet Balances */}
            <div className="ud-card">
              <div className="ud-card-head">
                <div>
                  <p className="ud-card-title">Wallet Balances</p>
                  <p className="ud-card-sub">Live crypto holdings</p>
                </div>
                <span className="ud-ibadge">{deposits.length} Assets</span>
              </div>
              <div className="ud-card-body">
                <div className="ud-wallet-grid">
                  {deposits.length > 0 ? (
                    deposits.map((tok) => (
                      <WalletCard
                        key={tok._id}
                        name={tok.cryptoName}
                        symbol={tok.cryptoSymbol}
                        amount={tok.balance}
                        image={tok.image}
                      />
                    ))
                  ) : (
                    <div
                      className="ud-empty"
                      style={{ gridColumn: "1/-1" }}
                    >
                      No wallet assets found
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── LIVE PRICES ── */}
          <LivePrices />

          {/* ── SECURITY ── */}
          <div className="ud-card">
            <div className="ud-card-head">
              <div>
                <p className="ud-card-title">Security Settings</p>
                <p className="ud-card-sub">Account protection status</p>
              </div>
              <Shield size={18} color="var(--indigo-600)" />
            </div>
            <div className="ud-card-body">
              <div className="ud-security-grid">
                <SecCard
                  title="Two-Factor Auth"
                  status={is2FAEnabled}
                  link="/user/2fa"
                />
                <SecCard
                  title="KYC Verification"
                  status={kyc?.status}
                  link="/user/kyc"
                />
                <SecCard
                  title="Anti-Phishing"
                  status={antiPhishing ? "approved" : "pending"}
                  link="/user/antiphising"
                />
                <SecCard
                  title="Recovery Key"
                  status="not verified"
                  link="/recoveryKey"
                />
              </div>
            </div>
          </div>

          {/* ── TABLES ── */}
          <div className="ud-tables">
            <TxTable recentTransaction={recentTransaction} />
            <LoginsTable logins={logins} />
          </div>

        </main>
      </div>
    </>
  );
}

export default UserDashboard;

/* ══════════════════════════════════════════════
   STAT CARD
══════════════════════════════════════════════ */
const StatCard = ({ icon, label, value, sub, valueColor = "var(--gray-900)" }) => (
  <div className="ud-stat">
    <div className="ud-stat-icon">{icon}</div>
    <div>
      <p className="ud-stat-label">{label}</p>
      <p className="ud-stat-value" style={{ color: valueColor }}>{value}</p>
      <p className="ud-stat-sub">{sub}</p>
    </div>
  </div>
);

/* ══════════════════════════════════════════════
   WALLET CARD
══════════════════════════════════════════════ */
const WalletCard = ({ name, symbol, amount, image }) => {
  const livePrice = useLivePrice(symbol);
  const num = parseFloat(amount || 0);
  const usd = num * livePrice;
  return (
    <div className="ud-wallet-card">
      <div className="ud-wc-left">
        <div className="ud-wc-img-wrap">
          <img src={image} alt={name} className="ud-wc-img" />
          <span className="ud-wc-badge">{symbol}</span>
        </div>
        <div>
          <p className="ud-wc-name">{name}</p>
          <p className="ud-wc-price">
            ${livePrice ? livePrice.toFixed(2) : "0.00"}
          </p>
        </div>
      </div>
      <div className="ud-wc-right">
        <p className="ud-wc-amount">{num.toFixed(4)}</p>
        <p className="ud-wc-usd">${usd ? usd.toFixed(2) : "0.00"}</p>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════
   SECURITY CARD
══════════════════════════════════════════════ */
const SecCard = ({ title, status, link }) => {
  const navigate = useNavigate();
  const ok  = status === "approved" || status === true;
  const pnd = status === "pending";
  const cls   = ok ? "verified"  : pnd ? "pending"  : "unverified";
  const label = ok ? "Verified"  : pnd ? "Pending"  : "Not Verified";
  const Icon  = ok ? ShieldCheck : pnd ? Clock       : ShieldAlert;
  return (
    <div className={`ud-sec-card ${cls}`} onClick={() => navigate(link)}>
      <div className={`ud-sec-icon ${cls}`}><Icon size={20} /></div>
      <div>
        <p className="ud-sec-title">{title}</p>
        <p className={`ud-sec-status ${cls}`}>{label}</p>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════
   TRANSACTIONS TABLE
══════════════════════════════════════════════ */
const TxTable = ({ recentTransaction = [] }) => (
  <div className="ud-card">
    <div className="ud-card-head">
      <div>
        <p className="ud-card-title">Recent Transactions</p>
        <p className="ud-card-sub">Last 5 entries</p>
      </div>
      <span className="ud-ibadge">{recentTransaction.length} Records</span>
    </div>
    <div className="ud-divider" />
    <div className="ud-table-wrap">
      <table className="ud-table">
        <thead>
          <tr>
            <th>TX ID</th>
            <th>Paid</th>
            <th>Tokens</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {recentTransaction.length > 0 ? (
            recentTransaction.map((tx) => (
              <tr key={tx._id}>
                <td>
                  <span className="ud-truncate">{tx._id}</span>
                </td>
                <td style={{ fontWeight: 600, color: "var(--gray-800)" }}>
                  {tx.paidAmount}
                </td>
                <td>{tx.tokenAmount}</td>
                <td>
                  <span className="badge badge-green">{tx.status}</span>
                </td>
                <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5">
                <div className="ud-empty">No transactions found</div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

/* ══════════════════════════════════════════════
   LOGINS TABLE
══════════════════════════════════════════════ */
const LoginsTable = ({ logins = [] }) => (
  <div className="ud-card">
    <div className="ud-card-head">
      <div>
        <p className="ud-card-title">Login Activity</p>
        <p className="ud-card-sub">Recent access attempts</p>
      </div>
      <Activity size={18} color="var(--indigo-600)" />
    </div>
    <div className="ud-divider" />
    <div className="ud-table-wrap">
      <table className="ud-table">
        <thead>
          <tr>
            <th>Status</th>
            <th>Device</th>
            <th>OS</th>
            <th>Browser</th>
            <th>IP</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {logins.length > 0 ? (
            logins.map((login) => (
              <tr key={login._id}>
                <td>
                  <span
                    className={`badge ${
                      login?.success ? "badge-red" : "badge-green"
                    }`}
                  >
                    {login?.success ? "Failed" : "Success"}
                  </span>
                </td>
                <td>{login.device}</td>
                <td>{login.os}</td>
                <td>{login.browser}</td>
                <td
                  style={{
                    fontFamily: "'Courier New', monospace",
                    fontSize: 11,
                  }}
                >
                  {login.ipAddress}
                </td>
                <td>{new Date(login.loggedAt).toLocaleDateString()}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">
                <div className="ud-empty">No login activity found</div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);