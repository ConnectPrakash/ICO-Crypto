import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck, User, MapPin, Calendar, Globe, FileText,
  Camera, FileCheck2, Hash, Clock, CheckCircle2, XCircle,
  AlertTriangle, ArrowLeft, ZoomIn
} from "lucide-react";

function UserKycDetails() {
  const [kycData, setKycData]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [lightbox, setLightbox] = useState(null); // image URL for lightbox

  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user"));
  const userId   = user?.user?.id;

  useEffect(() => {
    const fetchKycData = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/kyc/getSingleKyc/${userId}`);
        setKycData(response.data);
      } catch (error) {
        console.error("Error fetching KYC data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchKycData();
  }, [userId]);

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-400 font-medium">Loading KYC details…</p>
      </div>
    );
  }

  /* ── No data ── */
  if (!kycData) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 p-6">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center">
          <XCircle size={28} className="text-red-400" />
        </div>
        <p className="font-bold text-gray-700">No KYC data found</p>
        <p className="text-sm text-gray-400">No KYC submission found for this account.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} /> Go Back
        </button>
      </div>
    );
  }

  const imgUrl = (path) =>
    path ? `http://localhost:5000/${path.replace(/\\/g, "/")}` : null;

  const statusCfg = {
    approved: { cls: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-400", icon: <CheckCircle2 size={14} />, banner: "bg-emerald-50 border-emerald-200 text-emerald-800" },
    rejected: { cls: "bg-red-50 text-red-600 border-red-200",             dot: "bg-red-400",     icon: <XCircle size={14} />,      banner: "bg-red-50 border-red-200 text-red-800"           },
    pending:  { cls: "bg-amber-50 text-amber-700 border-amber-200",       dot: "bg-amber-400",   icon: <AlertTriangle size={14} />,banner: "bg-amber-50 border-amber-200 text-amber-800"     },
  };
  const sc = statusCfg[kycData.status] || statusCfg.pending;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ══════════ BANNER HEADER ══════════ */}
      <div className="relative bg-gradient-to-br from-indigo-900 via-indigo-700 to-indigo-600 overflow-hidden">
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/[0.04]" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-4 w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white">
                <ShieldCheck size={22} />
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-snug">
              KYC Verification
            </h1>
            <p className="mt-2 text-white/60 text-sm max-w-sm leading-relaxed">
              Identity verification details for your account.
            </p>
          </div>

          {/* Stat chips */}
          <div className="flex gap-3 flex-wrap shrink-0">
            {[
              { val: kycData.documentType || "—",    lbl: "Doc Type"  },
              { val: new Date(kycData.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }), lbl: "Submitted" },
              { val: kycData.status?.toUpperCase(),  lbl: "Status", highlight: true },
            ].map(({ val, lbl, highlight }) => (
              <div key={lbl} className="bg-white/10 border border-white/20 backdrop-blur-sm rounded-xl px-5 py-3 text-center min-w-[100px]">
                <span className={`block font-bold text-lg leading-none ${highlight ? "text-emerald-300" : "text-white"}`}>{val}</span>
                <span className="block text-[11px] text-white/55 uppercase tracking-widest mt-1.5">{lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════ MAIN CONTENT ══════════ */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 pb-16 relative z-10 space-y-5">

        {/* ── Status banner ── */}
        <div className={`flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-sm ${sc.banner}`}>
          <div className="shrink-0 mt-0.5">{sc.icon}</div>
          <div>
            <p className="text-sm font-bold capitalize">
              KYC {kycData.status === "approved" ? "Approved" : kycData.status === "rejected" ? "Rejected" : "Under Review"}
            </p>
            {kycData.status === "approved" && <p className="text-xs mt-0.5 opacity-80">Your identity has been verified. You have full access to all platform features.</p>}
            {kycData.status === "pending"  && <p className="text-xs mt-0.5 opacity-80">Your documents are being reviewed. This typically takes 1–2 business days.</p>}
            {kycData.status === "rejected" && kycData.rejectionReason && (
              <p className="text-xs mt-0.5 opacity-80">Reason: <span className="font-semibold">{kycData.rejectionReason}</span></p>
            )}
          </div>
          <span className={`ml-auto shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${sc.cls}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
            {kycData.status?.toUpperCase()}
          </span>
        </div>

        {/* ── Two column grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Personal Information (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHead icon={<User size={14} />} label="Personal Information" />
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoField icon={<User size={13} />}     label="First Name"     value={kycData.firstName} />
              <InfoField icon={<User size={13} />}     label="Last Name"      value={kycData.lastName} />
              <InfoField icon={<Calendar size={13} />} label="Date of Birth"  value={new Date(kycData.dateOfBirth).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })} />
              <InfoField icon={<Globe size={13} />}    label="Nationality"    value={kycData.nationality} />
              <div className="sm:col-span-2">
                <InfoField icon={<MapPin size={13} />} label="Address" value={kycData.address} />
              </div>
            </div>
          </div>

          {/* Timeline (1 col) */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHead icon={<Clock size={14} />} label="Timeline" />
            <div className="p-5 space-y-0">
              <TimelineItem
                label="Submitted"
                date={new Date(kycData.submittedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                icon={<FileText size={13} />}
                iconCls="bg-indigo-50 text-indigo-500"
                last={!kycData.reviewedAt}
              />
              {kycData.reviewedAt && (
                <TimelineItem
                  label="Reviewed"
                  date={new Date(kycData.reviewedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                  icon={<ShieldCheck size={13} />}
                  iconCls={kycData.status === "approved" ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"}
                  last
                />
              )}
            </div>
          </div>
        </div>

        {/* ── Documents ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <SectionHead icon={<FileCheck2 size={14} />} label="Submitted Documents" />
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
            <DocCard
              label={kycData.documentType || "ID Document"}
              sublabel={`No. ${kycData.documentNumber}`}
              imgUrl={imgUrl(kycData.documentFront)}
              onZoom={() => setLightbox(imgUrl(kycData.documentFront))}
              icon={<FileText size={14} />}
            />
            <DocCard
              label="Selfie"
              sublabel="Identity photo"
              imgUrl={imgUrl(kycData.selfie)}
              onZoom={() => setLightbox(imgUrl(kycData.selfie))}
              icon={<Camera size={14} />}
            />
            <DocCard
              label={kycData.supportingDocType || "Supporting Doc"}
              sublabel="Additional document"
              imgUrl={imgUrl(kycData.supportingDoc)}
              onZoom={() => setLightbox(imgUrl(kycData.supportingDoc))}
              icon={<FileCheck2 size={14} />}
            />
          </div>
        </div>

        {/* ── Document Details ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <SectionHead icon={<Hash size={14} />} label="Document Details" />
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InfoField icon={<FileText size={13} />}   label="Document Type"   value={kycData.documentType} />
            <InfoField icon={<Hash size={13} />}       label="Document Number" value={kycData.documentNumber} mono />
            <InfoField icon={<FileCheck2 size={13} />} label="Supporting Doc"  value={kycData.supportingDocType} />
          </div>
        </div>

      </main>

      {/* ══════════ LIGHTBOX ══════════ */}
      {lightbox && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <img src={lightbox} alt="Document" className="w-full rounded-2xl shadow-2xl object-contain max-h-[80vh]" />
            <button
              onClick={() => setLightbox(null)}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-lg text-gray-600 hover:text-gray-900 cursor-pointer"
            >
              <XCircle size={18} />
            </button>
          </div>
        </div>
      )}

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

export default UserKycDetails;

/* ── Section Head ── */
const SectionHead = ({ icon, label }) => (
  <div className="flex items-center gap-2.5 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">{icon}</div>
    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</p>
  </div>
);

/* ── Info Field ── */
const InfoField = ({ icon, label, value, mono }) => (
  <div>
    <label className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
      <span className="text-gray-300">{icon}</span> {label}
    </label>
    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 min-h-[42px]">
      <span className={`text-sm font-semibold text-gray-800 truncate ${mono ? "font-mono" : ""}`}>
        {value || <span className="text-gray-300 font-normal">—</span>}
      </span>
    </div>
  </div>
);

/* ── Document Card ── */
const DocCard = ({ label, sublabel, imgUrl, onZoom, icon }) => (
  <div className="rounded-2xl border border-gray-200 overflow-hidden group">
    <div className="relative bg-gray-100 h-44 flex items-center justify-center overflow-hidden">
      {imgUrl ? (
        <>
          <img src={imgUrl} alt={label} className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300" />
          <button
            onClick={onZoom}
            className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-all duration-200 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <ZoomIn size={16} className="text-gray-700" />
            </div>
          </button>
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 text-gray-300">
          <FileText size={32} />
          <span className="text-xs">No image</span>
        </div>
      )}
    </div>
    <div className="px-4 py-3 bg-white flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-gray-800 truncate">{label}</p>
        <p className="text-[10px] text-gray-400 truncate">{sublabel}</p>
      </div>
    </div>
  </div>
);

/* ── Timeline Item ── */
const TimelineItem = ({ label, date, icon, iconCls, last }) => (
  <div className="flex gap-3">
    <div className="flex flex-col items-center">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${iconCls}`}>{icon}</div>
      {!last && <div className="w-px flex-1 bg-gray-100 my-1.5 min-h-[20px]" />}
    </div>
    <div className="pb-4">
      <p className="text-sm font-semibold text-gray-800 leading-tight">{label}</p>
      <p className="text-xs text-gray-400 mt-0.5">{date}</p>
    </div>
  </div>
);
