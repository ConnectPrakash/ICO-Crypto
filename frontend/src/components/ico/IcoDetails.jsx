import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import BuyTokenModal from "./BuyTokenModal";

const API_URL = "http://localhost:5000";

const fmt = (n) =>
  Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });

const timeLeft = (end) => {
  const diff = end - Date.now();
  if (diff <= 0) return "00h 00m 00s";
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
};

function useCountdown(end) {
  const [display, setDisplay] = useState(timeLeft(end));
  useEffect(() => {
    const t = setInterval(() => setDisplay(timeLeft(end)), 1000);
    return () => clearInterval(t);
  }, [end]);
  return display;
}

const C = {
  /* indigo banner palette */
  indigo900: "#1e1b4b",
  indigo700: "#4338ca",
  indigo600: "#4f46e5",
  indigo400: "#818cf8",
  indigo200: "#c7d2fe",
  indigo100: "#e0e7ff",
  indigo50:  "#eef2ff",
  /* blue body palette */
  blue900: "#0d1b3e", blue800: "#1a2f6b", blue700: "#1e40af",
  blue600: "#2563eb", blue500: "#3b82f6", blue400: "#60a5fa",
  blue300: "#93c5fd", blue200: "#bfdbfe", blue100: "#dbeafe",
  blue50:  "#eff6ff",
  white:   "#ffffff",
  gray50:  "#f8fafc", gray100: "#f1f5f9", gray200: "#e2e8f0",
  gray400: "#94a3b8", gray500: "#64748b", gray600: "#475569",
  success: "#16a34a", warning: "#d97706", danger: "#dc2626",
};

/* ── shared sub-components ── */
const StatCard = ({ label, value, accent }) => (
  <div style={{
    background: C.white, border: `1px solid ${C.blue100}`,
    borderRadius: 12, padding: "14px 18px",
    display: "flex", flexDirection: "column", gap: 5,
    boxShadow: "0 1px 4px rgba(37,99,235,0.06)",
  }}>
    <span style={{ fontSize: 10, letterSpacing: "0.13em", textTransform: "uppercase", color: C.gray400, }}>
      {label}
    </span>
    <span style={{ fontSize: 14, fontWeight: 700, color: accent || C.blue900 }}>
      {value}
    </span>
  </div>
);

const SectionTitle = ({ children }) => (
  <h3 style={{
    fontSize: 11, fontWeight: 700,
    letterSpacing: "0.15em", textTransform: "uppercase", color: C.gray400,
    marginBottom: 14, display: "flex", alignItems: "center", gap: 8, margin: "0 0 14px",
  }}>
    <span style={{ display: "inline-block", width: 3, height: 13, borderRadius: 99, background: `linear-gradient(180deg,${C.indigo600},${C.blue600})`, flexShrink: 0 }} />
    {children}
  </h3>
);

const Card = ({ children, style = {} }) => (
  <div style={{
    background: C.white, border: `1px solid ${C.blue100}`,
    borderRadius: 16, padding: "22px 24px",
    boxShadow: "0 2px 12px rgba(37,99,235,0.06)", ...style,
  }}>
    {children}
  </div>
);

const Tag = ({ children, color, bg, border }) => (
  <span style={{
    fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase",
    padding: "4px 11px", borderRadius: 999,
    border: `1px solid ${border}`, background: bg, color,
     whiteSpace: "nowrap",
  }}>{children}</span>
);

