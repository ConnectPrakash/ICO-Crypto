import React from 'react'
import { useNavigate } from "react-router-dom";
import { useKYC } from '../../context/KycContext';
import { TrendingUp, Clock, CheckCircle, Zap, ArrowRight, Lock } from 'lucide-react';

const IMAGE_BASE_URL = "http://localhost:5000/";

function IcoCard({ project }) {
  const { kyc } = useKYC();
  const navigate = useNavigate();

  const total     = Number(project?.totalSupply);
  const remaining = Number(project?.remainingSupply);
  const sold      = total - remaining;
  const progress  = total > 0 ? Math.min(Math.round((sold / total) * 100), 100) : 0;

  const now       = new Date();
  const saleStart = new Date(project?.stage?.startDate);
  const saleEnd   = new Date(project?.stage?.endDate);

  let status = "UPCOMING";
  if (now >= saleStart && now <= saleEnd) status = "LIVE";
  else if (now > saleEnd) status = "ENDED";

  const handleBuy = () => {
    if (kyc?.status === "approved") {
      navigate(`/ico/${project.projectId}`);
    } else {
      alert("Please complete KYC verification first.");
    }
  };

  /* ── status config ── */
  const statusConfig = {
    LIVE: {
      label:    "Live",
      dot:      "bg-emerald-500",
      badge:    "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon:     <Zap size={11} />,
      ping:     true,
    },
    UPCOMING: {
      label:    "Upcoming",
      dot:      "bg-amber-400",
      badge:    "bg-amber-50 text-amber-700 border-amber-200",
      icon:     <Clock size={11} />,
      ping:     false,
    },
    ENDED: {
      label:    "Ended",
      dot:      "bg-gray-400",
      badge:    "bg-gray-100 text-gray-500 border-gray-200",
      icon:     <CheckCircle size={11} />,
      ping:     false,
    },
  };

  const sc = statusConfig[status];

  /* ── date formatting ── */
  const fmt = (d) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className="group relative bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-indigo-900/10 hover:-translate-y-1 transition-all duration-300">

      {/* top indigo accent bar — visible on hover */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-600 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* ── CARD HEADER ── */}
      <div className="px-5 pt-5 pb-4 border-b border-gray-100">
        <div className="flex items-start justify-between gap-3">

          {/* logo + name */}
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
              <img
                src={
                  project.tokenImage
                    ? `${IMAGE_BASE_URL}${project.tokenImage}`
                    : "/token-placeholder.png"
                }
                alt={project.name}
                className="w-9 h-9 object-contain"
              />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 leading-tight">
                {project.name}
              </h2>
              <p className="text-xs font-semibold text-indigo-400 tracking-widest uppercase mt-0.5">
                {project.symbol}
              </p>
            </div>
          </div>

          {/* status badge */}
          <span
            className={`flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold rounded-full border shrink-0 ${sc.badge}`}
          >
            {sc.ping ? (
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${sc.dot}`} />
                <span className={`relative inline-flex h-2 w-2 rounded-full ${sc.dot}`} />
              </span>
            ) : (
              <span className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
            )}
            {sc.icon}
            {sc.label}
          </span>
        </div>
      </div>

      {/* ── CARD BODY ── */}
      <div className="px-5 py-4 space-y-4">

        {/* price + supply row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50/60 rounded-xl px-3 py-2.5">
            <p className="text-[10px] font-semibold text-indigo-400 uppercase tracking-wider mb-1">
              Token Price
            </p>
            <p className="text-sm font-bold text-indigo-700 leading-none">
              {project?.stage?.price}
              <span className="text-xs font-medium text-indigo-400 ml-1">USDT</span>
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl px-3 py-2.5">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Total Supply
            </p>
            <p className="text-sm font-bold text-gray-800 leading-none">
              {total.toLocaleString()}
            </p>
          </div>
        </div>

        {/* progress */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <TrendingUp size={13} className="text-indigo-500" />
              <span className="text-xs font-semibold text-gray-600">Sale Progress</span>
            </div>
            <span className="text-xs font-bold text-indigo-600">{progress}%</span>
          </div>

          {/* track */}
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* sold / remaining */}
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-gray-400">
              Sold: <span className="text-gray-600 font-medium">{sold.toLocaleString()}</span>
            </span>
            <span className="text-[10px] text-gray-400">
              Left: <span className="text-gray-600 font-medium">{remaining.toLocaleString()}</span>
            </span>
          </div>
        </div>

        {/* dates */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-2.5 py-2">
            <Clock size={12} className="text-gray-400 flex-shrink-0" />
            <div>
              <p className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">Start</p>
              <p className="text-[11px] font-semibold text-gray-700 mt-0.5 leading-none">
                {fmt(project?.stage?.startDate)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-2.5 py-2">
            <CheckCircle size={12} className="text-gray-400 flex-shrink-0" />
            <div>
              <p className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold">End</p>
              <p className="text-[11px] font-semibold text-gray-700 mt-0.5 leading-none">
                {fmt(project?.stage?.endDate)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── CTA BUTTON ── */}
      <div className="px-5 pb-5">
        {status === "LIVE" ? (
          <button
            onClick={handleBuy}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-700 active:scale-[.98] text-white shadow-md shadow-indigo-500/25 transition-all duration-200 cursor-pointer"
          >
            Buy Tokens
            <ArrowRight size={15} />
          </button>
        ) : status === "UPCOMING" ? (
          <button
            disabled
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-amber-50 text-amber-600 border border-amber-200 cursor-not-allowed"
          >
            <Clock size={14} />
            Sale Not Started
          </button>
        ) : (
          <button
            disabled
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
          >
            <Lock size={14} />
            Sale Ended
          </button>
        )}
      </div>

    </div>
  );
}

export default IcoCard;