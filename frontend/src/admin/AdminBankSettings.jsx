import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "./AdminLayout/AdminLayout";
import {
  Building2, CreditCard, FileText, ToggleLeft, ToggleRight,
  Save, CheckCircle2, Loader2, ChevronRight, Landmark, Globe,
  Hash, User, BadgeCheck, ArrowLeftRight, StickyNote, AlertCircle
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminBankSettings() {
  const [form, setForm] = useState({
    bankName: "", accountName: "", accountNumber: "",
    iban: "", swift: "", branch: "", country: "",
    currency: "", instructions: "", status: true,
  });

  const [fiats, setFiats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState("bank");

  useEffect(() => {
    const fetchBank = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/admin/bank`);
        if (res.data) setForm(res.data);
        const fiatRes = await axios.get(`${API_URL}/api/fiat-live`);
        if (fiatRes.data) setFiats(fiatRes.data);
      } catch (err) {
        console.error("Error fetching bank settings", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBank();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      await axios.post(`${API_URL}/api/admin/bank`, form);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      alert("Failed to save bank settings");
    } finally {
      setSaving(false);
    }
  };

  const SECTIONS = [
    { id: "bank", label: "Bank Info", icon: Landmark },
    { id: "account", label: "Account Details", icon: CreditCard },
    { id: "instructions", label: "Instructions", icon: FileText },
    { id: "status", label: "Status", icon: BadgeCheck },
  ];

  return (
    <AdminLayout>
      <style>{`



        /* Page fade in */
        @keyframes bk-up {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .bk-fadein { animation: bk-up .35s ease both; }
        .bk-fadein-1 { animation: bk-up .35s .06s ease both; }
        .bk-fadein-2 { animation: bk-up .35s .12s ease both; }
        .bk-fadein-3 { animation: bk-up .35s .18s ease both; }
        .bk-fadein-4 { animation: bk-up .35s .24s ease both; }

        /* Card */
        .bk-card {
          background: #161b27;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          overflow: hidden;
        }

        /* Section tab */
        .bk-tab {
          display: flex; align-items: center; gap: 9px;
          padding: 10px 14px; border-radius: 8px; cursor: pointer;
          font-size: 13px; font-weight: 500; color: #6b7280;
          transition: all .15s; border: 1px solid transparent;
          background: none; width: 100%; text-align: left;
          white-space: nowrap;
        }
        .bk-tab:hover { color: #e5e7eb; background: rgba(255,255,255,0.04); }
        .bk-tab.active {
          color: #c4b5fd; font-weight: 600;
          background: rgba(139,92,246,0.12);
          border-color: rgba(139,92,246,0.25);
        }
        .bk-tab.active .bk-tab-icon { color: #a78bfa; }
        .bk-tab-icon { color: #4b5563; transition: color .15s; }

        /* Input base */
        .bk-input {
          width: 100%; padding: 11px 14px;
          background: #0f1117;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 9px;
          font-size: 13.5px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #e5e7eb;
          outline: none;
          transition: border-color .15s, box-shadow .15s;
        }
        .bk-input::placeholder { color: #374151; }
        .bk-input:focus {
          border-color: rgba(139,92,246,0.5);
          box-shadow: 0 0 0 3px rgba(139,92,246,0.1);
        }
        .bk-input:hover:not(:focus) { border-color: rgba(255,255,255,0.15); }

        /* Label */
        .bk-label {
          display: flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 600;
          color: #9ca3af; margin-bottom: 7px;
          letter-spacing: .02em; text-transform: uppercase;
        }

        /* Section heading */
        .bk-section-heading {
          font-size: 15px; font-weight: 700;
          color: #f1f0f5; margin-bottom: 6px;
        }
        .bk-section-sub {
          font-size: 12.5px; color: #4b5563; margin-bottom: 22px;
        }

        /* Toggle */
        .bk-toggle-track {
          position: relative; width: 44px; height: 24px;
          border-radius: 12px; cursor: pointer;
          transition: background .2s;
          flex-shrink: 0;
        }
        .bk-toggle-thumb {
          position: absolute; top: 3px; left: 3px;
          width: 18px; height: 18px; border-radius: 50%;
          background: #fff;
          transition: transform .2s cubic-bezier(.4,0,.2,1);
          box-shadow: 0 1px 4px rgba(0,0,0,0.3);
        }

        /* Save btn */
        .bk-save-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 28px; border-radius: 9px; border: none; cursor: pointer;
          font-size: 13.5px; font-weight: 600;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all .15s;
        }
        .bk-save-btn:not(:disabled) {
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          color: #fff;
          box-shadow: 0 4px 14px rgba(124,58,237,0.35);
        }
        .bk-save-btn:not(:disabled):hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(124,58,237,0.45);
        }
        .bk-save-btn:not(:disabled):active { transform: translateY(0); }
        .bk-save-btn:disabled {
          background: rgba(255,255,255,0.06);
          color: #4b5563; cursor: not-allowed;
        }

        /* Success toast */
        @keyframes bk-toast {
          0%   { opacity: 0; transform: translateY(-8px); }
          15%  { opacity: 1; transform: translateY(0); }
          85%  { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-8px); }
        }
        .bk-toast {
          animation: bk-toast 4s ease forwards;
        }

        /* Divider */
        .bk-divider { height: 1px; background: rgba(255,255,255,0.06); margin: 24px 0; }

        /* Stat chip */
        .bk-chip {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 10px; border-radius: 20px;
          font-size: 11px; font-weight: 600;
        }

        /* Loading spinner */
        @keyframes bk-spin { to { transform: rotate(360deg); } }
        .bk-spin { animation: bk-spin .8s linear infinite; }

        /* Responsive grid */
        .bk-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        @media (max-width: 640px) {
          .bk-grid-2 { grid-template-columns: 1fr; }
        }

        /* Tabs row on mobile */
        .bk-tabs-col {
          display: flex; flex-direction: column; gap: 2px;
          min-width: 160px;
        }
        @media (max-width: 768px) {
          .bk-tabs-col {
            flex-direction: row; min-width: unset;
            overflow-x: auto; padding-bottom: 4px; gap: 6px;
          }
          .bk-tabs-col::-webkit-scrollbar { display: none; }
          .bk-tab { flex-shrink: 0; }
        }

        /* Layout split */
        .bk-layout {
          display: flex; gap: 24px; align-items: flex-start;
        }
        @media (max-width: 768px) {
          .bk-layout { flex-direction: column; }
        }

        /* Content panel */
        .bk-panel { flex: 1; min-width: 0; }

        /* Header banner */
        .bk-banner {
          position: relative; overflow: hidden;
          border-radius: 14px; padding: 28px 32px;
          background: #161b27;
          border: 1px solid rgba(255,255,255,0.07);
          margin-bottom: 20px;
        }
        .bk-banner-bg {
          position: absolute; inset: 0; pointer-events: none;
        }

        @media (max-width: 640px) {
          .bk-banner { padding: 20px; }
        }
      `}</style>

      <div className="bk-root" style={{ padding: "0 0 40px" }}>

        {/* ── BANNER ── */}
        <div className="bk-banner bk-fadein">
          {/* Background decoration */}
          <div className="bk-banner-bg">
            <svg width="100%" height="100%" viewBox="0 0 800 160" preserveAspectRatio="xMaxYMid slice">
              <defs>
                <radialGradient id="bg1" cx="80%" cy="50%" r="40%">
                  <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="800" height="160" fill="url(#bg1)" />
              <circle cx="720" cy="20" r="80" fill="none" stroke="rgba(139,92,246,0.08)" strokeWidth="1" />
              <circle cx="720" cy="20" r="130" fill="none" stroke="rgba(139,92,246,0.05)" strokeWidth="1" />
            </svg>
          </div>

          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div style={{
              width: 48, height: 48, borderRadius: 12, flexShrink: 0,
              background: "linear-gradient(135deg, #5b21b6, #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 16px rgba(124,58,237,0.4)",
            }}>
              <Building2 size={22} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 800, color: "#f1f0f5", margin: 0, lineHeight: 1.2 }}>
                Bank Configuration
              </h1>
              <p style={{ fontSize: 13, color: "#6b7280", margin: "5px 0 0" }}>
                Manage your company's bank details used for deposits and withdrawals.
              </p>
            </div>

            {/* Status chip */}
            <div style={{ marginLeft: "auto" }}>
              <span className="bk-chip" style={{
                background: form.status ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
                color: form.status ? "#4ade80" : "#f87171",
                border: `1px solid ${form.status ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`,
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: form.status ? "#22c55e" : "#ef4444",
                  boxShadow: form.status ? "0 0 6px #22c55e" : "none",
                  display: "inline-block"
                }} />
                {form.status ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>

        {/* ── SUCCESS TOAST ── */}
        {success && (
          <div className="bk-toast" style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "12px 18px", borderRadius: 10, marginBottom: 16,
            background: "rgba(34,197,94,0.1)",
            border: "1px solid rgba(34,197,94,0.25)",
            color: "#4ade80", fontSize: 13.5, fontWeight: 500,
          }}>
            <CheckCircle2 size={16} />
            Bank settings saved successfully.
          </div>
        )}

        {/* ── MAIN LAYOUT ── */}
        <form onSubmit={handleSubmit}>
          <div className="bk-layout">

            {/* ── LEFT: SECTION TABS ── */}
            <div className="bk-tabs-col bk-fadein-1">
              {SECTIONS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`bk-tab${activeSection === id ? " active" : ""}`}
                  onClick={() => setActiveSection(id)}
                >
                  <Icon size={15} className="bk-tab-icon" />
                  <span>{label}</span>
                  {activeSection === id && (
                    <ChevronRight size={13} style={{ marginLeft: "auto", color: "#7c3aed" }} />
                  )}
                </button>
              ))}
            </div>

            {/* ── RIGHT: CONTENT PANEL ── */}
            <div className="bk-panel">

              {/* Bank Info */}
              {activeSection === "bank" && (
                <div className="bk-card bk-fadein-2" style={{ padding: "28px 28px 32px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <Landmark size={18} color="#7c3aed" />
                    <div className="bk-section-heading">Bank Information</div>
                  </div>
                  <div className="bk-section-sub">Core details about the financial institution.</div>

                  <div className="bk-grid-2">
                    <FieldInput label="Bank Name" name="bankName" value={form.bankName} onChange={handleChange} icon={<Building2 size={13} />} placeholder="e.g. HDFC Bank" />
                    <FieldInput label="Branch" name="branch" value={form.branch} onChange={handleChange} icon={<Hash size={13} />} placeholder="e.g. Main Branch" />
                    <FieldInput label="Country" name="country" value={form.country} onChange={handleChange} icon={<Globe size={13} />} placeholder="e.g. India" />

                    {/* Currency select */}
                    <div>
                      <label className="bk-label">
                        <ArrowLeftRight size={13} />
                        Currency
                      </label>
                      <select
                        name="currency"
                        value={form.currency}
                        onChange={handleChange}
                        className="bk-input"
                        style={{ appearance: "none", cursor: "pointer" }}
                      >
                        <option value="" style={{ background: "#0f1117" }}>Select Fiat Currency</option>
                        {fiats.map((fiat) => (
                          <option key={fiat._id} value={fiat.code} style={{ background: "#0f1117" }}>
                            {fiat.code} — {fiat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <SectionFooter onNext={() => setActiveSection("account")} nextLabel="Account Details" />
                </div>
              )}

              {/* Account Details */}
              {activeSection === "account" && (
                <div className="bk-card bk-fadein-2" style={{ padding: "28px 28px 32px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <CreditCard size={18} color="#7c3aed" />
                    <div className="bk-section-heading">Account Details</div>
                  </div>
                  <div className="bk-section-sub">Beneficiary and routing information for wire transfers.</div>

                  <div className="bk-grid-2">
                    <FieldInput label="Account Name" name="accountName" value={form.accountName} onChange={handleChange} icon={<User size={13} />} placeholder="Registered account name" />
                    <FieldInput label="Account Number" name="accountNumber" value={form.accountNumber} onChange={handleChange} icon={<Hash size={13} />} placeholder="e.g. 001234567890" />
                    <FieldInput label="IBAN" name="iban" value={form.iban} onChange={handleChange} icon={<CreditCard size={13} />} placeholder="e.g. GB29NWBK60161331926819" />
                    <FieldInput label="SWIFT / BIC" name="swift" value={form.swift} onChange={handleChange} icon={<ArrowLeftRight size={13} />} placeholder="e.g. HDFCINBB" />
                  </div>

                  <SectionFooter onNext={() => setActiveSection("instructions")} nextLabel="Instructions" />
                </div>
              )}

              {/* Instructions */}
              {activeSection === "instructions" && (
                <div className="bk-card bk-fadein-2" style={{ padding: "28px 28px 32px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <FileText size={18} color="#7c3aed" />
                    <div className="bk-section-heading">Payment Instructions</div>
                  </div>
                  <div className="bk-section-sub">Notes shown to users when making a bank transfer.</div>

                  <label className="bk-label">
                    <StickyNote size={13} />
                    Special Instructions
                  </label>
                  <textarea
                    name="instructions"
                    value={form.instructions}
                    onChange={handleChange}
                    placeholder="Add any special payment instructions, transfer notes, or reference format requirements..."
                    className="bk-input"
                    rows={6}
                    style={{ resize: "vertical", lineHeight: 1.6 }}
                  />
                  <p style={{ fontSize: 11.5, color: "#4b5563", marginTop: 8, display: "flex", alignItems: "center", gap: 5 }}>
                    <AlertCircle size={11} /> These instructions will be visible to users during the deposit process.
                  </p>

                  <SectionFooter onNext={() => setActiveSection("status")} nextLabel="Status" />
                </div>
              )}

              {/* Status */}
              {activeSection === "status" && (
                <div className="bk-card bk-fadein-2" style={{ padding: "28px 28px 32px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <BadgeCheck size={18} color="#7c3aed" />
                    <div className="bk-section-heading">Bank Status</div>
                  </div>
                  <div className="bk-section-sub">Control whether this bank account is available for transactions.</div>

                  {/* Toggle card */}
                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "18px 20px", borderRadius: 10,
                    background: "#0f1117",
                    border: `1px solid ${form.status ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.07)"}`,
                    gap: 16, flexWrap: "wrap",
                  }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#e5e7eb", marginBottom: 4 }}>
                        {form.status ? "Bank is Active" : "Bank is Inactive"}
                      </div>
                      <div style={{ fontSize: 12.5, color: "#6b7280" }}>
                        {form.status
                          ? "Users can currently deposit and withdraw using this bank."
                          : "This bank is hidden from users and cannot process transactions."}
                      </div>
                    </div>

                    {/* Custom toggle */}
                    <div
                      className="bk-toggle-track"
                      style={{ background: form.status ? "#7c3aed" : "rgba(255,255,255,0.1)" }}
                      onClick={() => setForm(f => ({ ...f, status: !f.status }))}
                    >
                      <input
                        type="checkbox" name="status"
                        checked={form.status} onChange={handleChange}
                        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
                      />
                      <div className="bk-toggle-thumb" style={{
                        transform: form.status ? "translateX(20px)" : "translateX(0)"
                      }} />
                    </div>
                  </div>

                  {/* Summary of filled fields */}
                  <div className="bk-divider" />
                  <div style={{ fontSize: 12.5, color: "#6b7280", marginBottom: 16 }}>Review before saving:</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px" }}>
                    {[
                      ["Bank Name", form.bankName],
                      ["Account Name", form.accountName],
                      ["IBAN", form.iban],
                      ["SWIFT", form.swift],
                      ["Currency", form.currency],
                      ["Country", form.country],
                    ].map(([key, val]) => (
                      <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 12, color: "#4b5563" }}>{key}</span>
                        <span style={{
                          fontSize: 12, color: val ? "#c4b5fd" : "#374151",
                          fontWeight: val ? 600 : 400, textAlign: "right", maxWidth: 120,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
                        }}>
                          {val || "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── SAVE BUTTON ── */}
              <div className="bk-fadein-3" style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                <button type="submit" disabled={saving} className="bk-save-btn">
                  {saving
                    ? <><Loader2 size={15} className="bk-spin" /> Saving…</>
                    : <><Save size={15} /> Save Changes</>
                  }
                </button>
                {success && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "#4ade80" }}>
                    <CheckCircle2 size={14} /> Saved successfully
                  </div>
                )}
              </div>

            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

/* ── Field Input ── */
function FieldInput({ label, icon, ...props }) {
  return (
    <div>
      <label className="bk-label">{icon}{label}</label>
      <input className="bk-input" {...props} />
    </div>
  );
}

/* ── Section Footer (Next button) ── */
function SectionFooter({ onNext, nextLabel }) {
  return (
    <div style={{ marginTop: 28, paddingTop: 18, borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "flex-end" }}>
      <button
        type="button"
        onClick={onNext}
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "8px 18px", borderRadius: 8, border: "1px solid rgba(139,92,246,0.3)",
          background: "rgba(139,92,246,0.08)", color: "#a78bfa",
          fontSize: 13, fontWeight: 600, cursor: "pointer",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          transition: "all .15s",
        }}
        onMouseEnter={e => e.currentTarget.style.background = "rgba(139,92,246,0.15)"}
        onMouseLeave={e => e.currentTarget.style.background = "rgba(139,92,246,0.08)"}
      >
        Next: {nextLabel} <ChevronRight size={13} />
      </button>
    </div>
  );
}
