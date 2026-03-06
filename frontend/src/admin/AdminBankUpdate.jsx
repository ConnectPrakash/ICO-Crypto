import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import { useParams } from "react-router-dom";
import AdminLayout from "./AdminLayout/AdminLayout";

const API_URL = import.meta.env.VITE_API_URL;

/* ── design tokens ── */
const C = {
  indigo900: "#1e1b4b", indigo700: "#4338ca", indigo600: "#4f46e5",
  indigo400: "#818cf8", indigo200: "#c7d2fe", indigo100: "#e0e7ff", indigo50: "#eef2ff",
  blue900: "#0d1b3e", blue700: "#1e40af", blue600: "#2563eb",
  blue400: "#60a5fa", blue200: "#bfdbfe", blue100: "#dbeafe", blue50: "#eff6ff",
  white: "#ffffff", gray50: "#f8fafc", gray100: "#f1f5f9",
  gray200: "#e2e8f0", gray300: "#cbd5e1", gray400: "#94a3b8",
  gray500: "#64748b", gray600: "#475569", gray700: "#334155", gray800: "#1e293b",
  success: "#16a34a", successBg: "#f0fdf4", successBorder: "#bbf7d0",
};

/* ── shared input ── */
const Field = ({ label, name, value, onChange, type = "text" }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: C.gray500 }}>
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      className="field-inp"
      style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${C.blue100}`, background: C.blue50, fontSize: 13, fontWeight: 500, color: C.gray800,  outline: "none", transition: "all .15s", boxSizing: "border-box" }}
    />
  </div>
);

/* ── section heading ── */
const Section = ({ icon, title, children }) => (
  <div style={{ marginBottom: 4 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, paddingBottom: 12, borderBottom: `1px solid ${C.blue100}` }}>
      <span style={{ width: 32, height: 32, borderRadius: 9, background: C.indigo50, border: `1px solid ${C.indigo100}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{icon}</span>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: C.gray800, margin: 0, letterSpacing: "0.01em" }}>{title}</h3>
    </div>
    {children}
  </div>
);

