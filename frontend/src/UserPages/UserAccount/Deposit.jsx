import { ArrowLeft, Copy, Info, CheckCircle2, AlertTriangle, Landmark, Wifi, QrCode, CreditCard, Building2, Hash, Globe, ArrowRightLeft, StickyNote } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import axios from "axios";

function Deposit() {
  const location      = useLocation();
  const navigate      = useNavigate();
  const selectedAsset = location.state?.asset;

  const [amount, setAmount]               = useState("");
  const [copiedAddr, setCopiedAddr]       = useState(false);
  const [copiedField, setCopiedField]     = useState("");
  const [depositAddress, setDepositAddress] = useState("");
  const [loading, setLoading]             = useState(true);
  const [adminBank, setAdminBank]         = useState(null);
  const [activeTab, setActiveTab]         = useState("crypto"); // "crypto" | "bank"
  const [submitting, setSubmitting]       = useState(false);
  const [submitted, setSubmitted]         = useState(false);

  const token = JSON.parse(localStorage.getItem("user"))?.token;

  useEffect(() => {
    if (!selectedAsset) return;
    let addr = "";
    if (selectedAsset.network === "BTC")   addr = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";
    else if (selectedAsset.network === "ERC20") addr = "0x742d35Cc6634C0532925a3b844Bc454e4438f44e";
    else addr = "DemoAddress123456789";
    setDepositAddress(addr);
    setLoading(false);
  }, [selectedAsset?.network]);

  useEffect(() => {
    if (!selectedAsset) return;
    const fetchBank = async () => {
      try {
        const { data } = await axios.get(`http://localhost:5000/api/admin/bankSymbol/${selectedAsset.symbol}`);
        setAdminBank(data);
      } catch (e) { console.error(e); }
    };
    fetchBank();
  }, []);

  if (!selectedAsset) {
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#9ca3af", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Asset not found. <button onClick={() => navigate(-1)} style={{ color: "#4f46e5", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Go back</button>
      </div>
    );
  }

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedField(key);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(depositAddress);
    setCopiedAddr(true);
    setTimeout(() => setCopiedAddr(false), 2000);
  };

  const qrValue = (() => {
    if (!depositAddress) return "";
    if (selectedAsset.network === "BTC") return amount ? `bitcoin:${depositAddress}?amount=${amount}` : `bitcoin:${depositAddress}`;
    if (selectedAsset.network === "ERC20") return amount ? `ethereum:${depositAddress}?value=${amount}` : `ethereum:${depositAddress}`;
    return depositAddress;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || amount <= 0) return alert("Enter a valid amount");
    setSubmitting(true);
    try {
      await axios.post("http://localhost:5000/api/deposits/", {
        cryptoId: selectedAsset.name, cryptoName: selectedAsset.name,
        symbol: selectedAsset.symbol, image: selectedAsset.image, amount,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
    } catch (e) { console.error(e); }
    finally { setSubmitting(false); }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .dp { font-family: 'Plus Jakarta Sans', sans-serif; }
        .dp * { box-sizing: border-box; }

        @keyframes dp-up { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
        .dp-f0 { animation: dp-up .3s ease both; }
        .dp-f1 { animation: dp-up .3s .08s ease both; }
        .dp-f2 { animation: dp-up .3s .16s ease both; }

        /* Layout */
        .dp-wrap {
          min-height: 100vh; background: #f8f9fb;
          padding: 28px 20px 48px;
        }
        .dp-inner { max-width: 1100px; margin: 0 auto; }

        /* Back btn */
        .dp-back {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: 8px;
          border: 1px solid #e5e7eb; background: #fff; color: #6b7280;
          font-size: 12.5px; font-weight: 600; cursor: pointer;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: all .15s; margin-bottom: 20px;
          text-decoration: none;
        }
        .dp-back:hover { border-color: #4f46e5; color: #4f46e5; background: #eef2ff; }

        /* Asset banner */
        .dp-banner {
          background: #fff; border: 1px solid #f0f0f0; border-radius: 14px;
          padding: 20px 24px; margin-bottom: 20px;
          display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
        }
        .dp-asset-img {
          width: 52px; height: 52px; border-radius: 14px;
          object-fit: cover; border: 1px solid #f0f0f0; flex-shrink: 0;
        }
        .dp-asset-name { font-size: 19px; font-weight: 800; color: #111827; }
        .dp-asset-sub  { font-size: 13px; color: #9ca3af; margin-top: 2px; }
        .dp-net-chip {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 20px;
          background: #eef2ff; color: #4f46e5;
          border: 1px solid #c7d2fe;
          font-size: 12px; font-weight: 700;
        }
        .dp-net-dot {
          width: 6px; height: 6px; border-radius: 50%; background: #6366f1;
          box-shadow: 0 0 5px #818cf8;
        }

        /* Main grid */
        .dp-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 20px;
        }
        @media (max-width: 800px) { .dp-grid { grid-template-columns: 1fr; } }

        /* Card */
        .dp-card {
          background: #fff; border: 1px solid #f0f0f0; border-radius: 14px;
          overflow: hidden;
        }
        .dp-card-hdr {
          padding: 16px 20px; border-bottom: 1px solid #f5f5f5;
          display: flex; align-items: center; gap: 10px;
        }
        .dp-card-icon {
          width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .dp-card-title { font-size: 14px; font-weight: 700; color: #111827; }
        .dp-card-sub   { font-size: 12px; color: #9ca3af; margin-top: 1px; }
        .dp-card-body  { padding: 20px; }

        /* Tabs */
        .dp-tabs {
          display: flex; border-bottom: 1px solid #f0f0f0; padding: 0 20px;
        }
        .dp-tab {
          display: flex; align-items: center; gap: 6px;
          padding: 13px 14px; font-size: 13px; font-weight: 600;
          color: #9ca3af; border-bottom: 2px solid transparent;
          cursor: pointer; background: none; border-left: none; border-right: none; border-top: none;
          font-family: 'Plus Jakarta Sans', sans-serif; transition: color .14s, border-color .14s;
          white-space: nowrap;
        }
        .dp-tab:hover { color: #374151; }
        .dp-tab.act { color: #4f46e5; border-bottom-color: #4f46e5; }

        /* Address box */
        .dp-addr-box {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          padding: 12px 14px; border-radius: 10px;
          background: #f9fafb; border: 1px solid #e5e7eb;
          margin-bottom: 10px;
        }
        .dp-addr-text {
          font-size: 12.5px; color: #374151; font-weight: 500;
          word-break: break-all; flex: 1; line-height: 1.5;
          font-family: 'Courier New', monospace;
        }
        .dp-copy-btn {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 5px 12px; border-radius: 7px; cursor: pointer;
          font-size: 12px; font-weight: 700; border: none; flex-shrink: 0;
          font-family: 'Plus Jakarta Sans', sans-serif; transition: all .14s;
        }
        .dp-copy-btn.idle { background: #eef2ff; color: #4f46e5; }
        .dp-copy-btn.idle:hover { background: #e0e7ff; }
        .dp-copy-btn.done { background: #f0fdf4; color: #16a34a; }

        /* QR container */
        .dp-qr-wrap {
          display: flex; justify-content: center; margin: 18px 0;
        }
        .dp-qr-frame {
          padding: 14px; border-radius: 12px;
          border: 1px solid #e5e7eb; background: #fff;
          box-shadow: 0 2px 10px rgba(0,0,0,0.05);
          display: inline-block;
        }

        /* Input */
        .dp-lbl {
          font-size: 11px; font-weight: 700; color: #9ca3af;
          text-transform: uppercase; letter-spacing: .07em;
          margin-bottom: 6px; display: flex; align-items: center; gap: 5px;
        }
        .dp-input-wrap {
          display: flex; align-items: center;
          border: 1px solid #e5e7eb; border-radius: 9px; overflow: hidden;
          background: #fff; transition: border-color .15s, box-shadow .15s;
          margin-bottom: 14px;
        }
        .dp-input-wrap:focus-within { border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
        .dp-prefix {
          padding: 0 12px; height: 42px; background: #f9fafb;
          border-right: 1px solid #e5e7eb;
          display: flex; align-items: center;
          font-size: 12px; font-weight: 700; color: #6b7280; flex-shrink: 0;
        }
        .dp-input {
          flex: 1; height: 42px; padding: 0 14px; border: none; outline: none;
          font-size: 14px; font-family: 'Plus Jakarta Sans', sans-serif; color: #111827;
          background: transparent;
        }
        .dp-input::placeholder { color: #9ca3af; }
        .dp-input::-webkit-inner-spin-button { -webkit-appearance: none; }

        /* Warning box */
        .dp-warn {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 12px 14px; border-radius: 10px;
          background: #fffbeb; border: 1px solid #fde68a;
          font-size: 12.5px; color: #78350f; line-height: 1.6; margin-bottom: 16px;
        }

        /* Demo note */
        .dp-demo {
          font-size: 11px; color: #ef4444; font-weight: 600;
          display: flex; align-items: center; gap: 4px; margin-top: 4px;
        }

        /* Submit btn */
        .dp-submit {
          width: 100%; padding: 11px; border-radius: 9px; border: none; cursor: pointer;
          font-size: 13.5px; font-weight: 700; font-family: 'Plus Jakarta Sans', sans-serif;
          background: linear-gradient(135deg, #4f46e5, #6366f1);
          color: #fff; box-shadow: 0 4px 14px rgba(79,70,229,0.3);
          transition: all .15s; display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .dp-submit:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(79,70,229,0.4); }
        .dp-submit:disabled { background: #f3f4f6; color: #9ca3af; cursor: not-allowed; box-shadow: none; transform: none; }

        @keyframes dp-spin { to{transform:rotate(360deg)} }
        .dp-spin { animation: dp-spin .7s linear infinite; }

        /* Success toast */
        @keyframes dp-toast { 0%{opacity:0;transform:translateY(-6px)} 15%{opacity:1;transform:none} 85%{opacity:1;transform:none} 100%{opacity:0} }
        .dp-toast { animation: dp-toast 4s ease forwards; display:flex; align-items:center; gap:8px; padding:11px 14px; border-radius:10px; background:#f0fdf4; border:1px solid #bbf7d0; color:#16a34a; font-size:13.5px; font-weight:500; margin-bottom:14px; }

        /* Bank detail row */
        .dp-brow {
          padding: 11px 0; border-bottom: 1px solid #f5f5f5;
          display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
        }
        .dp-brow:last-child { border-bottom: none; }
        .dp-bkey { font-size: 11.5px; color: #9ca3af; font-weight: 600; margin-bottom: 2px; }
        .dp-bval { font-size: 13.5px; color: #111827; font-weight: 600; word-break: break-all; }
        .dp-bcopy {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 4px 10px; border-radius: 6px; cursor: pointer;
          font-size: 11.5px; font-weight: 700; border: none; flex-shrink: 0;
          font-family: 'Plus Jakarta Sans', sans-serif; transition: all .14s;
          background: #eef2ff; color: #4f46e5; margin-top: 2px;
        }
        .dp-bcopy:hover { background: #e0e7ff; }
        .dp-bcopy.done { background: #f0fdf4; color: #16a34a; }

        /* Instruction box */
        .dp-instruction {
          padding: 12px 14px; border-radius: 10px;
          background: #eff6ff; border: 1px solid #bfdbfe;
          font-size: 12.5px; color: #1e3a5f; line-height: 1.6; margin-top: 14px;
        }
      `}</style>

      <div className="dp dp-wrap">
        <div className="dp-inner">

          {/* Back */}
          <button className="dp-back dp-f0" onClick={() => navigate(-1)}>
            <ArrowLeft size={14} /> Back to Wallet
          </button>

          {/* Asset Banner */}
          <div className="dp-banner dp-f0">
            <img src={selectedAsset.image} alt={selectedAsset.name} className="dp-asset-img" />
            <div style={{ flex: 1 }}>
              <div className="dp-asset-name">Deposit {selectedAsset.symbol}</div>
              <div className="dp-asset-sub">Send {selectedAsset.name} to your account</div>
            </div>
            <div className="dp-net-chip">
              <div className="dp-net-dot" />
              {selectedAsset.network}
            </div>
          </div>

          {/* Main Grid */}
          <div className="dp-grid">

            {/* ── LEFT: Crypto Deposit ── */}
            <div className="dp-card dp-f1">
              <div className="dp-card-hdr">
                <div className="dp-card-icon" style={{ background: "#eef2ff" }}>
                  <QrCode size={17} color="#4f46e5" />
                </div>
                <div>
                  <div className="dp-card-title">Crypto Deposit</div>
                  <div className="dp-card-sub">Scan QR or copy address</div>
                </div>
              </div>

              <div className="dp-card-body">
                {/* QR Code */}
                {!loading && depositAddress && (
                  <div className="dp-qr-wrap">
                    <div className="dp-qr-frame">
                      <QRCodeCanvas value={qrValue} size={160} />
                    </div>
                  </div>
                )}

                {/* Address */}
                <div className="dp-lbl"><Hash size={11} />Deposit Address</div>
                <div className="dp-addr-box">
                  <span className="dp-addr-text">
                    {loading ? "Generating address…" : depositAddress}
                  </span>
                  {!loading && depositAddress && (
                    <button
                      type="button"
                      className={`dp-copy-btn${copiedAddr ? " done" : " idle"}`}
                      onClick={copyAddress}
                    >
                      {copiedAddr ? <><CheckCircle2 size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                    </button>
                  )}
                </div>
                <div className="dp-demo">⚠ Demo mode — Not a real blockchain address</div>

                {/* Amount input */}
                <div style={{ marginTop: 18 }}>
                  <div className="dp-lbl">Enter Amount</div>
                  <div className="dp-input-wrap">
                    <div className="dp-prefix">{selectedAsset.symbol}</div>
                    <input
                      className="dp-input"
                      type="number"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder={`Min. ${selectedAsset.minDeposit || "0.00"}`}
                    />
                  </div>
                </div>

                {/* Warning */}
                <div className="dp-warn">
                  <AlertTriangle size={15} color="#d97706" style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <strong>Minimum Deposit:</strong> {selectedAsset.minDeposit} {selectedAsset.symbol}<br />
                    Send only <strong>{selectedAsset.symbol}</strong> via <strong>{selectedAsset.network}</strong>. Sending other assets may result in permanent loss.
                  </div>
                </div>

                {/* Success */}
                {submitted && (
                  <div className="dp-toast">
                    <CheckCircle2 size={15} /> Deposit request submitted successfully.
                  </div>
                )}

                <button
                  className="dp-submit"
                  onClick={handleSubmit}
                  disabled={submitting || !amount || amount <= 0}
                >
                  {submitting
                    ? <><span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block" }} className="dp-spin" /> Submitting…</>
                    : "Submit Deposit Request"
                  }
                </button>
              </div>
            </div>

            {/* ── RIGHT: Bank Details ── */}
            <div className="dp-card dp-f2">
              <div className="dp-card-hdr">
                <div className="dp-card-icon" style={{ background: "#f0fdf4" }}>
                  <Landmark size={17} color="#16a34a" />
                </div>
                <div>
                  <div className="dp-card-title">Bank Transfer Details</div>
                  <div className="dp-card-sub">Wire deposit to this account</div>
                </div>
              </div>

              <div className="dp-card-body">
                {!adminBank ? (
                  <div style={{ padding: "24px 0", textAlign: "center", color: "#9ca3af", fontSize: 13 }}>
                    Loading bank details…
                  </div>
                ) : (
                  <>
                    {[
                      { key: "Bank Name",       val: adminBank.bankName,       icon: <Building2 size={13} />,    copyKey: "bankName" },
                      { key: "Account Name",    val: adminBank.accountName,    icon: null,                       copyKey: "accountName" },
                      { key: "Account Number",  val: adminBank.accountNumber,  icon: <Hash size={13} />,         copyKey: "accountNumber", copy: true },
                      { key: "Branch",          val: adminBank.branch,         icon: null,                       copyKey: "branch" },
                      { key: "SWIFT / BIC",     val: adminBank.swift,          icon: <ArrowRightLeft size={13} />, copyKey: "swift", copy: true },
                      { key: "IBAN",            val: adminBank.iban,           icon: <CreditCard size={13} />,   copyKey: "iban",  copy: true },
                      { key: "Currency",        val: adminBank.currency,       icon: null,                       copyKey: "currency" },
                      { key: "Country",         val: adminBank.country,        icon: <Globe size={13} />,        copyKey: "country" },
                    ].map(({ key, val, copyKey, copy }) => (
                      <div key={key} className="dp-brow">
                        <div>
                          <div className="dp-bkey">{key}</div>
                          <div className="dp-bval">{val || "—"}</div>
                        </div>
                        {copy && val && (
                          <button
                            className={`dp-bcopy${copiedField === copyKey ? " done" : ""}`}
                            onClick={() => copyText(val, copyKey)}
                          >
                            {copiedField === copyKey
                              ? <><CheckCircle2 size={11} /> Copied</>
                              : <><Copy size={11} /> Copy</>
                            }
                          </button>
                        )}
                      </div>
                    ))}

                    {adminBank.instructions && (
                      <div className="dp-instruction">
                        <div style={{ fontWeight: 700, fontSize: 12, color: "#1e40af", marginBottom: 4, display: "flex", alignItems: "center", gap: 5 }}>
                          <StickyNote size={12} /> Instructions
                        </div>
                        {adminBank.instructions}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default Deposit;
