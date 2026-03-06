import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import {
  ArrowUpCircle, ChevronDown, AlertTriangle,
  CheckCircle2, Loader2, Wallet, Hash,
  ArrowRight, ShieldAlert, Info
} from "lucide-react";

function Withdraw() {
  const user  = JSON.parse(localStorage.getItem("user"));
  const token = user?.token;

  const [assets, setAssets]               = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState("");
  const [deposits, setDeposits]           = useState([]);
  const [address, setAddress]             = useState("");
  const [amount, setAmount]               = useState("");
  const [loading, setLoading]             = useState(false);
  const [success, setSuccess]             = useState(false);
  const [error, setError]                 = useState("");
  const [ddOpen, setDdOpen]               = useState(false);
  const [fetchingAssets, setFetchingAssets] = useState(true);

  const withdrawFee = 0;

  const selectedAsset = assets.find(a => a.symbol === selectedSymbol);

  /* Fetch Assets */
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/admin/assets", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const enabled = res.data.filter(a => a.enabled);
        setAssets(enabled);
        if (enabled.length > 0) setSelectedSymbol(enabled[0].symbol);
      } catch (err) { console.error(err); }
      finally { setFetchingAssets(false); }
    };
    if (token) fetchAssets();
  }, [token]);

  /* Fetch Deposits */
  useEffect(() => {
    const fetchDeposits = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/deposits/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setDeposits(res.data || []);
      } catch (err) { setDeposits([]); }
    };
    if (token) fetchDeposits();
  }, [token]);

  const filteredDeposits = useMemo(() =>
    deposits.filter(d => d.symbol === selectedSymbol && d.status === "completed"),
    [deposits, selectedSymbol]
  );

  const balance = useMemo(() =>
    filteredDeposits.reduce((sum, d) => sum + Number(d.amount || 0), 0),
    [filteredDeposits]
  );

  const receiveAmount = useMemo(() => {
    const n = parseFloat(amount);
    return isNaN(n) || n <= 0 ? 0 : Math.max(n - withdrawFee, 0);
  }, [amount]);

  const isInsufficient = parseFloat(amount) > balance;
  const isValid = address.trim() && parseFloat(amount) > 0 && !isInsufficient;

  const handleMax = () => setAmount(balance.toFixed(6));

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    setError("");
    if (!address.trim()) return setError("Please enter a withdrawal address.");
    if (!numAmount || numAmount <= 0) return setError("Please enter a valid amount.");
    if (numAmount > balance) return setError("Insufficient balance.");

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/withdraw",
        { symbol: selectedSymbol, amount: numAmount, address },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(true);
      setAmount("");
      setAddress("");
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.response?.data?.message || "Withdrawal failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .wd { font-family: 'Plus Jakarta Sans', sans-serif; }
        .wd * { box-sizing: border-box; }

        @keyframes wd-up { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
        .wd-f0 { animation: wd-up .3s ease both; }
        .wd-f1 { animation: wd-up .3s .08s ease both; }
        .wd-f2 { animation: wd-up .3s .16s ease both; }
        .wd-f3 { animation: wd-up .3s .22s ease both; }

        /* Page */
        .wd-page {
          min-height: 100vh; background: #f8f9fb;
          padding: 32px 20px 60px;
          display: flex; justify-content: center;
        }
        .wd-container { width: 100%; max-width: 520px; }

        /* Page header */
        .wd-page-hdr { margin-bottom: 22px; }
        .wd-page-title { font-size: 21px; font-weight: 800; color: #111827; }
        .wd-page-sub   { font-size: 13px; color: #9ca3af; margin-top: 4px; }

        /* Card */
        .wd-card {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 16px;
          overflow: visible;
        }

        /* Card header */
        .wd-card-hdr {
          padding: 18px 20px 16px;
          border-bottom: 1px solid #f5f5f5;
          display: flex; align-items: center; gap: 11px;
        }
        .wd-card-ico {
          width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: #fef2f2;
        }
        .wd-card-title { font-size: 14px; font-weight: 700; color: #111827; }
        .wd-card-sub   { font-size: 12px; color: #9ca3af; margin-top: 1px; }

        /* Card body */
        .wd-card-body { padding: 22px 20px; display: flex; flex-direction: column; gap: 18px; }

        /* Label */
        .wd-lbl {
          font-size: 11px; font-weight: 700; color: #9ca3af;
          text-transform: uppercase; letter-spacing: .07em;
          margin-bottom: 7px; display: flex; align-items: center; gap: 5px;
        }

        /* Custom Asset Dropdown */
        .wd-dd { position: relative; }
        .wd-dd-trigger {
          width: 100%; padding: 11px 14px; border-radius: 10px;
          border: 1px solid #e5e7eb; background: #fff; cursor: pointer;
          display: flex; align-items: center; gap: 10px;
          font-size: 14px; font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827; transition: border-color .15s, box-shadow .15s;
        }
        .wd-dd-trigger:hover { border-color: #6366f1; }
        .wd-dd-trigger:focus { outline: none; border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.1); }
        .wd-dd-img { width: 28px; height: 28px; border-radius: 7px; object-fit: cover; flex-shrink: 0; }
        .wd-dd-placeholder { color: #9ca3af; }
        .wd-dd-arrow { margin-left: auto; color: #9ca3af; transition: transform .2s; flex-shrink: 0; }
        .wd-dd-arrow.open { transform: rotate(180deg); }
        .wd-dd-menu {
          position: absolute; top: calc(100% + 6px); left: 0; right: 0; z-index: 30;
          background: #fff; border: 1px solid #e5e7eb; border-radius: 11px;
          box-shadow: 0 8px 28px rgba(0,0,0,0.1);
          max-height: 220px; overflow-y: auto;
        }
        .wd-dd-menu::-webkit-scrollbar { width: 3px; }
        .wd-dd-menu::-webkit-scrollbar-thumb { background: #e0e7ff; border-radius: 3px; }
        .wd-dd-item {
          display: flex; align-items: center; gap: 10px;
          padding: 11px 14px; cursor: pointer; font-size: 13.5px;
          transition: background .12s; color: #111827;
        }
        .wd-dd-item:hover { background: #f5f3ff; }
        .wd-dd-item.sel { background: #eef2ff; }
        .wd-dd-sym { font-size: 11.5px; color: #9ca3af; margin-left: auto; font-weight: 600; }

        /* Balance card */
        .wd-balance {
          padding: 14px 16px; border-radius: 11px;
          background: linear-gradient(135deg, #eef2ff 0%, #ede9fe 100%);
          border: 1px solid #c7d2fe;
          display: flex; align-items: center; justify-content: space-between; gap: 12px;
          flex-wrap: wrap;
        }
        .wd-balance-lbl { font-size: 11.5px; color: #6366f1; font-weight: 600; margin-bottom: 3px; }
        .wd-balance-val { font-size: 20px; font-weight: 800; color: #3730a3; line-height: 1.1; }
        .wd-balance-sym { font-size: 13px; font-weight: 600; color: #818cf8; margin-left: 4px; }
        .wd-balance-ico {
          width: 40px; height: 40px; border-radius: 10px;
          background: rgba(255,255,255,0.6);
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }

        /* Input */
        .wd-input-wrap {
          display: flex; align-items: center;
          border: 1px solid #e5e7eb; border-radius: 10px;
          background: #fff; overflow: hidden;
          transition: border-color .15s, box-shadow .15s;
        }
        .wd-input-wrap:focus-within {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
        }
        .wd-input-wrap.err { border-color: #ef4444; }
        .wd-input-wrap.err:focus-within { box-shadow: 0 0 0 3px rgba(239,68,68,0.1); }
        .wd-input {
          flex: 1; height: 44px; padding: 0 14px; border: none; outline: none;
          font-size: 14px; font-family: 'Plus Jakarta Sans', sans-serif; color: #111827;
          background: transparent;
        }
        .wd-input::placeholder { color: #9ca3af; }
        .wd-input::-webkit-inner-spin-button { -webkit-appearance: none; }
        .wd-prefix {
          padding: 0 13px; height: 44px; background: #f9fafb;
          border-right: 1px solid #e5e7eb;
          display: flex; align-items: center;
          font-size: 11.5px; font-weight: 700; color: #6b7280; flex-shrink: 0;
        }
        .wd-max-btn {
          padding: 0 12px; height: 44px; background: none; border: none;
          border-left: 1px solid #e5e7eb; cursor: pointer;
          font-size: 11.5px; font-weight: 800; color: #6366f1;
          font-family: 'Plus Jakarta Sans', sans-serif;
          transition: background .14s;
        }
        .wd-max-btn:hover { background: #eef2ff; }

        /* Insufficient hint */
        .wd-insufficient {
          font-size: 11.5px; color: #ef4444; font-weight: 600;
          display: flex; align-items: center; gap: 4px; margin-top: 5px;
        }

        /* Summary */
        .wd-summary {
          background: #f9fafb; border: 1px solid #f0f0f0; border-radius: 11px;
          padding: 14px 16px;
          display: flex; flex-direction: column; gap: 10px;
        }
        .wd-sum-row {
          display: flex; align-items: center; justify-content: space-between;
          font-size: 13px;
        }
        .wd-sum-lbl { color: #6b7280; font-weight: 500; }
        .wd-sum-val { font-weight: 700; color: #111827; }
        .wd-sum-divider { height: 1px; background: #e5e7eb; }
        .wd-sum-receive { color: #16a34a; font-size: 15px; font-weight: 800; }

        /* Warning */
        .wd-warn {
          display: flex; align-items: flex-start; gap: 9px;
          padding: 12px 14px; border-radius: 10px;
          background: #fffbeb; border: 1px solid #fde68a;
          font-size: 12.5px; color: #78350f; line-height: 1.6;
        }

        /* Feedback */
        @keyframes wd-toast { 0%{opacity:0;transform:translateY(-5px)} 12%{opacity:1;transform:none} 88%{opacity:1} 100%{opacity:0} }
        .wd-success {
          animation: wd-toast 5s ease forwards;
          display: flex; align-items: center; gap: 8px;
          padding: 11px 14px; border-radius: 10px;
          background: #f0fdf4; border: 1px solid #bbf7d0;
          color: #16a34a; font-size: 13.5px; font-weight: 500;
        }
        .wd-error {
          display: flex; align-items: center; gap: 8px;
          padding: 11px 14px; border-radius: 10px;
          background: #fef2f2; border: 1px solid #fecaca;
          color: #dc2626; font-size: 13.5px; font-weight: 500;
        }

        /* Submit btn */
        .wd-btn {
          width: 100%; padding: 12px; border-radius: 10px;
          border: none; cursor: pointer;
          font-size: 14px; font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all .15s;
          background: linear-gradient(135deg, #ef4444, #f87171);
          color: #fff;
          box-shadow: 0 4px 14px rgba(239,68,68,0.28);
        }
        .wd-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(239,68,68,0.38); }
        .wd-btn:active:not(:disabled) { transform: none; }
        .wd-btn:disabled { background: #f3f4f6; color: #9ca3af; cursor: not-allowed; box-shadow: none; }

        @keyframes wd-spin { to{transform:rotate(360deg)} }
        .wd-spin { animation: wd-spin .7s linear infinite; }

        /* Skeleton */
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .wd-skel { height:14px; border-radius:7px; background:linear-gradient(90deg,#f3f4f6 25%,#e9ebee 50%,#f3f4f6 75%); background-size:400px 100%; animation:shimmer 1.3s infinite; }
      `}</style>

      <div className="wd wd-page">
        <div className="wd-container">

          {/* Page Header */}
          <div className="wd-page-hdr wd-f0">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: "linear-gradient(135deg, #ef4444, #f87171)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 4px 14px rgba(239,68,68,0.3)",
              }}>
                <ArrowUpCircle size={21} color="#fff" />
              </div>
              <div>
                <div className="wd-page-title">Withdraw Funds</div>
                <div className="wd-page-sub">Transfer crypto to an external address.</div>
              </div>
            </div>
          </div>

          {fetchingAssets ? (
            /* Skeleton */
            <div className="wd-card wd-f1" style={{ padding: 22 }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} style={{ marginBottom: 18 }}>
                  <div className="wd-skel" style={{ width: "30%", height: 10, marginBottom: 8 }} />
                  <div className="wd-skel" style={{ height: 44, borderRadius: 10 }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="wd-card wd-f1">

              {/* Card Header */}
              <div className="wd-card-hdr">
                <div className="wd-card-ico">
                  <ArrowUpCircle size={18} color="#ef4444" />
                </div>
                <div>
                  <div className="wd-card-title">Withdrawal Request</div>
                  <div className="wd-card-sub">Fill in the details to request a withdrawal</div>
                </div>
              </div>

              <div className="wd-card-body">

                {/* Asset Selector */}
                <div className="wd-f2">
                  <div className="wd-lbl"><Wallet size={11} />Select Asset</div>
                  <div className="wd-dd">
                    <button
                      className="wd-dd-trigger"
                      type="button"
                      onClick={() => setDdOpen(v => !v)}
                    >
                      {selectedAsset ? (
                        <>
                          <img src={selectedAsset.image} alt={selectedAsset.symbol} className="wd-dd-img" />
                          <span style={{ fontWeight: 700 }}>{selectedAsset.name}</span>
                          <span style={{ fontSize: 12, color: "#9ca3af" }}>({selectedAsset.symbol})</span>
                        </>
                      ) : (
                        <span className="wd-dd-placeholder">Select asset…</span>
                      )}
                      <ChevronDown size={15} className={`wd-dd-arrow${ddOpen ? " open" : ""}`} />
                    </button>

                    {ddOpen && (
                      <div className="wd-dd-menu">
                        {assets.map(a => (
                          <div
                            key={a._id}
                            className={`wd-dd-item${a.symbol === selectedSymbol ? " sel" : ""}`}
                            onClick={() => { setSelectedSymbol(a.symbol); setDdOpen(false); setAmount(""); }}
                          >
                            <img src={a.image} alt={a.symbol} className="wd-dd-img" />
                            <span style={{ fontWeight: 600 }}>{a.name}</span>
                            <span className="wd-dd-sym">{a.symbol}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Balance */}
                <div className="wd-balance wd-f2">
                  <div>
                    <div className="wd-balance-lbl">Available Balance</div>
                    <div>
                      <span className="wd-balance-val">{balance.toFixed(6)}</span>
                      <span className="wd-balance-sym">{selectedSymbol}</span>
                    </div>
                  </div>
                  <div className="wd-balance-ico">
                    <Wallet size={20} color="#6366f1" />
                  </div>
                </div>

                {/* Address */}
                <div className="wd-f2">
                  <div className="wd-lbl"><Hash size={11} />Withdrawal Address</div>
                  <div className={`wd-input-wrap${error && !address.trim() ? " err" : ""}`}>
                    <input
                      className="wd-input"
                      type="text"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                      placeholder="Enter destination address"
                    />
                  </div>
                </div>

                {/* Amount */}
                <div className="wd-f3">
                  <div className="wd-lbl">Amount</div>
                  <div className={`wd-input-wrap${isInsufficient ? " err" : ""}`}>
                    <div className="wd-prefix">{selectedSymbol}</div>
                    <input
                      className="wd-input"
                      type="number"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      placeholder="0.000000"
                    />
                    <button className="wd-max-btn" type="button" onClick={handleMax}>MAX</button>
                  </div>
                  {isInsufficient && (
                    <div className="wd-insufficient">
                      <AlertTriangle size={12} /> Insufficient balance
                    </div>
                  )}
                </div>

                {/* Summary */}
                <div className="wd-summary wd-f3">
                  <div className="wd-sum-row">
                    <span className="wd-sum-lbl">Withdrawal Amount</span>
                    <span className="wd-sum-val">{parseFloat(amount) > 0 ? parseFloat(amount).toFixed(6) : "—"} {selectedSymbol}</span>
                  </div>
                  <div className="wd-sum-row">
                    <span className="wd-sum-lbl">Network Fee</span>
                    <span className="wd-sum-val">{withdrawFee} {selectedSymbol}</span>
                  </div>
                  <div className="wd-sum-divider" />
                  <div className="wd-sum-row">
                    <span className="wd-sum-lbl" style={{ fontWeight: 700 }}>You Receive</span>
                    <span className="wd-sum-receive">{receiveAmount.toFixed(6)} {selectedSymbol}</span>
                  </div>
                </div>

                {/* Warning */}
                <div className="wd-warn wd-f3">
                  <AlertTriangle size={15} color="#d97706" style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    Double-check the withdrawal address. Transactions on the blockchain are <strong>irreversible</strong>. Sending to the wrong address will result in permanent loss of funds.
                  </div>
                </div>

                {/* Feedback */}
                {success && (
                  <div className="wd-success">
                    <CheckCircle2 size={15} /> Withdrawal request submitted successfully.
                  </div>
                )}
                {error && (
                  <div className="wd-error">
                    <ShieldAlert size={15} /> {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  className="wd-btn"
                  onClick={handleSubmit}
                  disabled={loading || !isValid}
                >
                  {loading
                    ? <><Loader2 size={16} className="wd-spin" /> Processing…</>
                    : <><ArrowUpCircle size={16} /> Confirm Withdrawal</>
                  }
                </button>

              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Withdraw;
