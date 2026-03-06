import React, { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "./AdminLayout/AdminLayout";
import {
  Settings2, Users, Gift, TrendingUp,
  Save, Loader2, CheckCircle2, ToggleLeft,
  Percent, UserPlus, UserCheck, AlertCircle
} from "lucide-react";

function AdminSetting() {
  const [settings, setSettings] = useState({
    referralEnabled: false,
    signupBonusEnabled: false,
    signupBonusForNewUser: 0,
    signupBonusForSponsor: 0,
    tradeCommissionRate: 0,
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/admin/settings");
        if (res.data[0]) setSettings(res.data[0]);
      } catch (err) {
        console.log(err);
      } finally {
        setFetching(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings({ ...settings, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setSuccess(false);
    setError("");
    try {
      await axios.put("/api/admin/settings", settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
    } catch (err) {
      setError("Failed to update settings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .as-root { font-family: 'Plus Jakarta Sans', sans-serif; }
        .as-root * { box-sizing: border-box; }

        @keyframes as-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .as-f0 { animation: as-up .3s ease both; }
        .as-f1 { animation: as-up .3s .08s ease both; }
        .as-f2 { animation: as-up .3s .16s ease both; }
        .as-f3 { animation: as-up .3s .24s ease both; }

        /* Card */
        .as-card {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 14px;
          overflow: hidden;
        }
        .as-card-header {
          padding: 18px 22px 16px;
          border-bottom: 1px solid #f5f5f5;
          display: flex; align-items: center; gap: 12px;
        }
        .as-card-icon {
          width: 38px; height: 38px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .as-card-title {
          font-size: 14px; font-weight: 700; color: #111827; line-height: 1.2;
        }
        .as-card-sub {
          font-size: 12px; color: #9ca3af; margin-top: 2px;
        }
        .as-card-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 18px; }

        /* Toggle row */
        .as-toggle-row {
          display: flex; align-items: center; justify-content: space-between;
          gap: 16px; padding: 14px 16px; border-radius: 10px;
          border: 1px solid #f0f0f0; background: #fafafa;
          transition: border-color .15s, background .15s;
          cursor: pointer;
        }
        .as-toggle-row:hover { background: #f5f3ff; border-color: #ddd6fe; }
        .as-toggle-row.on { background: #f5f3ff; border-color: #c4b5fd; }
        .as-toggle-label { font-size: 13.5px; font-weight: 600; color: #374151; }
        .as-toggle-desc  { font-size: 12px; color: #9ca3af; margin-top: 2px; }

        /* Custom toggle */
        .as-toggle-track {
          position: relative; width: 42px; height: 23px;
          border-radius: 12px; flex-shrink: 0;
          transition: background .2s; cursor: pointer;
        }
        .as-toggle-thumb {
          position: absolute; top: 3px; left: 3px;
          width: 17px; height: 17px; border-radius: 50%; background: #fff;
          box-shadow: 0 1px 4px rgba(0,0,0,0.2);
          transition: transform .2s cubic-bezier(.4,0,.2,1);
        }

        /* Number input field */
        .as-field { display: flex; flex-direction: column; gap: 6px; }
        .as-field-label {
          font-size: 12px; font-weight: 700; color: #6b7280;
          text-transform: uppercase; letter-spacing: .06em;
          display: flex; align-items: center; gap: 5px;
        }
        .as-field-wrap {
          display: flex; align-items: center;
          border: 1px solid #e5e7eb; border-radius: 9px;
          background: #fff; overflow: hidden;
          transition: border-color .15s, box-shadow .15s;
        }
        .as-field-wrap:focus-within {
          border-color: #7c3aed;
          box-shadow: 0 0 0 3px rgba(124,58,237,0.1);
        }
        .as-field-prefix {
          padding: 0 12px; height: 42px; background: #f9fafb;
          border-right: 1px solid #e5e7eb;
          display: flex; align-items: center; justify-content: center;
          color: #9ca3af; flex-shrink: 0;
        }
        .as-input {
          flex: 1; height: 42px; padding: 0 14px; border: none; outline: none;
          font-size: 14px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; background: transparent;
        }
        .as-input::-webkit-inner-spin-button,
        .as-input::-webkit-outer-spin-button { -webkit-appearance: none; }
        .as-field-hint { font-size: 11.5px; color: #9ca3af; display: flex; align-items: center; gap: 4px; }

        /* Grid */
        .as-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 560px) { .as-grid-2 { grid-template-columns: 1fr; } }

        /* Page grid */
        .as-page-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 800px) { .as-page-grid { grid-template-columns: 1fr; } }

        /* Save btn */
        .as-save-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 11px 28px; border-radius: 9px; border: none; cursor: pointer;
          font-size: 13.5px; font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all .15s;
        }
        .as-save-btn:not(:disabled) {
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          color: #fff;
          box-shadow: 0 4px 14px rgba(124,58,237,0.3);
        }
        .as-save-btn:not(:disabled):hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(124,58,237,0.4);
        }
        .as-save-btn:disabled {
          background: #f3f4f6; color: #9ca3af; cursor: not-allowed;
        }

        @keyframes spin { to { transform: rotate(360deg); } }
        .as-spin { animation: spin .7s linear infinite; }

        /* Toast */
        @keyframes as-toast {
          0%   { opacity: 0; transform: translateY(-6px); }
          15%  { opacity: 1; transform: translateY(0); }
          85%  { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; }
        }
        .as-toast { animation: as-toast 4s ease forwards; }

        /* Skeleton */
        @keyframes shimmer {
          0% { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .as-skel {
          border-radius: 8px; height: 14px;
          background: linear-gradient(90deg,#f3f4f6 25%,#e9ebee 50%,#f3f4f6 75%);
          background-size: 400px 100%;
          animation: shimmer 1.3s infinite;
        }
      `}</style>

      <div className="as-root">

        {/* ── PAGE HEADER ── */}
        <div className="as-f0" style={{ marginBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, flexShrink: 0,
              background: "linear-gradient(135deg, #7c3aed, #a855f7)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 14px rgba(124,58,237,0.3)",
            }}>
              <Settings2 size={20} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontSize: 21, fontWeight: 800, color: "#111827", margin: 0 }}>System Settings</h1>
              <p style={{ fontSize: 13, color: "#9ca3af", margin: "4px 0 0" }}>
                Configure platform-wide rules for referrals, bonuses, and commissions.
              </p>
            </div>
          </div>
        </div>

        {/* ── FEEDBACK MESSAGES ── */}
        {success && (
          <div className="as-toast" style={{
            display: "flex", alignItems: "center", gap: 9,
            padding: "11px 16px", borderRadius: 10, marginBottom: 16,
            background: "#f0fdf4", border: "1px solid #bbf7d0",
            color: "#16a34a", fontSize: 13.5, fontWeight: 500,
          }}>
            <CheckCircle2 size={16} /> Settings saved successfully.
          </div>
        )}
        {error && (
          <div style={{
            display: "flex", alignItems: "center", gap: 9,
            padding: "11px 16px", borderRadius: 10, marginBottom: 16,
            background: "#fef2f2", border: "1px solid #fecaca",
            color: "#dc2626", fontSize: 13.5, fontWeight: 500,
          }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {fetching ? (
          /* ── SKELETON ── */
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[1, 2].map(i => (
              <div key={i} className="as-card">
                <div className="as-card-header">
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: "#f3f4f6" }} />
                  <div style={{ flex: 1 }}>
                    <div className="as-skel" style={{ width: "40%", marginBottom: 6 }} />
                    <div className="as-skel" style={{ width: "60%", height: 10 }} />
                  </div>
                </div>
                <div className="as-card-body">
                  <div className="as-skel" style={{ height: 50, borderRadius: 10 }} />
                  <div className="as-skel" style={{ height: 50, borderRadius: 10 }} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* ── ROW 1: two cards side by side ── */}
            <div className="as-page-grid as-f1">

              {/* REFERRAL CARD */}
              <div className="as-card">
                <div className="as-card-header">
                  <div className="as-card-icon" style={{ background: "#f5f3ff" }}>
                    <Users size={18} color="#7c3aed" />
                  </div>
                  <div>
                    <div className="as-card-title">Referral System</div>
                    <div className="as-card-sub">Invite & earn reward program</div>
                  </div>
                </div>
                <div className="as-card-body">
                  <ToggleRow
                    name="referralEnabled"
                    checked={settings.referralEnabled}
                    onChange={handleChange}
                    label="Enable Referral System"
                    desc="Allow users to refer others and earn rewards"
                  />
                </div>
              </div>

              {/* SIGNUP BONUS TOGGLE CARD */}
              <div className="as-card">
                <div className="as-card-header">
                  <div className="as-card-icon" style={{ background: "#fff7ed" }}>
                    <Gift size={18} color="#f97316" />
                  </div>
                  <div>
                    <div className="as-card-title">Signup Bonus</div>
                    <div className="as-card-sub">New user & sponsor incentives</div>
                  </div>
                </div>
                <div className="as-card-body">
                  <ToggleRow
                    name="signupBonusEnabled"
                    checked={settings.signupBonusEnabled}
                    onChange={handleChange}
                    label="Enable Signup Bonus"
                    desc="Award tokens when a new user registers"
                  />
                </div>
              </div>
            </div>

            {/* ── BONUS AMOUNTS CARD ── */}
            <div className="as-card as-f2">
              <div className="as-card-header">
                <div className="as-card-icon" style={{ background: "#fff7ed" }}>
                  <Gift size={18} color="#f97316" />
                </div>
                <div>
                  <div className="as-card-title">Bonus Amounts</div>
                  <div className="as-card-sub">Token amounts awarded on signup events</div>
                </div>
              </div>
              <div className="as-card-body">
                <div className="as-grid-2">
                  <NumberField
                    label="New User Bonus"
                    icon={<UserPlus size={13} />}
                    name="signupBonusForNewUser"
                    value={settings.signupBonusForNewUser}
                    onChange={handleChange}
                    prefix="TKN"
                    hint="Tokens awarded to the new registrant"
                  />
                  <NumberField
                    label="Sponsor Bonus"
                    icon={<UserCheck size={13} />}
                    name="signupBonusForSponsor"
                    value={settings.signupBonusForSponsor}
                    onChange={handleChange}
                    prefix="TKN"
                    hint="Tokens awarded to the referring user"
                  />
                </div>
              </div>
            </div>

            {/* ── COMMISSION CARD ── */}
            <div className="as-card as-f3">
              <div className="as-card-header">
                <div className="as-card-icon" style={{ background: "#f0fdf4" }}>
                  <TrendingUp size={18} color="#16a34a" />
                </div>
                <div>
                  <div className="as-card-title">Trade Commission</div>
                  <div className="as-card-sub">Fee structure for platform trades</div>
                </div>
              </div>
              <div className="as-card-body">
                <div style={{ maxWidth: 360 }}>
                  <NumberField
                    label="Commission Rate"
                    icon={<Percent size={13} />}
                    name="tradeCommissionRate"
                    value={settings.tradeCommissionRate}
                    onChange={handleChange}
                    step="0.01"
                    prefix="%"
                    hint="Enter as decimal — e.g. 0.20 equals 20%"
                  />
                </div>

                {/* Live preview */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "12px 16px", borderRadius: 10,
                  background: "#f9fafb", border: "1px solid #e5e7eb",
                  maxWidth: 360,
                }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e", flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: "#6b7280" }}>Effective rate:</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginLeft: "auto" }}>
                    {(parseFloat(settings.tradeCommissionRate || 0) * 100).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            {/* ── SAVE BAR ── */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexWrap: "wrap", gap: 12,
              padding: "16px 20px", borderRadius: 14,
              background: "#fff", border: "1px solid #f0f0f0",
            }}>
              <div style={{ fontSize: 13, color: "#9ca3af" }}>
                Changes apply immediately across the platform.
              </div>
              <button
                className="as-save-btn"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading
                  ? <><Loader2 size={15} className="as-spin" /> Saving…</>
                  : <><Save size={15} /> Save Settings</>
                }
              </button>
            </div>

          </div>
        )}
      </div>
    </AdminLayout>
  );
}

/* ── Toggle Row ── */
function ToggleRow({ name, checked, onChange, label, desc }) {
  const handleClick = () => {
    onChange({ target: { name, type: "checkbox", checked: !checked } });
  };
  return (
    <div className={`as-toggle-row${checked ? " on" : ""}`} onClick={handleClick}>
      <div>
        <div className="as-toggle-label">{label}</div>
        <div className="as-toggle-desc">{desc}</div>
      </div>
      <div
        className="as-toggle-track"
        style={{ background: checked ? "#7c3aed" : "#e5e7eb" }}
      >
        <input
          type="checkbox" name={name} checked={checked}
          onChange={onChange}
          style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
        />
        <div className="as-toggle-thumb" style={{ transform: checked ? "translateX(19px)" : "translateX(0)" }} />
      </div>
    </div>
  );
}

/* ── Number Field ── */
function NumberField({ label, icon, name, value, onChange, prefix, hint, step = "1" }) {
  return (
    <div className="as-field">
      <label className="as-field-label">{icon}{label}</label>
      <div className="as-field-wrap">
        <div className="as-field-prefix">
          <span style={{ fontSize: 11, fontWeight: 700 }}>{prefix}</span>
        </div>
        <input
          className="as-input"
          type="number"
          step={step}
          name={name}
          value={value}
          onChange={onChange}
        />
      </div>
      {hint && (
        <div className="as-field-hint">
          <AlertCircle size={11} color="#9ca3af" />
          {hint}
        </div>
      )}
    </div>
  );
}

export default AdminSetting;
