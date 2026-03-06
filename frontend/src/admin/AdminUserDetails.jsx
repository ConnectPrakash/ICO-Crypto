import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import AdminLayout from "./AdminLayout/AdminLayout";
import Swal from "sweetalert2";
import {
  User, ShieldCheck, Wallet, ArrowLeft,
  ArrowDownCircle, ArrowUpCircle, ChevronDown,
  CheckCircle2, XCircle, Clock, Mail, Phone,
  Globe, Calendar, Hash, FileText, Camera,
  Loader2, CreditCard, Coins
} from "lucide-react";

function AdminUserDetails() {
  const [activeTab, setActiveTab]         = useState("user");
  const [userData, setUserData]           = useState({});
  const [kycData, setKycData]             = useState({});
  const [userBalance, setUserBalance]     = useState([]);
  const [assets, setAssets]               = useState([]);
  const [selectedDeposit, setSelectedDeposit]   = useState(null);
  const [selectedWithdraw, setSelectedWithdraw] = useState(null);
  const [withdrawAmount, setWithdrawAmount]     = useState("");
  const [depositAmount, setDepositAmount]       = useState("");
  const [depositLoading, setDepositLoading]     = useState(false);
  const [withdrawLoading, setWithdrawLoading]   = useState(false);
  const [pageLoading, setPageLoading]           = useState(true);

  const { userId } = useParams();
  const navigate   = useNavigate();
  const token      = localStorage.getItem("adminToken");

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [userRes, kycRes, balRes, assetRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/auth/singleUser/${userId}`),
          axios.get(`http://localhost:5000/api/kyc/getSingleKyc/${userId}`),
          axios.get(`http://localhost:5000/api/balance/balances/${userId}`),
          axios.get("http://localhost:5000/api/admin/assets", { headers: { Authorization: `Bearer ${token}` } }),
        ]);
        setUserData(userRes?.data || {});
        setKycData(kycRes?.data || {});
        setUserBalance(balRes?.data?.data || []);
        setAssets(assetRes?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setPageLoading(false);
      }
    };
    fetchAll();
  }, [userId]);

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!selectedDeposit || !depositAmount) return;
    setDepositLoading(true);
    try {
      const { data } = await axios.post(`http://localhost:5000/api/admin/deposits/${userId}`, {
        cryptoId: selectedDeposit?.name,
        cryptoName: selectedDeposit?.name,
        symbol: selectedDeposit?.symbol,
        image: selectedDeposit?.image,
        amount: depositAmount,
      });
      Swal.fire({ icon: "success", title: data?.message, text: "Deposit completed successfully." });
      setDepositAmount(""); setSelectedDeposit(null);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Deposit Failed", text: err?.response?.data?.message || "Something went wrong." });
    } finally { setDepositLoading(false); }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!selectedWithdraw || !withdrawAmount) return;
    setWithdrawLoading(true);
    try {
      const { data } = await axios.post(`http://localhost:5000/api/withdraw/admin/${userId}`, {
        symbol: selectedWithdraw?.symbol,
        amount: withdrawAmount,
      });
      Swal.fire({
        icon: "success", title: "Withdrawal Successful",
        html: `<b>${withdrawAmount} ${selectedWithdraw?.symbol}</b> withdrawn successfully.`,
        confirmButtonColor: "#7c3aed", timer: 3000, showConfirmButton: false,
      });
      setWithdrawAmount(""); setSelectedWithdraw(null);
    } catch (err) {
      Swal.fire({ icon: "error", title: "Withdrawal Failed", text: err?.response?.data?.message || "Something went wrong." });
    } finally { setWithdrawLoading(false); }
  };

  const TABS = [
    { id: "user",    label: "Personal Details", icon: User },
    { id: "kyc",     label: "KYC",              icon: ShieldCheck },
    { id: "balance", label: "Balance",           icon: Wallet },
  ];

  const kycStatusColor = {
    approved: { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0", icon: <CheckCircle2 size={13} /> },
    rejected: { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", icon: <XCircle size={13} /> },
    pending:  { bg: "#fefce8", color: "#ca8a04", border: "#fde68a", icon: <Clock size={13} /> },
  };
  const kycStyle = kycStatusColor[kycData?.status] || kycStatusColor["pending"];

  return (
    <AdminLayout>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .ud-root { font-family: 'Plus Jakarta Sans', sans-serif; }
        .ud-root * { box-sizing: border-box; }

        @keyframes ud-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ud-f0 { animation: ud-up .3s ease both; }
        .ud-f1 { animation: ud-up .3s .07s ease both; }
        .ud-f2 { animation: ud-up .3s .14s ease both; }

        /* Card */
        .ud-card {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 14px;
          overflow: hidden;
        }

        /* Profile header */
        .ud-profile-bar {
          padding: 20px 24px;
          border-bottom: 1px solid #f0f0f0;
          display: flex; align-items: center; gap: 16px;
          flex-wrap: wrap;
        }
        .ud-avatar {
          width: 58px; height: 58px; border-radius: 14px;
          object-fit: cover; flex-shrink: 0;
          border: 2px solid #f0f0f0;
        }
        .ud-avatar-fallback {
          width: 58px; height: 58px; border-radius: 14px; flex-shrink: 0;
          background: linear-gradient(135deg, #6d28d9, #a855f7);
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; font-weight: 800; color: #fff;
        }
        .ud-user-name { font-size: 17px; font-weight: 800; color: #111827; }
        .ud-user-email { font-size: 13px; color: #9ca3af; margin-top: 3px; }
        .ud-kyc-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 20px;
          font-size: 11.5px; font-weight: 700; margin-top: 5px;
        }

        /* Tabs */
        .ud-tabs {
          display: flex; gap: 0;
          border-bottom: 1px solid #f0f0f0;
          overflow-x: auto; padding: 0 20px;
        }
        .ud-tabs::-webkit-scrollbar { display: none; }
        .ud-tab {
          display: flex; align-items: center; gap: 7px;
          padding: 14px 16px; font-size: 13px; font-weight: 600;
          color: #9ca3af; border-bottom: 2px solid transparent;
          cursor: pointer; white-space: nowrap; background: none; border-left: none; border-right: none; border-top: none;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: color .15s, border-color .15s;
        }
        .ud-tab:hover { color: #374151; }
        .ud-tab.active { color: #7c3aed; border-bottom-color: #7c3aed; }

        /* Tab content */
        .ud-tab-body { padding: 24px; }

        /* Section heading */
        .ud-section-heading {
          font-size: 13px; font-weight: 700; color: #374151;
          text-transform: uppercase; letter-spacing: .07em;
          margin-bottom: 16px; display: flex; align-items: center; gap: 7px;
        }

        /* Read-only field */
        .ud-field { display: flex; flex-direction: column; gap: 5px; }
        .ud-field-label {
          font-size: 11px; font-weight: 700; color: #9ca3af;
          text-transform: uppercase; letter-spacing: .07em;
          display: flex; align-items: center; gap: 5px;
        }
        .ud-field-val {
          padding: 9px 12px; border-radius: 8px;
          background: #f9fafb; border: 1px solid #f0f0f0;
          font-size: 13.5px; color: #111827; font-weight: 500;
        }
        .ud-field-val.empty { color: #9ca3af; font-style: italic; }

        /* Grid */
        .ud-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        @media (max-width: 600px) { .ud-grid-2 { grid-template-columns: 1fr; } }
        .ud-grid-3 { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
        @media (max-width: 700px) { .ud-grid-3 { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 450px) { .ud-grid-3 { grid-template-columns: 1fr; } }
        .ud-grid-action { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 700px) { .ud-grid-action { grid-template-columns: 1fr; } }

        /* Divider */
        .ud-divider { height: 1px; background: #f5f5f5; margin: 20px 0; }

        /* KYC image */
        .ud-kyc-img {
          width: 100%; height: 130px; object-fit: cover;
          border-radius: 9px; border: 1px solid #f0f0f0;
          background: #f9fafb;
        }
        .ud-kyc-img-label {
          font-size: 11px; font-weight: 700; color: #9ca3af;
          text-transform: uppercase; letter-spacing: .07em;
          margin-bottom: 6px; display: flex; align-items: center; gap: 5px;
        }

        /* Balance card */
        .ud-bal-card {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 16px; border-radius: 10px;
          border: 1px solid #f0f0f0; background: #fff;
          transition: box-shadow .15s, transform .15s;
        }
        .ud-bal-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); transform: translateY(-1px); }
        .ud-bal-img {
          width: 40px; height: 40px; border-radius: 10px; object-fit: cover; flex-shrink: 0;
        }
        .ud-bal-name { font-size: 13px; font-weight: 700; color: #111827; }
        .ud-bal-sym  { font-size: 11.5px; color: #9ca3af; margin-top: 1px; }
        .ud-bal-amt  { margin-left: auto; font-size: 14px; font-weight: 800; color: #7c3aed; }

        /* Action card */
        .ud-action-card {
          border: 1px solid #f0f0f0; border-radius: 12px; overflow: hidden;
        }
        .ud-action-header {
          padding: 14px 18px; border-bottom: 1px solid #f0f0f0;
          display: flex; align-items: center; gap: 9px;
          font-size: 13.5px; font-weight: 700; color: #111827;
        }
        .ud-action-body { padding: 18px; display: flex; flex-direction: column; gap: 12px; }

        /* Input */
        .ud-input {
          width: 100%; padding: 10px 14px;
          border: 1px solid #e5e7eb; border-radius: 9px;
          font-size: 13.5px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; outline: none; background: #fff;
          transition: border-color .15s, box-shadow .15s;
        }
        .ud-input:focus { border-color: #7c3aed; box-shadow: 0 0 0 3px rgba(124,58,237,0.08); }
        .ud-input::placeholder { color: #9ca3af; }
        .ud-input::-webkit-inner-spin-button { -webkit-appearance: none; }

        /* Action btn */
        .ud-action-btn {
          width: 100%; padding: 10px 14px; border-radius: 9px; border: none; cursor: pointer;
          font-size: 13.5px; font-weight: 700; font-family: 'Plus Jakarta Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 7px;
          transition: all .15s;
        }
        .ud-deposit-btn { background: linear-gradient(135deg, #7c3aed, #a855f7); color: #fff; box-shadow: 0 3px 10px rgba(124,58,237,0.25); }
        .ud-deposit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(124,58,237,0.35); }
        .ud-withdraw-btn { background: linear-gradient(135deg, #dc2626, #ef4444); color: #fff; box-shadow: 0 3px 10px rgba(220,38,38,0.2); }
        .ud-withdraw-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 5px 16px rgba(220,38,38,0.3); }
        .ud-action-btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        /* Dropdown */
        .ud-dropdown { position: relative; }
        .ud-dd-trigger {
          width: 100%; padding: 10px 14px; border-radius: 9px;
          border: 1px solid #e5e7eb; background: #fff; cursor: pointer;
          display: flex; align-items: center; gap: 9px;
          font-size: 13.5px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; transition: border-color .15s;
        }
        .ud-dd-trigger:hover { border-color: #7c3aed; }
        .ud-dd-placeholder { color: #9ca3af; }
        .ud-dd-arrow { margin-left: auto; color: #9ca3af; flex-shrink: 0; }
        .ud-dd-menu {
          position: absolute; top: calc(100% + 5px); left: 0; right: 0; z-index: 20;
          background: #fff; border: 1px solid #e5e7eb; border-radius: 10px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.1); max-height: 220px; overflow-y: auto;
          animation: ud-up .15s ease;
        }
        .ud-dd-menu::-webkit-scrollbar { width: 3px; }
        .ud-dd-menu::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 3px; }
        .ud-dd-item {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 14px; cursor: pointer; font-size: 13.5px;
          transition: background .12s;
        }
        .ud-dd-item:hover { background: #f5f3ff; }
        .ud-dd-img { width: 28px; height: 28px; border-radius: 7px; object-fit: cover; flex-shrink: 0; }

        /* Skeleton */
        @keyframes shimmer {
          0% { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .ud-skel {
          height: 14px; border-radius: 7px;
          background: linear-gradient(90deg, #f3f4f6 25%, #e9ebee 50%, #f3f4f6 75%);
          background-size: 400px 100%;
          animation: shimmer 1.3s infinite;
        }

        @keyframes ud-spin { to { transform: rotate(360deg); } }
        .ud-spin { animation: ud-spin .7s linear infinite; }

        /* Back btn */
        .ud-back-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: 8px; cursor: pointer;
          border: 1px solid #e5e7eb; background: #fff; color: #6b7280;
          font-size: 12.5px; font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all .15s; margin-bottom: 16px;
        }
        .ud-back-btn:hover { border-color: #7c3aed; color: #7c3aed; background: #faf5ff; }
      `}</style>

      <div className="ud-root">
        {/* Back */}
        <button className="ud-back-btn ud-f0" onClick={() => navigate("/admin/users")}>
          <ArrowLeft size={14} /> Back to Users
        </button>

        <div className="ud-card ud-f1">
          {pageLoading ? (
            <div style={{ padding: 28 }}>
              <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
                <div style={{ width: 58, height: 58, borderRadius: 14, background: "#f3f4f6", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div className="ud-skel" style={{ width: "40%", marginBottom: 8 }} />
                  <div className="ud-skel" style={{ width: "60%", height: 10 }} />
                </div>
              </div>
              <div className="ud-grid-2">
                {[...Array(6)].map((_, i) => (
                  <div key={i}>
                    <div className="ud-skel" style={{ width: "30%", height: 10, marginBottom: 6 }} />
                    <div className="ud-skel" style={{ height: 38, borderRadius: 8 }} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* ── PROFILE BAR ── */}
              <div className="ud-profile-bar">
                {userData?.profileImage ? (
                  <img
                    src={`http://localhost:5000/${userData.profileImage}`}
                    alt="avatar"
                    className="ud-avatar"
                  />
                ) : (
                  <div className="ud-avatar-fallback">
                    {userData?.fullName?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ud-user-name">{userData?.fullName || "—"}</div>
                  <div className="ud-user-email">{userData?.email || "—"}</div>
                  <span
                    className="ud-kyc-chip"
                    style={{ background: kycStyle.bg, color: kycStyle.color, border: `1px solid ${kycStyle.border}` }}
                  >
                    {kycStyle.icon}
                    KYC {kycData?.status || "Pending"}
                  </span>
                </div>

                {/* Meta chips */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginLeft: "auto" }}>
                  <MetaChip icon={<Calendar size={12} />} label={userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"} />
                  <MetaChip icon={<Hash size={12} />} label={userId?.slice(-6)?.toUpperCase()} />
                </div>
              </div>

              {/* ── TABS ── */}
              <div className="ud-tabs">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    className={`ud-tab${activeTab === id ? " active" : ""}`}
                    onClick={() => setActiveTab(id)}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                ))}
              </div>

              {/* ── TAB BODY ── */}
              <div className="ud-tab-body ud-f2">

                {/* ===== PERSONAL DETAILS ===== */}
                {activeTab === "user" && (
                  <div>
                    <div className="ud-section-heading">
                      <User size={14} color="#7c3aed" /> Account Information
                    </div>
                    <div className="ud-grid-2">
                      <ReadField label="Full Name"     icon={<User size={11} />}         value={userData?.fullName} />
                      <ReadField label="Username"      icon={<Hash size={11} />}         value={userData?.userName} />
                      <ReadField label="Email"         icon={<Mail size={11} />}         value={userData?.email} />
                      <ReadField label="Phone"         icon={<Phone size={11} />}        value={userData?.phone} />
                      <ReadField label="Member Since"  icon={<Calendar size={11} />}     value={userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : ""} />
                      <ReadField label="2FA Enabled"   icon={<ShieldCheck size={11} />}  value={userData?.twoFactorEnabled ? "Yes" : "No"} />
                      <ReadField label="Country"       icon={<Globe size={11} />}        value={kycData?.nationality} />
                      <ReadField label="KYC Status"    icon={<ShieldCheck size={11} />}  value={kycData?.status} />
                    </div>

                    <div className="ud-divider" />
                    <div className="ud-section-heading">
                      <FileText size={14} color="#7c3aed" /> Address
                    </div>
                    <ReadField label="Registered Address" icon={<Globe size={11} />} value={kycData?.address} fullWidth />
                  </div>
                )}

                {/* ===== KYC ===== */}
                {activeTab === "kyc" && (
                  <div>
                    <div className="ud-section-heading">
                      <ShieldCheck size={14} color="#7c3aed" /> Identity Information
                    </div>
                    <div className="ud-grid-2">
                      <ReadField label="First Name"       icon={<User size={11} />}       value={kycData?.firstName} />
                      <ReadField label="Last Name"        icon={<User size={11} />}       value={kycData?.lastName} />
                      <ReadField label="Date of Birth"    icon={<Calendar size={11} />}   value={kycData?.dateOfBirth ? new Date(kycData.dateOfBirth).toLocaleDateString() : ""} />
                      <ReadField label="Nationality"      icon={<Globe size={11} />}      value={kycData?.nationality} />
                      <ReadField label="Document Type"    icon={<FileText size={11} />}   value={kycData?.documentType} />
                      <ReadField label="Document Number"  icon={<Hash size={11} />}       value={kycData?.documentNumber} />
                      <ReadField label="Status"           icon={<ShieldCheck size={11} />} value={kycData?.status} />
                    </div>

                    <div className="ud-divider" />
                    <div className="ud-section-heading">
                      <Camera size={14} color="#7c3aed" /> Uploaded Documents
                    </div>
                    <div className="ud-grid-3">
                      {[
                        { label: "Document Front", src: kycData?.documentFront },
                        { label: "Selfie",          src: kycData?.selfie },
                        { label: "Supporting Doc",  src: kycData?.supportingDoc },
                      ].map((img, i) => (
                        <div key={i}>
                          <div className="ud-kyc-img-label"><Camera size={11} />{img.label}</div>
                          {img.src ? (
                            <img
                              src={`http://localhost:5000/${img.src}`}
                              alt={img.label}
                              className="ud-kyc-img"
                            />
                          ) : (
                            <div className="ud-kyc-img" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <span style={{ fontSize: 12, color: "#9ca3af" }}>Not uploaded</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ===== BALANCE ===== */}
                {activeTab === "balance" && (
                  <div>
                    <div className="ud-section-heading">
                      <Coins size={14} color="#7c3aed" /> Crypto Holdings
                    </div>

                    {userBalance.length === 0 ? (
                      <div style={{ padding: "28px 0", textAlign: "center", color: "#9ca3af", fontSize: 13.5 }}>
                        No balance records found.
                      </div>
                    ) : (
                      <div className="ud-grid-3" style={{ marginBottom: 28 }}>
                        {userBalance.map((crypto, i) => (
                          <div key={i} className="ud-bal-card">
                            <img src={crypto.image} alt={crypto.cryptoName} className="ud-bal-img" />
                            <div style={{ minWidth: 0 }}>
                              <div className="ud-bal-name" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {crypto.cryptoName}
                              </div>
                              <div className="ud-bal-sym">{crypto.cryptoSymbol}</div>
                            </div>
                            <div className="ud-bal-amt">{Number(crypto.balance).toFixed(4)}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="ud-divider" />
                    <div className="ud-section-heading">
                      <CreditCard size={14} color="#7c3aed" /> Admin Actions
                    </div>

                    <div className="ud-grid-action">
                      {/* DEPOSIT */}
                      <div className="ud-action-card">
                        <div className="ud-action-header" style={{ background: "#faf5ff" }}>
                          <ArrowDownCircle size={16} color="#7c3aed" />
                          Deposit Funds
                        </div>
                        <div className="ud-action-body">
                          <AssetDropdown assets={assets} selected={selectedDeposit} setSelected={setSelectedDeposit} />
                          <input
                            className="ud-input"
                            type="number"
                            placeholder="Enter amount"
                            value={depositAmount}
                            onChange={e => setDepositAmount(e.target.value)}
                          />
                          <button
                            className="ud-action-btn ud-deposit-btn"
                            onClick={handleDeposit}
                            disabled={depositLoading || !selectedDeposit || !depositAmount}
                          >
                            {depositLoading
                              ? <><Loader2 size={15} className="ud-spin" /> Processing…</>
                              : <><ArrowDownCircle size={15} /> Deposit</>
                            }
                          </button>
                        </div>
                      </div>

                      {/* WITHDRAW */}
                      <div className="ud-action-card">
                        <div className="ud-action-header" style={{ background: "#fff5f5" }}>
                          <ArrowUpCircle size={16} color="#dc2626" />
                          Withdraw Funds
                        </div>
                        <div className="ud-action-body">
                          <AssetDropdown assets={assets} selected={selectedWithdraw} setSelected={setSelectedWithdraw} />
                          <input
                            className="ud-input"
                            type="number"
                            placeholder="Enter amount"
                            value={withdrawAmount}
                            onChange={e => setWithdrawAmount(e.target.value)}
                          />
                          <button
                            className="ud-action-btn ud-withdraw-btn"
                            onClick={handleWithdraw}
                            disabled={withdrawLoading || !selectedWithdraw || !withdrawAmount}
                          >
                            {withdrawLoading
                              ? <><Loader2 size={15} className="ud-spin" /> Processing…</>
                              : <><ArrowUpCircle size={15} /> Withdraw</>
                            }
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

/* ── Read-only field ── */
const TABS = [
  { id: "user",    label: "Personal Details", icon: User },
  { id: "kyc",     label: "KYC",              icon: ShieldCheck },
  { id: "balance", label: "Balance",           icon: Wallet },
];

function ReadField({ label, icon, value, fullWidth }) {
  return (
    <div className="ud-field" style={fullWidth ? { gridColumn: "1 / -1" } : {}}>
      <label className="ud-field-label">{icon}{label}</label>
      <div className={`ud-field-val${!value ? " empty" : ""}`}>{value || "Not provided"}</div>
    </div>
  );
}

function MetaChip({ icon, label }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "4px 10px", borderRadius: 20, fontSize: 11.5, fontWeight: 600,
      background: "#f3f4f6", color: "#6b7280", border: "1px solid #e5e7eb",
    }}>
      {icon}{label}
    </span>
  );
}

function AssetDropdown({ assets, selected, setSelected }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ud-dropdown">
      <button className="ud-dd-trigger" type="button" onClick={() => setOpen(v => !v)}>
        {selected ? (
          <>
            <img src={selected.image} alt={selected.symbol} className="ud-dd-img" />
            <span style={{ fontWeight: 600 }}>{selected.cryptoName}</span>
            <span style={{ color: "#9ca3af", fontSize: 12 }}>({selected.symbol})</span>
          </>
        ) : (
          <span className="ud-dd-placeholder">Select asset…</span>
        )}
        <ChevronDown size={14} className="ud-dd-arrow" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }} />
      </button>
      {open && (
        <div className="ud-dd-menu">
          {assets.map((asset, i) => (
            <div
              key={i}
              className="ud-dd-item"
              onClick={() => { setSelected(asset); setOpen(false); }}
            >
              <img src={asset.image} alt={asset.symbol} className="ud-dd-img" />
              <span style={{ fontWeight: 600 }}>{asset.cryptoName}</span>
              <span style={{ color: "#9ca3af", fontSize: 12, marginLeft: 4 }}>({asset.symbol})</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminUserDetails;
