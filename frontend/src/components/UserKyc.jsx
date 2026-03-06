import axios from "axios";
import {
  User, User2, Calendar, Globe, MapPin, IdCard, ShieldCheck,
  UploadCloud, X, CheckCircle2, AlertTriangle, XCircle,
  ArrowLeft, ArrowRight, Send, FileText, Camera, FileCheck2
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useKYC } from "../context/KycContext";
import { useNavigate } from "react-router-dom";

/* ─── Step config ─── */
const STEPS = [
  { id: 1, label: "Personal Info",  icon: User2,       desc: "Basic details"       },
  { id: 2, label: "ID Submission",  icon: IdCard,      desc: "Identity document"   },
  { id: 3, label: "Advanced KYC",   icon: ShieldCheck, desc: "Selfie & supporting" },
];

function UserKyc() {
  const { kyc } = useKYC();
  const navigate = useNavigate();

  const user  = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [countries, setCountries] = useState([]);
  const [step, setStep]           = useState(1);
  const [loading, setLoading]     = useState(false);

  /* Step 1 */
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [dob, setDob]             = useState("");
  const [country, setCountry]     = useState("");
  const [address, setAddress]     = useState("");

  /* Step 2 */
  const [docType, setDocType]         = useState("");
  const [docTypeNumber, setDocTypeNumber] = useState("");
  const [docUrl, setDocUrl]           = useState(null);
  const [preview, setPreview]         = useState(null);

  /* Step 3 */
  const [uploadUrl, setUploadUrl]           = useState(null);
  const [uploadPreview, setUploadPreview]   = useState(null);
  const [supportingDoc, setSupportingDoc]   = useState("");
  const [supportingUrl, setSupportingUrl]   = useState(null);
  const [supportingPreview, setSupportingPreview] = useState(null);

  /* Countries */
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const res = await axios.get("https://restcountries.com/v3.1/all?fields=name");
        setCountries(res.data.map(c => c.name.common).sort((a, b) => a.localeCompare(b)));
      } catch (err) { console.error(err); }
    };
    fetchCountries();
  }, []);

  /* File handlers */
  const makeFileHandler = (setFile, setPreviewFn) => (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreviewFn(f.type.startsWith("image/") ? URL.createObjectURL(f) : null);
  };

  const handleKycSubmit = async () => {
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("firstName", firstName);
      fd.append("lastName", lastName);
      fd.append("dateOfBirth", dob);
      fd.append("nationality", country);
      fd.append("address", address);
      fd.append("documentType", docType);
      fd.append("documentNumber", docTypeNumber);
      fd.append("supportingDocType", supportingDoc);
      fd.append("documentFront", docUrl);
      fd.append("selfie", uploadUrl);
      fd.append("supportingDoc", supportingUrl);
      await axios.post("http://localhost:5000/api/kyc/submitKyc", fd, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate("/user/kyc");
    } catch (err) {
      alert(err.response?.data?.message || "KYC submission failed");
    } finally {
      setLoading(false);
    }
  };

  /* ══════════════════════════════════════
      KYC STATUS SCREEN
  ══════════════════════════════════════ */
  if (kyc !== null) {
    const status = kyc.status?.toLowerCase();
    const cfg = {
      approved: {
        gradient:  "from-emerald-600 to-emerald-500",
        iconBg:    "bg-emerald-50 border-emerald-200",
        iconColor: "text-emerald-500",
        icon:      <CheckCircle2 size={36} />,
        badgeCls:  "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot:       "bg-emerald-400",
        title:     "KYC Approved",
        message:   "Your identity has been successfully verified. You now have full access to all platform features.",
      },
      pending: {
        gradient:  "from-amber-500 to-amber-400",
        iconBg:    "bg-amber-50 border-amber-200",
        iconColor: "text-amber-500",
        icon:      <AlertTriangle size={36} />,
        badgeCls:  "bg-amber-50 text-amber-700 border-amber-200",
        dot:       "bg-amber-400",
        title:     "Under Review",
        message:   "Your documents are being reviewed. This typically takes 1–2 business days.",
      },
      rejected: {
        gradient:  "from-red-600 to-red-500",
        iconBg:    "bg-red-50 border-red-200",
        iconColor: "text-red-500",
        icon:      <XCircle size={36} />,
        badgeCls:  "bg-red-50 text-red-600 border-red-200",
        dot:       "bg-red-400",
        title:     "KYC Rejected",
        message:   "Your submission was rejected. Please review the reason and resubmit.",
      },
    }[status] || {};

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl shadow-indigo-900/10 w-full max-w-lg overflow-hidden animate-fadeUp">
          {/* Gradient strip */}
          <div className={`h-2 bg-gradient-to-r ${cfg.gradient}`} />

          <div className="p-8 sm:p-10 text-center">
            <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center mx-auto mb-6 ${cfg.iconBg} ${cfg.iconColor}`}>
              {cfg.icon}
            </div>

            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border mb-4 ${cfg.badgeCls}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
              {kyc.status?.toUpperCase()}
            </span>

            <h2 className="text-2xl font-extrabold text-gray-900 mb-3">{cfg.title}</h2>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">{cfg.message}</p>

            {status === "rejected" && kyc.remarks && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700 text-left mb-6">
                <p className="font-bold mb-1 flex items-center gap-2"><AlertTriangle size={13} /> Rejection Reason</p>
                <p className="text-xs leading-relaxed">{kyc.remarks}</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {status === "approved" && (
                <button
                  onClick={() => navigate("/user/kyc/details")}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
                >
                  View KYC Details
                </button>
              )}
              {status === "rejected" && (
                <button
                  onClick={() => window.location.reload()}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
                >
                  Re-submit KYC
                </button>
              )}
              {status === "pending" && (
                <button
                  onClick={() => navigate(-1)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 font-semibold text-sm rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Go Back
                </button>
              )}
            </div>
          </div>
        </div>
        <style>{`.animate-fadeUp{animation:fadeUp .4s ease both}@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}`}</style>
      </div>
    );
  }

  /* ══════════════════════════════════════
      MULTI-STEP FORM
  ══════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">

      {/* ── Top bar ── */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-500 flex items-center justify-center transition-colors cursor-pointer shrink-0">
            <ArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-200 shrink-0">
              <ShieldCheck size={16} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">KYC Verification</h1>
              <p className="text-xs text-gray-400 mt-0.5">Complete all 3 steps to verify your identity</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* ── Stepper ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const Icon    = s.icon;
              const done    = step > s.id;
              const active  = step === s.id;
              return (
                <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300
                      ${done   ? "bg-indigo-600 border-indigo-600 shadow-lg shadow-indigo-200"  : ""}
                      ${active ? "bg-indigo-600 border-indigo-200 border-dashed shadow-lg shadow-indigo-200" : ""}
                      ${!done && !active ? "bg-gray-50 border-gray-200 border-dashed" : ""}
                    `}>
                      {done
                        ? <CheckCircle2 size={20} className="text-white" />
                        : <Icon size={18} className={active ? "text-white" : "text-gray-400"} />
                      }
                    </div>
                    <div className="text-center hidden sm:block">
                      <p className={`text-xs font-bold leading-none ${active || done ? "text-indigo-700" : "text-gray-400"}`}>{s.label}</p>
                      <p className={`text-[10px] mt-0.5 ${active || done ? "text-indigo-400" : "text-gray-300"}`}>{s.desc}</p>
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-px mx-3 sm:mx-4 border-t-2 border-dashed transition-colors duration-300
                      ${step > s.id ? "border-indigo-500" : "border-gray-200"}`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          {/* Mobile step label */}
          <p className="sm:hidden text-center text-sm font-bold text-indigo-700 mt-4">
            Step {step}: {STEPS[step - 1]?.label}
          </p>
        </div>

        {/* ══════════════════════════════════════
            STEP 1 — PERSONAL INFO
        ══════════════════════════════════════ */}
        {step === 1 && (
          <FormCard title="Personal Information" icon={<User2 size={15} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="First Name" required>
                <FieldInput icon={<User size={14} />} type="text" placeholder="John" onChange={e => setFirstName(e.target.value)} value={firstName} />
              </FormField>
              <FormField label="Last Name" required>
                <FieldInput icon={<User size={14} />} type="text" placeholder="Doe" onChange={e => setLastName(e.target.value)} value={lastName} />
              </FormField>
              <FormField label="Date of Birth" required>
                <FieldInput icon={<Calendar size={14} />} type="date" onChange={e => setDob(e.target.value)} value={dob} />
              </FormField>
              <FormField label="Nationality / Country" required>
                <div className="relative">
                  <Globe size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select country</option>
                    {countries.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="Residential Address" required>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3.5 top-3.5 text-gray-400 pointer-events-none" />
                    <textarea
                      rows={3}
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="Enter your full address"
                      className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 resize-none outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all"
                    />
                  </div>
                </FormField>
              </div>
            </div>
            <StepFooter onNext={() => setStep(2)} nextLabel="Next: ID Submission" canNext={!!firstName && !!lastName && !!dob && !!country && !!address} />
          </FormCard>
        )}

        {/* ══════════════════════════════════════
            STEP 2 — ID SUBMISSION
        ══════════════════════════════════════ */}
        {step === 2 && (
          <FormCard title="Identity Document" icon={<IdCard size={15} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Document Type" required>
                <div className="relative">
                  <IdCard size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={docType}
                    onChange={e => setDocType(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select document type</option>
                    <option>Passport</option>
                    <option>National ID</option>
                    <option>Driving License</option>
                  </select>
                </div>
              </FormField>
              <FormField label="Document Number" required>
                <FieldInput icon={<FileText size={14} />} type="text" placeholder="e.g. AB1234567" onChange={e => setDocTypeNumber(e.target.value)} value={docTypeNumber} mono />
              </FormField>

              {/* Upload zone */}
              <div className="sm:col-span-2">
                <FormField label="Upload Document Front" required>
                  <UploadZone
                    file={docUrl}
                    preview={preview}
                    onFile={makeFileHandler(setDocUrl, setPreview)}
                    onRemove={() => { setDocUrl(null); setPreview(null); }}
                    hint="Passport, National ID or Driving License (front side)"
                    icon={<FileText size={22} />}
                  />
                </FormField>
              </div>
            </div>
            <StepFooter onBack={() => setStep(1)} onNext={() => setStep(3)} nextLabel="Next: Advanced KYC" canNext={!!docType && !!docTypeNumber && !!docUrl} />
          </FormCard>
        )}

        {/* ══════════════════════════════════════
            STEP 3 — ADVANCED KYC
        ══════════════════════════════════════ */}
        {step === 3 && (
          <FormCard title="Advanced KYC" icon={<ShieldCheck size={15} />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Selfie upload */}
              <div>
                <FormField label="Upload Selfie" required>
                  <UploadZone
                    file={uploadUrl}
                    preview={uploadPreview}
                    onFile={makeFileHandler(setUploadUrl, setUploadPreview)}
                    onRemove={() => { setUploadUrl(null); setUploadPreview(null); }}
                    hint="Hold your ID next to your face"
                    icon={<Camera size={22} />}
                  />
                </FormField>
              </div>

              {/* Supporting doc */}
              <div className="space-y-4">
                <FormField label="Supporting Document Type" required>
                  <div className="relative">
                    <FileCheck2 size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    <select
                      value={supportingDoc}
                      onChange={e => setSupportingDoc(e.target.value)}
                      className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Select document type</option>
                      <option>Address Proof</option>
                      <option>Bank Statement</option>
                      <option>Utility Bill</option>
                    </select>
                  </div>
                </FormField>
                <FormField label="Upload Supporting Document" required>
                  <UploadZone
                    file={supportingUrl}
                    preview={supportingPreview}
                    onFile={makeFileHandler(setSupportingUrl, setSupportingPreview)}
                    onRemove={() => { setSupportingUrl(null); setSupportingPreview(null); }}
                    hint="Address proof, bank statement or utility bill"
                    icon={<FileCheck2 size={22} />}
                    compact
                  />
                </FormField>
              </div>
            </div>

            {/* Info tip */}
            <div className="flex items-start gap-3 bg-indigo-50 border border-indigo-100 rounded-2xl px-4 py-3.5 mt-2">
              <ShieldCheck size={14} className="text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-xs text-indigo-700 leading-relaxed">
                All documents are encrypted and stored securely. Your data is only used for identity verification purposes.
              </p>
            </div>

            <StepFooter
              onBack={() => setStep(2)}
              onNext={handleKycSubmit}
              nextLabel={loading ? "Submitting…" : "Submit KYC"}
              isSubmit
              loading={loading}
              canNext={!!uploadUrl && !!supportingDoc && !!supportingUrl}
            />
          </FormCard>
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

export default UserKyc;

/* ── Form Card ── */
const FormCard = ({ title, icon, children }) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fadeUp">
    <div className="flex items-center gap-2.5 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
      <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">{icon}</div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{title}</p>
    </div>
    <div className="p-5 sm:p-6 space-y-5">{children}</div>
  </div>
);

/* ── Form Field ── */
const FormField = ({ label, required, children }) => (
  <div>
    <label className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
      {label} {required && <span className="text-red-400 text-sm leading-none">*</span>}
    </label>
    {children}
  </div>
);

/* ── Field Input ── */
const FieldInput = ({ icon, type, placeholder, onChange, value, mono }) => (
  <div className="relative">
    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">{icon}</div>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 focus:bg-white transition-all placeholder:text-gray-300 ${mono ? "font-mono" : ""}`}
    />
  </div>
);