/* ── MAIN ── */
export default function IcoDetails() {
  const { id } = useParams();
  const [project, setProject]           = useState(null);
  const [loading, setLoading]           = useState(true);
  const [openBuy, setOpenBuy]           = useState(false);
  const [showSuccess, setShowSuccess]   = useState(false);
  const [purchaseInfo, setPurchaseInfo] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get(`${API_URL}/api/ico/icos/${id}`);
        setProject(res.data.project);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const endDate  = project?.stage?.endDate ? new Date(project.stage.endDate) : null;
  const countdown = useCountdown(endDate);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: C.gray50, display: "flex", alignItems: "center", justifyContent: "center", color: C.gray400, fontSize: 13, letterSpacing: "0.1em" }}>
      <span style={{ animation: "pulse 1.5s ease-in-out infinite" }}>Loading ICO…</span>
    </div>
  );
  if (!project) return (
    <div style={{ minHeight: "100vh", background: C.gray50, display: "flex", alignItems: "center", justifyContent: "center", color: C.danger, fontSize: 14 }}>
      ICO not found
    </div>
  );

  const total    = project.totalSupply;
  const remaining = project.remainingSupply;
  const sold     = total - remaining;
  const progress = Math.min(100, Math.round((sold / total) * 100));

  const now   = new Date();
  const start = new Date(project?.stage?.startDate);
  const end   = new Date(project?.stage?.endDate);

  let status = "UPCOMING";
  let statusColor = C.warning; let statusBg = "#fffbeb"; let statusBorder = "#fde68a";
  if (now >= start && now <= end)  { status = "LIVE";  statusColor = C.success; statusBg = "#f0fdf4"; statusBorder = "#bbf7d0"; }
  else if (now > end)               { status = "ENDED"; statusColor = C.danger;  statusBg = "#fef2f2"; statusBorder = "#fecaca"; }

  const handleBuy = async (amount, cryptoId, cryptoSymbol, cryptoBalance) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("user"));
      const token = currentUser?.token;
      await axios.post(
        `${API_URL}/api/ico/buy`,
        { projectId: project._id, amount: Number(amount), cryptoId, cryptoSymbol, stageId: project.stage._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOpenBuy(false);
      setShowSuccess(true);
      setPurchaseInfo({ amount, cryptoSymbol, cryptoBalance });
    } catch (error) {
      alert(error.response?.data?.message || "Purchase failed");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.gray50, color: C.blue900 }}>

      <style>{`
     

        @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:.4} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer{ 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        @keyframes blink  { 0%,100%{opacity:1} 50%{opacity:.25} }

        .fu  { animation: fadeUp .5s cubic-bezier(.22,1,.36,1) both; }
        .fu1 { animation-delay:.04s } .fu2 { animation-delay:.1s }
        .fu3 { animation-delay:.16s } .fu4 { animation-delay:.22s }
        .fu5 { animation-delay:.28s }

        .buy-btn { transition: all .2s cubic-bezier(.22,1,.36,1); }
        .buy-btn:hover  { opacity:.88; transform:translateY(-2px); }
        .buy-btn:active { transform:translateY(0); }

        .doc-link { transition: all .18s; }
        .doc-link:hover { background:#eff6ff!important; border-color:#60a5fa!important; color:#1e40af!important; }

        /* ── responsive ── */
        .ico-wrap    { max-width:1240px; margin:0 auto; padding:0 16px; }
        .main-grid   { display:grid; grid-template-columns:1fr 320px; gap:18px; align-items:start; }
        .left-col    { display:flex; flex-direction:column; gap:16px; }
        .sticky-panel{ position:sticky; top:20px; }
        .stat-grid   { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:10px; }
        .hero-row    { display:flex; align-items:flex-start; justify-content:space-between; flex-wrap:wrap; gap:16px; padding-bottom:32px; }
        .hero-left   { display:flex; align-items:center; gap:18px; }
        .tag-row     { display:flex; flex-wrap:wrap; gap:7px; margin-top:10px; }

        /* tablet */
        @media(max-width:900px) {
          .main-grid    { grid-template-columns:1fr; }
          .sticky-panel { position:static; }
        }

        /* mobile */
        @media(max-width:600px) {
          .ico-wrap  { padding:0 12px; }
          .hero-left { gap:12px; }
          .token-logo{ width:60px!important; height:60px!important; border-radius:14px!important; }
          .token-logo img { width:38px!important; height:38px!important; }
          .hero-title { font-size:22px!important; }
          .hero-symbol{ font-size:13px!important; }
          .countdown-box { width:100%!important; padding:12px 16px!important; }
          .countdown-val { font-size:20px!important; }
          .progress-card { padding:18px 16px 0!important; }
          .buy-panel-body{ padding:16px!important; }
          .buy-panel-hdr { padding:16px!important; }
          .card-pad      { padding:18px 16px!important; }
          .success-modal { padding:28px 20px!important; }
          .stat-grid     { grid-template-columns:repeat(2,1fr)!important; }
        }
      `}</style>

      {/* ══════════════════════════════════════════
          HERO BANNER  — indigo-900 → indigo-700 → indigo-600
      ══════════════════════════════════════════ */}
      <div style={{
        background: `linear-gradient(to bottom right, ${C.indigo900}, ${C.indigo700}, ${C.indigo600})`,
        padding: "44px 0 0",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* decorative blobs */}
        <div style={{ position:"absolute",top:-100,right:-80,width:380,height:380,borderRadius:"50%",background:"rgba(255,255,255,0.04)",pointerEvents:"none" }} />
        <div style={{ position:"absolute",bottom:-60,left:60,width:200,height:200,borderRadius:"50%",background:"rgba(255,255,255,0.03)",pointerEvents:"none" }} />
        {/* dot grid */}
        <div style={{ position:"absolute",inset:0,pointerEvents:"none",backgroundImage:"radial-gradient(rgba(255,255,255,0.06) 1px,transparent 1px)",backgroundSize:"28px 28px" }} />

        <div className="ico-wrap" style={{ position:"relative", zIndex:2 }}>

          {/* header row */}
          <div className="fu fu1 hero-row">
            <div className="hero-left">

              {/* token logo */}
              <div className="token-logo" style={{ width:76,height:76,borderRadius:18,background:"rgba(255,255,255,0.1)",border:"2px solid rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,boxShadow:"0 8px 28px rgba(0,0,0,0.25)" }}>
                <img
                  src={project.tokenImage ? `${API_URL}/${project.tokenImage}` : "/token-placeholder.png"}
                  alt={project.name}
                  style={{ width:48,height:48,objectFit:"contain" }}
                />
              </div>

              <div>
                <h1 className="hero-title" style={{ fontSize:30,fontWeight:800,color:C.white,margin:0,lineHeight:1.15 }}>
                  {project.name}
                  <span className="hero-symbol" style={{ fontSize:16,fontWeight:600,color:C.indigo200,marginLeft:8 }}>
                    ({project.symbol})
                  </span>
                </h1>

                <div className="tag-row">
                  {/* status badge */}
                  <span style={{ display:"inline-flex",alignItems:"center",gap:6,padding:"4px 12px",borderRadius:999,fontSize:10,fontWeight:700,letterSpacing:"0.12em",textTransform:"uppercase",background:statusBg,border:`1px solid ${statusBorder}`,color:statusColor }}>
                    <span style={{ width:6,height:6,borderRadius:"50%",background:statusColor,animation:status==="LIVE"?"blink 1.4s ease-in-out infinite":"none" }} />
                    {status}
                  </span>
                  <Tag color="#15803d" bg="#f0fdf4" border="#bbf7d0">✓ KYC</Tag>
                  <Tag color={C.indigo700} bg={C.indigo50} border={C.indigo100}>⬡ Audited</Tag>
                </div>
              </div>
            </div>

            {/* countdown */}
            {status === "LIVE" && (
              <div className="countdown-box" style={{ background:"rgba(255,255,255,0.1)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:14,padding:"14px 24px",textAlign:"center",backdropFilter:"blur(8px)",flexShrink:0 }}>
                <div style={{ fontSize:9,letterSpacing:"0.18em",textTransform:"uppercase",color:C.indigo200,marginBottom:6 }}>Sale Ends In</div>
                <div className="countdown-val" style={{ fontSize:24,fontWeight:700,color:C.white,letterSpacing:"0.04em" }}>
                  {countdown}
                </div>
              </div>
            )}
          </div>

          {/* progress card — bottom of banner, bleeds into body */}
          <div className="fu fu2 progress-card" style={{ background:C.white,borderRadius:"14px 14px 0 0",padding:"22px 24px 0",boxShadow:"0 -4px 24px rgba(79,70,229,0.12)" }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:10,flexWrap:"wrap",gap:6 }}>
              <span style={{fontWeight:700,fontSize:13,color:C.blue900 }}>Token Sale Progress</span>
              <span style={{ fontSize:18,fontWeight:700,color:C.indigo600 }}>{progress}%</span>
            </div>

            <div style={{ height:9,borderRadius:99,background:C.indigo100,overflow:"hidden",position:"relative" }}>
              <div style={{ height:"100%",width:`${progress}%`,borderRadius:99,background:`linear-gradient(90deg,${C.indigo900} 0%,${C.indigo700} 50%,${C.indigo400} 100%)`,boxShadow:`0 0 12px rgba(99,102,241,0.4)`,transition:"width 1s cubic-bezier(.22,1,.36,1)",position:"relative" }}>
                <div style={{ position:"absolute",inset:0,backgroundImage:"linear-gradient(90deg,transparent,rgba(255,255,255,0.35),transparent)",backgroundSize:"400px 100%",animation:"shimmer 2.2s ease-in-out infinite" }} />
              </div>
            </div>

            <div style={{ display:"flex",justifyContent:"space-between",padding:"9px 0 18px" }}>
              <span style={{ fontSize:11,color:C.gray400 }}>{fmt(sold)} Sold</span>
              <span style={{ fontSize:11,color:C.gray400 }}>{fmt(remaining)} Remaining</span>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          BODY
      ══════════════════════════════════════════ */}
      <div className="ico-wrap" style={{ paddingBottom:72 }}>
        <div className="main-grid">

          {/* ── LEFT ── */}
          <div className="left-col">

            {/* Sale Details — continues from progress bar */}
            <div className="fu fu3">
              <Card className="card-pad" style={{ borderRadius:"0 0 16px 16px", borderTop:"none", boxShadow:"0 4px 16px rgba(79,70,229,0.07)" }}>
                <SectionTitle>Sale Details</SectionTitle>
                <div className="stat-grid">
                  <StatCard label="Token Price"  value={`${project?.stage?.price} USDT`} accent={C.indigo700} />
                  <StatCard label="Currency"     value={project?.acceptedCurrency} />
                  <StatCard label="Min Buy"      value={fmt(project.minBuy)} />
                  <StatCard label="Max Buy"      value={fmt(project.maxBuy)} />
                  <StatCard label="Sale Start"   value={new Date(project?.stage?.startDate).toLocaleDateString("en-US",{day:"numeric",month:"short",year:"numeric"})} />
                  <StatCard label="Sale End"     value={new Date(project?.stage?.endDate).toLocaleDateString("en-US",{day:"numeric",month:"short",year:"numeric"})} />
                </div>
              </Card>
            </div>

            {/* Tokenomics */}
            <div className="fu fu4">
              <Card className="card-pad">
                <SectionTitle>Tokenomics</SectionTitle>
                <div className="stat-grid">
                  <StatCard label="Total Supply"   value={fmt(project.totalSupply)}   accent={C.indigo700} />
                  <StatCard label="Initial Supply" value={fmt(project.initialSupply)} />
                  <StatCard label="Decimals"       value={project.decimals || 18} />
                </div>
              </Card>
            </div>

            {/* Vesting */}
            {project.vesting?.enabled && (
              <div className="fu fu4">
                <Card className="card-pad">
                  <SectionTitle>Vesting Schedule</SectionTitle>
                  <div className="stat-grid">
                    <StatCard label="Lock Period"  value={`${project.vesting.lockPeriodDays} days`} accent={C.indigo700} />
                    <StatCard label="Release Type" value={project.vesting.releaseType} />
                    <StatCard label="Per Cycle"    value={`${project.vesting.releasePercentPerCycle}%`} />
                  </div>
                </Card>
              </div>
            )}

            {/* About */}
            <div className="fu fu5">
              <Card className="card-pad">
                <SectionTitle>About Project</SectionTitle>
                <p style={{ fontSize:14,lineHeight:1.85,color:C.gray600,margin:0 }}>
                  {project.description || "No description available."}
                </p>
              </Card>
            </div>
          </div>

          {/* ── RIGHT — sticky buy panel ── */}
          <div className="fu fu3 sticky-panel">
            <div style={{ background:C.white,border:`1px solid ${C.indigo100}`,borderRadius:18,overflow:"hidden",boxShadow:"0 4px 28px rgba(79,70,229,0.13)" }}>

              {/* panel header */}
              <div className="buy-panel-hdr" style={{ background:`linear-gradient(to bottom right,${C.indigo900},${C.indigo700},${C.indigo600})`,padding:"20px 24px" }}>
                <div style={{ fontSize:17,fontWeight:800,color:C.white }}>
                  Buy {project.symbol}
                </div>
                <div style={{ fontSize:11,color:C.indigo200,marginTop:3,letterSpacing:"0.06em" }}>
                  Current Stage · {project?.stage?.price} USDT
                </div>
              </div>

              <div className="buy-panel-body" style={{ padding:"20px 24px" }}>
                {status !== "LIVE" ? (
                  <div style={{ textAlign:"center",padding:"36px 0",color:C.gray400,fontSize:12,letterSpacing:"0.1em" }}>
                    {status === "UPCOMING" ? "⏳ SALE NOT STARTED" : "🔒 SALE ENDED"}
                  </div>
                ) : (
                  <>
                    {[["Price",`${project?.stage?.price} USDT`],["Min Buy",fmt(project.minBuy)],["Max Buy",fmt(project.maxBuy)]].map(([k,v]) => (
                      <div key={k} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 0",borderBottom:`1px solid ${C.indigo50}`,fontSize:13 }}>
                        <span style={{ color:C.gray500 }}>{k}</span>
                        <span style={{ color:C.blue900,fontWeight:700 }}>{v}</span>
                      </div>
                    ))}

                    {/* countdown mini */}
                    <div style={{ marginTop:14,padding:"10px 14px",borderRadius:10,background:C.indigo50,border:`1px solid ${C.indigo100}`,display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:12 }}>
                      <span style={{ color:C.gray500 }}>Ends in</span>
                      <span style={{ color:C.indigo700,fontWeight:700 }}>{countdown}</span>
                    </div>

                    <button
                      onClick={() => setOpenBuy(true)}
                      className="buy-btn"
                      style={{ marginTop:16,width:"100%",padding:"14px",borderRadius:12,fontSize:14,fontWeight:800,letterSpacing:"0.06em",color:C.white,border:"none",cursor:"pointer",background:`linear-gradient(to bottom right,${C.indigo900},${C.indigo700},${C.indigo600})`,boxShadow:"0 6px 22px rgba(79,70,229,0.32)" }}
                    >
                      BUY {project.symbol}
                    </button>

                    {openBuy && (
                      <BuyTokenModal onClose={() => setOpenBuy(false)} project={project} onBuy={handleBuy} />
                    )}
                  </>
                )}

                {/* Documents */}
                <div style={{ marginTop:20,paddingTop:18,borderTop:`1px solid ${C.indigo50}` }}>
                  <div style={{ fontSize:9,letterSpacing:"0.18em",textTransform:"uppercase",color:C.gray400,marginBottom:10}}>
                    Documents
                  </div>
                  {project.whitepaper ? (
                    <a
                      href={`${API_URL}/${project.whitepaper}`}
                      target="_blank" rel="noopener noreferrer"
                      className="doc-link"
                      style={{ display:"inline-flex",alignItems:"center",gap:7,fontSize:12,fontWeight:600,color:C.indigo600,border:`1px solid ${C.indigo200}`,borderRadius:8,padding:"7px 13px",textDecoration:"none",letterSpacing:"0.06em" }}
                    >
                      ↗ Whitepaper
                    </a>
                  ) : (
                    <span style={{ fontSize:12,color:C.gray400 }}>No documents</span>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* ══════════════════════════════════════════
          SUCCESS MODAL
      ══════════════════════════════════════════ */}
      {showSuccess && (
        <div style={{ position:"fixed",inset:0,background:"rgba(30,27,75,0.55)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,backdropFilter:"blur(6px)",padding:"16px" }}>
          <div className="success-modal" style={{ background:C.white,border:`1px solid ${C.indigo100}`,borderRadius:22,padding:"38px 36px",width:"100%",maxWidth:420,textAlign:"center",boxShadow:"0 24px 80px rgba(79,70,229,0.22)",animation:"fadeUp .4s cubic-bezier(.22,1,.36,1) both" }}>
            <div style={{ width:68,height:68,borderRadius:"50%",background:"#f0fdf4",border:"1px solid #bbf7d0",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 22px",fontSize:26,color:C.success }}>
              ✓
            </div>
            <h2 style={{fontSize:21,fontWeight:800,color:C.blue900,margin:"0 0 8px" }}>
              Purchase Complete
            </h2>
            <p style={{ fontSize:13,color:C.gray500,margin:"0 0 24px",lineHeight:1.7 }}>
              Your tokens have been successfully purchased and will appear in your portfolio.
            </p>

            {purchaseInfo && (
              <div style={{ background:C.indigo50,border:`1px solid ${C.indigo100}`,borderRadius:12,padding:"16px 18px",marginBottom:22,display:"flex",flexDirection:"column",gap:11 }}>
                {[
                  ["Tokens Received", `${fmt(purchaseInfo.amount)} ${project.symbol}`],
                  ["Amount Paid",     `${purchaseInfo.cryptoBalance} ${purchaseInfo.cryptoSymbol}`],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:"flex",justifyContent:"space-between",fontSize:13 }}>
                    <span style={{ color:C.gray500 }}>{k}</span>
                    <span style={{ color:C.blue900,fontWeight:700 }}>{v}</span>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowSuccess(false)}
              className="buy-btn"
              style={{ width:"100%",padding:"13px",borderRadius:12,fontSize:14,fontWeight:800,letterSpacing:"0.06em",color:C.white,border:"none",cursor:"pointer",background:`linear-gradient(to bottom right,${C.indigo900},${C.indigo700},${C.indigo600})`,boxShadow:"0 6px 22px rgba(79,70,229,0.28)" }}
            >
              DONE
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
