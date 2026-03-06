import axios from 'axios';
import { ChevronDown, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';

const C = {
  blue900: "#0d1b3e", blue800: "#1a2f6b", blue700: "#1e40af",
  blue600: "#2563eb", blue500: "#3b82f6", blue400: "#60a5fa",
  blue300: "#93c5fd", blue200: "#bfdbfe", blue100: "#dbeafe",
  blue50:  "#eff6ff", white: "#ffffff",
  gray50: "#f8fafc", gray100: "#f1f5f9", gray200: "#e2e8f0",
  gray400: "#94a3b8", gray500: "#64748b", gray600: "#475569",
  danger: "#dc2626",
};

function BuyTokenModal({ onClose, project, onBuy }) {
  const [amount, setAmount]               = useState("");
  const [openSelectCrypto, setOpenSelectCrypto] = useState(false);
  const [error, setError]                 = useState("");
  const [tokens, setTokens]               = useState(0);
  const [crypto, setCrypto]               = useState([]);
  const [selectedCrypto, setSelectedCrypto] = useState(null);
  const [cryptoPrice, setCryptoPrice]     = useState(null);
  const [cryptoBalance, setCryptoBalance] = useState(0);
  const [wantTokens, setWantTokens]       = useState("");
  const [inputMode, setInputMode]         = useState(null);

  const user  = JSON.parse(localStorage.getItem('user'));
  const token = user?.token;

  useEffect(() => {
    if (!project?.stage?.price) return;
    const price = Number(project.stage.price);

    if (inputMode === "AMOUNT") {
      if (!amount) { setWantTokens(""); setCryptoBalance(0); setError(""); return; }
      const n = Number(amount);
      if (n <= 0) { setError("Enter a valid amount"); return; }
      if (n < project.minBuy) { setError(`Minimum buy is ${project.minBuy}`); return; }
      if (n > project.maxBuy) { setError(`Maximum buy is ${project.maxBuy}`); return; }
      setError("");
      const calc = n / price;
      setWantTokens(calc.toFixed(4));
      setTokens(calc);
      if (cryptoPrice) setCryptoBalance((n / cryptoPrice).toFixed(6));
    }

    if (inputMode === "TOKENS") {
      if (!wantTokens) { setAmount(""); setCryptoBalance(0); setError(""); return; }
      const nt = Number(wantTokens);
      if (nt <= 0) { setError("Enter valid token amount"); return; }
      const calcAmt = nt * price;
      if (calcAmt < project.minBuy) { setError(`Minimum buy is ${project.minBuy}`); return; }
      if (calcAmt > project.maxBuy) { setError(`Maximum buy is ${project.maxBuy}`); return; }
      setError("");
      setAmount(calcAmt.toFixed(2));
      setTokens(nt);
      if (cryptoPrice) setCryptoBalance((calcAmt / cryptoPrice).toFixed(6));
    }
  }, [amount, project, wantTokens, selectedCrypto]);

  useEffect(() => {
    (async () => {
      const data = await axios.get(`http://localhost:5000/api/balance/balances/${user?.user?.id}`);
      setCrypto(data.data?.data);
    })();
  }, []);

  const fetchCryptoPrice = async (cryptoId) => {
    try {
      const id = cryptoId?.toLowerCase();
      const res = await axios.get("https://api.coingecko.com/api/v3/simple/price", {
        params: { ids: id, vs_currencies: "usd" },
      });
      setCryptoPrice(res.data[id].usd);
    } catch {
      setCryptoPrice(null);
    }
  };

  const canSubmit = !error && !!amount && !!selectedCrypto;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=DM+Mono:wght@400;500;700&display=swap');
        @keyframes modalIn {
          from { opacity:0; transform:scale(.96) translateY(12px); }
          to   { opacity:1; transform:scale(1) translateY(0); }
        }
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-6px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .modal-card   { animation: modalIn .3s cubic-bezier(.22,1,.36,1) both; }
        .dropdown-list{ animation: slideDown .2s cubic-bezier(.22,1,.36,1) both; }
        .close-btn:hover { background: #dbeafe !important; color: #1e40af !important; }
        .close-btn { transition: all .15s; }
        .crypto-row:hover { background: #eff6ff !important; }
        .crypto-row { transition: background .12s; }
        .confirm-btn:not(:disabled):hover { opacity:.88; transform:translateY(-1px); box-shadow:0 10px 28px rgba(37,99,235,.32) !important; }
        .confirm-btn { transition: all .2s cubic-bezier(.22,1,.36,1); }
        .inp:focus { outline:none; border-color:#3b82f6 !important; box-shadow:0 0 0 3px rgba(59,130,246,.15) !important; }
      `}</style>

      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position:"fixed",inset:0,zIndex:50,background:"rgba(13,27,62,0.5)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center" }}
      >
        {/* Modal */}
        <div
          className="modal-card"
          onClick={e => e.stopPropagation()}
          style={{ background:C.white,borderRadius:22,width:"100%",maxWidth:440,boxShadow:"0 24px 80px rgba(37,99,235,0.18)",border:`1px solid ${C.blue100}`,overflow:"hidden" }}
        >
          {/* Header */}
          <div style={{ background:`linear-gradient(135deg,${C.blue900} 0%,${C.blue700} 100%)`,padding:"22px 26px",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
            <div>
              <div style={{ fontSize:18,fontWeight:800,color:C.white }}>
                Buy {project.symbol}
              </div>
              <div style={{ fontSize:11,color:C.blue300,marginTop:3,letterSpacing:"0.06em" }}>
                {project?.stage?.price} USDT per token
              </div>
            </div>
            <button
              className="close-btn"
              onClick={onClose}
              style={{ width:34,height:34,borderRadius:999,border:`1px solid rgba(255,255,255,0.2)`,background:"rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:C.white }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ padding:"24px 26px", display:"flex", flexDirection:"column", gap:16 }}>

            {/* Select Crypto */}
            <div>
              <label style={{ fontSize:11,letterSpacing:"0.12em",textTransform:"uppercase",color:C.gray500,fontWeight:700,marginBottom:8,display:"block"}}>
                Pay With
              </label>
              <div style={{ position:"relative" }}>
                <button
                  onClick={() => setOpenSelectCrypto(!openSelectCrypto)}
                  style={{ width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 16px",background:C.blue50,border:`1px solid ${openSelectCrypto ? C.blue400 : C.blue200}`,borderRadius:12,cursor:"pointer",transition:"all .15s",boxShadow:openSelectCrypto?"0 0 0 3px rgba(59,130,246,.15)":"none" }}
                >
                  {selectedCrypto ? (
                    <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                      <img src={selectedCrypto.image} alt={selectedCrypto.cryptoName} style={{ width:28,height:28,borderRadius:"50%",border:`1px solid ${C.blue100}` }} />
                      <div style={{ textAlign:"left" }}>
                        <div style={{ fontSize:13,fontWeight:700,color:C.blue900 }}>{selectedCrypto.cryptoName}</div>
                        <div style={{ fontSize:11,color:C.gray500,textTransform:"uppercase" }}>{selectedCrypto.symbol}</div>
                      </div>
                    </div>
                  ) : (
                    <span style={{ fontSize:13,color:C.gray400 }}>Select a cryptocurrency</span>
                  )}
                  <ChevronDown size={16} color={C.blue400} style={{ transition:"transform .2s",transform:openSelectCrypto?"rotate(180deg)":"rotate(0deg)" }} />
                </button>

                {openSelectCrypto && (
                  <div className="dropdown-list" style={{ position:"absolute",top:"calc(100% + 6px)",left:0,right:0,zIndex:60,background:C.white,border:`1px solid ${C.blue100}`,borderRadius:12,boxShadow:"0 8px 32px rgba(37,99,235,0.14)",maxHeight:220,overflowY:"auto" }}>
                    {crypto.map((t) => (
                      <div
                        key={t.id}
                        className="crypto-row"
                        onClick={() => { setSelectedCrypto(t); setOpenSelectCrypto(false); fetchCryptoPrice(t.cryptoName); }}
                        style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 16px",cursor:"pointer" }}
                      >
                        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                          <img src={t.image} alt={t.cryptoName} style={{ width:28,height:28,borderRadius:"50%",border:`1px solid ${C.blue100}` }} />
                          <div>
                            <div style={{ fontSize:13,fontWeight:600,color:C.blue900 }}>{t.cryptoName}</div>
                            <div style={{ fontSize:11,color:C.gray400,textTransform:"uppercase",fontFamily:"'DM Mono',monospace" }}>{t.symbol}</div>
                          </div>
                        </div>
                        <span style={{ fontSize:12,fontWeight:700,color:C.blue600,fontFamily:"'DM Mono',monospace" }}>${t.balance}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* I Want Tokens */}
            <InputField
              label={`I Want (${project.symbol})`}
              value={wantTokens}
              placeholder="Number of tokens"
              onChange={(e) => { setInputMode("TOKENS"); setWantTokens(e.target.value); }}
            />

            {/* Pay Amount */}
            <InputField
              label={`Pay Amount (${project.acceptedCurrency})`}
              value={amount}
              placeholder={`Min ${project.minBuy}`}
              onChange={(e) => { setInputMode("AMOUNT"); setAmount(e.target.value); }}
            />

            {/* Debited Crypto */}
            <InputField
              label={`Debited Crypto (Balance: ${selectedCrypto?.balance || "0.00"})`}
              value={cryptoBalance}
              disabled
              placeholder="—"
            />

            {/* Summary box */}
            <div style={{ background:C.blue50,border:`1px solid ${C.blue100}`,borderRadius:12,padding:"14px 16px",display:"flex",flexDirection:"column",gap:10 }}>
              <Row label="Token Price"  value={`${project?.stage?.price} ${project.acceptedCurrency}`} />
              <div style={{ height:1,background:C.blue100 }} />
              <Row label="You Receive"  value={`${tokens.toFixed(4)} ${project.symbol}`} highlight />
            </div>

            {/* Error */}
            {error && (
              <div style={{ display:"flex",alignItems:"center",gap:8,padding:"10px 14px",background:"#fef2f2",border:"1px solid #fecaca",borderRadius:10 }}>
                <span style={{ fontSize:13,color:C.danger }}>{error}</span>
              </div>
            )}

            {/* Confirm */}
            <button
              className="confirm-btn"
              disabled={!canSubmit}
              onClick={() => onBuy(amount, selectedCrypto?.cryptoName, selectedCrypto?.cryptoSymbol, cryptoBalance)}
              style={{
                width:"100%", padding:"15px", borderRadius:12,
                fontFamily:"'Outfit',sans-serif", fontSize:15, fontWeight:800,
                letterSpacing:"0.04em", color:C.white, border:"none", cursor: canSubmit ? "pointer" : "not-allowed",
                background: canSubmit
                  ? `linear-gradient(135deg,${C.blue700} 0%,${C.blue500} 100%)`
                  : C.gray200,
                boxShadow: canSubmit ? `0 6px 24px rgba(37,99,235,.28)` : "none",
                color: canSubmit ? C.white : C.gray400,
              }}
            >
              {canSubmit ? `Confirm Purchase` : "Fill in all fields"}
            </button>

          </div>
        </div>
      </div>
    </>
  );
}

const InputField = ({ label, value, onChange, placeholder, disabled }) => (
  <div>
    <label style={{ fontSize:11,letterSpacing:"0.12em",textTransform:"uppercase",color:"#64748b",fontWeight:700,marginBottom:8,display:"block",fontFamily:"'DM Mono',monospace" }}>
      {label}
    </label>
    <input
      type="number"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      className="inp"
      style={{
        width:"100%", padding:"12px 16px", borderRadius:12,
        border:`1px solid #dbeafe`,
        background: disabled ? "#f8fafc" : "#eff6ff",
        fontSize:14, fontWeight:600, color: disabled ? "#94a3b8" : "#0d1b3e",
        fontFamily:"'DM Mono',monospace",
        boxSizing:"border-box", transition:"all .15s",
      }}
    />
  </div>
);

const Row = ({ label, value, highlight }) => (
  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
    <span style={{ fontSize:12,color:"#64748b",fontFamily:"'DM Mono',monospace" }}>{label}</span>
    <span style={{ fontSize:13,fontWeight:700,color: highlight ? "#1e40af" : "#0d1b3e",fontFamily:"'DM Mono',monospace" }}>{value}</span>
  </div>
);

export default BuyTokenModal;