/* ══════════════════════════════════════════ */
export default function AdminBankUpdate() {
  const { bankId } = useParams();

  const [form, setForm] = useState({
    bankName: "", accountName: "", accountNumber: "",
    iban: "", swift: "", branch: "", country: "",
    currency: "", instructions: "", status: true,
  });
  const [fiats, setFiats]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [success, setSuccess]   = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchBank = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/admin/bank/${bankId}`);
        setForm(res.data);
        const fiatRes = await axios.get(`${API_URL}/api/fiat-live`);
        setFiats(Array.isArray(fiatRes.data) ? fiatRes.data : []);
      } catch (err) {
        console.error("Error fetching bank settings", err);
      } finally {
        setLoading(false);
      }
    };
    if (bankId) fetchBank();
  }, [bankId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      await axios.put(`${API_URL}/api/admin/bank/${bankId}`, form);
      setSuccess(true);
      setShowModal(true);
    } catch {
      alert("Failed to save bank settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.gray50 }}>
      <AdminSidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <AdminHeader />
        <main style={{ padding: 32, color: C.gray400, fontSize: 13 }}>
          Loading bank settings…
        </main>
      </div>
    </div>
  );

  return (
     <AdminLayout>


      <style>{`

        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes modalIn{ from{opacity:0;transform:scale(.96) translateY(10px)} to{opacity:1;transform:scale(1) translateY(0)} }

        .fu  { animation: fadeUp .45s cubic-bezier(.22,1,.36,1) both; }
        .fu1 { animation-delay:.06s } .fu2 { animation-delay:.12s }
        .fu3 { animation-delay:.18s } .fu4 { animation-delay:.24s }
        .fu5 { animation-delay:.30s }

        .field-inp:focus { border-color: #4f46e5 !important; background: #fff !important; box-shadow: 0 0 0 3px rgba(79,70,229,.12) !important; }
        .field-inp:hover:not(:focus) { border-color: #c7d2fe !important; }

        .field-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; padding-right: 36px !important; }
        .field-select:focus { border-color: #4f46e5 !important; background-color: #fff !important; box-shadow: 0 0 0 3px rgba(79,70,229,.12) !important; }

        .save-btn { transition: all .2s cubic-bezier(.22,1,.36,1); }
        .save-btn:hover:not(:disabled) { opacity:.88; transform:translateY(-1px); box-shadow:0 10px 28px rgba(79,70,229,.35) !important; }
        .save-btn:active { transform:translateY(0); }

        .toggle-track { transition: background .2s; }

        @media(max-width:768px) {
          .form-grid  { grid-template-columns: 1fr !important; }
          .banner-inner { flex-direction: column !important; gap: 10px !important; }
          .page-inner { padding: 16px !important; }
          .form-card  { padding: 20px 16px !important; }
        }
      `}</style>


      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        <main className="page-inner" style={{ padding: "24px 28px", flex: 1 }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>

            {/* ── BANNER ── */}
            <div className="fu fu1" style={{ borderRadius: "16px 16px 0 0", overflow: "hidden", background: `linear-gradient(to bottom right,${C.indigo900},${C.indigo700},${C.indigo600})`, padding: "28px 32px", position: "relative" }}>
              {/* dot grid */}
              <div style={{ position:"absolute",inset:0,pointerEvents:"none",backgroundImage:"radial-gradient(rgba(255,255,255,0.06) 1px,transparent 1px)",backgroundSize:"24px 24px" }} />
              {/* blob */}
              <div style={{ position:"absolute",top:-60,right:-60,width:220,height:220,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }} />

              <div className="banner-inner" style={{ position:"relative",zIndex:2,display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap" }}>
                <div style={{ display:"flex",alignItems:"center",gap:16 }}>
                  <div style={{ width:52,height:52,borderRadius:14,background:"rgba(255,255,255,0.12)",border:"1.5px solid rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0 }}>
                    🏦
                  </div>
                  <div>
                    <h1 style={{ fontSize:22,fontWeight:800,color:C.white,margin:0,lineHeight:1.2 }}>
                      Bank Configuration
                    </h1>
                    <p style={{ fontSize:13,color:C.indigo200,margin:"4px 0 0",letterSpacing:"0.04em" }}>
                      Manage company bank details for deposits & withdrawals
                    </p>
                  </div>
                </div>

                {/* status pill */}
                <div style={{ display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:999,padding:"8px 16px",flexShrink:0 }}>
                  <span style={{ width:8,height:8,borderRadius:"50%",background:form.status?"#4ade80":"#f87171",flexShrink:0 }} />
                  <span style={{ fontSize:12,fontWeight:700,color:C.white,letterSpacing:"0.08em" }}>
                    {form.status ? "ACTIVE" : "INACTIVE"}
                  </span>
                </div>
              </div>
            </div>

            {/* ── FORM CARD ── */}
            <div className="fu fu2 form-card" style={{ background:C.white,border:`1px solid ${C.blue100}`,borderRadius:"0 0 18px 18px",borderTop:"none",padding:"32px 32px",boxShadow:"0 4px 24px rgba(37,99,235,0.08)" }}>

              {success && (
                <div className="fu" style={{ marginBottom:24,padding:"12px 16px",borderRadius:10,background:C.successBg,border:`1px solid ${C.successBorder}`,color:C.success,fontSize:13,display:"flex",alignItems:"center",gap:8 }}>
                  <span>✓</span> Bank settings saved successfully.
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display:"flex",flexDirection:"column",gap:32 }}>

                {/* Bank Information */}
                <div className="fu fu3">
                  <Section icon="🏛️" title="Bank Information">
                    <div className="form-grid" style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:16 }}>
                      <Field label="Bank Name"  name="bankName" value={form.bankName}  onChange={handleChange} />
                      <Field label="Branch"     name="branch"   value={form.branch}    onChange={handleChange} />
                      <Field label="Country"    name="country"  value={form.country}   onChange={handleChange} />

                      {/* Currency select */}
                      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                        <label style={{ fontSize:12,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:C.gray500 }}>
                          Currency
                        </label>
                        <select
                          name="currency"
                          value={form.currency}
                          onChange={handleChange}
                          className="field-inp field-select"
                          style={{ width:"100%",padding:"11px 14px",borderRadius:10,border:`1.5px solid ${C.blue100}`,background:C.blue50,fontSize:13,fontWeight:500,color:C.gray800,outline:"none",cursor:"pointer",boxSizing:"border-box" }}
                        >
                          <option value="">Select Fiat Currency</option>
                          {fiats.map((fiat) => (
                            <option key={fiat._id} value={fiat.code}>{fiat.code} — {fiat.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </Section>
                </div>

                {/* Account Details */}
                <div className="fu fu3">
                  <Section icon="💳" title="Account Details">
                    <div className="form-grid" style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:16 }}>
                      <Field label="Account Name"   name="accountName"   value={form.accountName}   onChange={handleChange} />
                      <Field label="Account Number" name="accountNumber" value={form.accountNumber} onChange={handleChange} />
                      <Field label="IBAN"           name="iban"          value={form.iban}          onChange={handleChange} />
                      <Field label="SWIFT / BIC"    name="swift"         value={form.swift}         onChange={handleChange} />
                    </div>
                  </Section>
                </div>

                {/* Payment Instructions */}
                <div className="fu fu4">
                  <Section icon="📋" title="Payment Instructions">
                    <textarea
                      name="instructions"
                      value={form.instructions}
                      onChange={handleChange}
                      placeholder="Add special payment instructions for customers…"
                      rows={4}
                      style={{ width:"100%",padding:"12px 14px",borderRadius:10,border:`1.5px solid ${C.blue100}`,background:C.blue50,fontSize:13,color:C.gray800,outline:"none",resize:"vertical",transition:"all .15s",boxSizing:"border-box",lineHeight:1.7 }}
                      className="field-inp"
                    />
                  </Section>
                </div>

                {/* Status + Submit */}
                <div className="fu fu5" style={{ display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:16,paddingTop:20,borderTop:`1px solid ${C.blue100}` }}>

                  {/* toggle */}
                  <div style={{ display:"flex",alignItems:"center",gap:16 }}>
                    <div>
                      <div style={{ fontSize:13,fontWeight:700,color:C.gray800 }}>Bank Status</div>
                      <div style={{ fontSize:12,color:C.gray500,marginTop:2 }}>Enable or disable this bank for transactions</div>
                    </div>

                    <label style={{ position:"relative",display:"inline-flex",alignItems:"center",cursor:"pointer",flexShrink:0 }}>
                      <input type="checkbox" name="status" checked={form.status} onChange={handleChange} style={{ position:"absolute",opacity:0,width:0,height:0 }} />
                      <div className="toggle-track" style={{ width:46,height:26,borderRadius:999,background:form.status?C.indigo600:C.gray300,position:"relative",transition:"background .2s",flexShrink:0 }}>
                        <div style={{ position:"absolute",top:3,left:form.status?22:3,width:20,height:20,borderRadius:"50%",background:C.white,boxShadow:"0 1px 4px rgba(0,0,0,0.18)",transition:"left .2s cubic-bezier(.22,1,.36,1)" }} />
                      </div>
                    </label>
                  </div>

                  {/* submit */}
                  <button
                    type="submit"
                    disabled={saving}
                    className="save-btn"
                    style={{ padding:"12px 32px",borderRadius:12,border:"none",background:saving?C.gray300:`linear-gradient(to bottom right,${C.indigo900},${C.indigo700},${C.indigo600})`,color:saving?C.gray500:C.white,fontSize:14,fontWeight:800,letterSpacing:"0.04em",cursor:saving?"not-allowed":"pointer",boxShadow:saving?"none":"0 6px 22px rgba(79,70,229,.3)",whiteSpace:"nowrap" }}
                  >
                    {saving ? "Updating…" : "Update Changes"}
                  </button>
                </div>

              </form>
            </div>

          </div>
        </main>
      </div>

      {/* ── SUCCESS MODAL ── */}
      {showModal && (
        <div style={{ position:"fixed",inset:0,background:"rgba(30,27,75,0.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:50,backdropFilter:"blur(4px)",padding:16 }}>
          <div style={{ background:C.white,border:`1px solid ${C.indigo100}`,borderRadius:22,padding:"38px 36px",width:"100%",maxWidth:400,textAlign:"center",boxShadow:"0 24px 80px rgba(79,70,229,0.22)",animation:"modalIn .3s cubic-bezier(.22,1,.36,1) both" }}>

            <div style={{ width:64,height:64,borderRadius:"50%",background:C.successBg,border:`1px solid ${C.successBorder}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px" }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 style={{ fontSize:20,fontWeight:800,color:C.blue900,margin:"0 0 8px" }}>
              Bank Updated Successfully
            </h2>
            <p style={{ fontSize:13,color:C.gray500,margin:"0 0 26px",lineHeight:1.7 }}>
              The bank details have been updated and are now active.
            </p>

            <button
              onClick={() => setShowModal(false)}
              className="save-btn"
              style={{ width:"100%",padding:"13px",borderRadius:12,border:"none",background:`linear-gradient(to bottom right,${C.indigo900},${C.indigo700},${C.indigo600})`,color:C.white,fontSize:14,fontWeight:800,letterSpacing:"0.04em",cursor:"pointer",boxShadow:"0 6px 22px rgba(79,70,229,.28)" }}
            >
              Done
            </button>
          </div>
        </div>
      )}

    </AdminLayout>
  );
}