/* ── Upload Zone ── */
const UploadZone = ({ file, preview, onFile, onRemove, hint, icon, compact }) => (
  <div className={`relative border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition-colors duration-200
    ${file ? "border-indigo-300 bg-indigo-50/30" : "border-gray-200 hover:border-indigo-300 bg-gray-50"}
    ${compact ? "p-4 min-h-[130px]" : "p-6 min-h-[160px]"}`}
  >
    {!file ? (
      <>
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-400 mb-3">
          {icon || <UploadCloud size={22} />}
        </div>
        <label className="cursor-pointer">
          <span className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
            <UploadCloud size={14} /> Choose File
          </span>
          <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={onFile} />
        </label>
        <p className="text-[10px] text-gray-400 mt-2.5">{hint}</p>
        <p className="text-[10px] text-gray-300">PDF, JPG, PNG — max 10 MB</p>
      </>
    ) : (
      <div className="relative">
        <button
          type="button"
          onClick={onRemove}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-sm cursor-pointer z-10"
        >
          <X size={12} />
        </button>
        {preview ? (
          <img src={preview} alt="preview" className="max-h-36 mx-auto rounded-xl object-contain shadow-sm" />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center">
              <FileText size={20} className="text-indigo-500" />
            </div>
            <p className="text-sm font-semibold text-gray-700 max-w-[200px] truncate">{file.name}</p>
            <p className="text-xs text-gray-400">PDF selected</p>
          </div>
        )}
      </div>
    )}
  </div>
);

/* ── Step Footer ── */
const StepFooter = ({ onBack, onNext, nextLabel, isSubmit, loading, canNext }) => (
  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-gray-100 mt-2">
    {onBack ? (
      <button
        type="button"
        onClick={onBack}
        className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
      >
        <ArrowLeft size={14} /> Back
      </button>
    ) : <div />}

    <button
      type="button"
      onClick={onNext}
      disabled={!canNext || loading}
      className={`flex items-center justify-center gap-2 px-7 py-3 rounded-xl text-sm font-bold transition-all duration-200 cursor-pointer
        ${canNext && !loading
          ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200 hover:-translate-y-0.5"
          : "bg-gray-100 text-gray-400 cursor-not-allowed"
        }`}
    >
      {loading
        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting…</>
        : isSubmit
          ? <><Send size={14} /> {nextLabel}</>
          : <>{nextLabel} <ArrowRight size={14} /></>
      }
    </button>
  </div>
);
