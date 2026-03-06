import React, { useEffect, useState, useRef } from "react";
import { ArrowUp, ArrowDown, Wifi, WifiOff, TrendingUp } from "lucide-react";

// Inline SVG icons — no external image dependency
const CoinIcon = ({ symbol, size = 42 }) => {
  const icons = {
    BTCUSDT: (
      // Bitcoin — orange circle with ₿
      <svg viewBox="0 0 42 42" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        <circle cx="21" cy="21" r="21" fill="#F7931A"/>
        <text x="21" y="27" textAnchor="middle" fontSize="20" fontWeight="bold" fill="white" fontFamily="Arial, sans-serif">₿</text>
      </svg>
    ),
    ETHUSDT: (
      // Ethereum — dark blue with Ξ
      <svg viewBox="0 0 42 42" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        <circle cx="21" cy="21" r="21" fill="#627EEA"/>
        <polygon points="21,8 14,22 21,26 28,22" fill="white" opacity="0.9"/>
        <polygon points="21,28 14,24 21,34 28,24" fill="white" opacity="0.7"/>
      </svg>
    ),
    BNBUSDT: (
      // BNB — yellow with diamond
      <svg viewBox="0 0 42 42" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        <circle cx="21" cy="21" r="21" fill="#F3BA2F"/>
        <polygon points="21,10 26,15 21,20 16,15" fill="white"/>
        <polygon points="21,22 26,27 21,32 16,27" fill="white"/>
        <polygon points="11,17 16,22 11,27" fill="white"/>
        <polygon points="31,17 26,22 31,27" fill="white"/>
      </svg>
    ),
    SOLUSDT: (
      // Solana — purple gradient with lines
      <svg viewBox="0 0 42 42" width={size} height={size} xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sol-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9945FF"/>
            <stop offset="100%" stopColor="#14F195"/>
          </linearGradient>
        </defs>
        <circle cx="21" cy="21" r="21" fill="url(#sol-grad)"/>
        <rect x="12" y="14" width="18" height="3" rx="1.5" fill="white"/>
        <rect x="12" y="19.5" width="18" height="3" rx="1.5" fill="white"/>
        <rect x="12" y="25" width="18" height="3" rx="1.5" fill="white"/>
      </svg>
    ),
  };
  return icons[symbol] || (
    <svg viewBox="0 0 42 42" width={size} height={size}>
      <circle cx="21" cy="21" r="21" fill="#6b7280"/>
      <text x="21" y="27" textAnchor="middle" fontSize="14" fill="white" fontFamily="Arial">?</text>
    </svg>
  );
};

const INITIAL_COINS = [
  { name: "Bitcoin",  symbol: "BTCUSDT", price: null, change: "0.00", prev: null },
  { name: "Ethereum", symbol: "ETHUSDT", price: null, change: "0.00", prev: null },
  { name: "BNB",      symbol: "BNBUSDT", price: null, change: "0.00", prev: null },
  { name: "Solana",   symbol: "SOLUSDT", price: null, change: "0.00", prev: null },
];

export default function LivePrices() {
  const [coins, setCoins]         = useState(INITIAL_COINS);
  const [connected, setConnected] = useState(false);
  const [flashes, setFlashes]     = useState({});
  const wsRef = useRef(null);

  useEffect(() => {
    const connect = () => {
      const streams = INITIAL_COINS
        .map(c => `${c.symbol.toLowerCase()}@miniTicker`)
        .join("/");

      const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);
      wsRef.current = ws;

      ws.onopen  = () => setConnected(true);
      ws.onerror = () => { setConnected(false); ws.close(); };
      ws.onclose = () => { setConnected(false); setTimeout(connect, 3000); };

      ws.onmessage = (event) => {
        try {
          const { data } = JSON.parse(event.data);
          if (!data?.s || !data?.c || !data?.o) return;

          const last = parseFloat(data.c);
          const open = parseFloat(data.o);
          if (isNaN(last) || isNaN(open) || open === 0) return;

          const pct = ((last - open) / open) * 100;

          setCoins(prev => prev.map(c => {
            if (c.symbol !== data.s) return c;
            const dir = c.price !== null
              ? (last > parseFloat(c.price) ? "up" : last < parseFloat(c.price) ? "dn" : null)
              : null;
            if (dir) {
              setFlashes(f => ({ ...f, [data.s]: dir }));
              setTimeout(() => setFlashes(f => { const n = {...f}; delete n[data.s]; return n; }), 600);
            }
            return { ...c, prev: c.price, price: last.toFixed(2), change: pct.toFixed(2) };
          }));
        } catch {}
      };
    };

    connect();
    return () => wsRef.current?.close();
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .lp { font-family: 'Plus Jakarta Sans', sans-serif; }
        .lp * { box-sizing: border-box; }

        .lp-section {
          width: 100%; padding: 52px 0;
          background: #fff;
        }
        .lp-inner { max-width: 1200px; margin: 0 auto; padding: 0 28px; }

        .lp-hdr {
          display: flex; align-items: flex-end; justify-content: space-between;
          margin-bottom: 28px; flex-wrap: wrap; gap: 12px;
        }
        .lp-title {
          font-size: 22px; font-weight: 800; color: #111827;
          display: flex; align-items: center; gap: 10px;
        }
        .lp-title-icon {
          width: 36px; height: 36px; border-radius: 10px;
          background: #eef2ff;
          display: flex; align-items: center; justify-content: center;
        }
        .lp-sub { font-size: 13px; color: #9ca3af; margin-top: 3px; font-weight: 500; }

        .lp-live {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 20px;
          font-size: 11.5px; font-weight: 700;
          border: 1px solid;
          transition: all .3s;
        }
        .lp-live.on  { background: #f0fdf4; color: #16a34a; border-color: #bbf7d0; }
        .lp-live.off { background: #fef2f2; color: #dc2626; border-color: #fecaca; }
        .lp-live-dot {
          width: 7px; height: 7px; border-radius: 50%;
          transition: background .3s;
        }
        .lp-live.on  .lp-live-dot { background: #22c55e; box-shadow: 0 0 6px #22c55e; }
        .lp-live.off .lp-live-dot { background: #ef4444; }

        .lp-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 1024px) { .lp-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 560px)  { .lp-grid { grid-template-columns: 1fr; } }

        .lp-card {
          background: #fff;
          border: 1px solid #f0f0f0;
          border-radius: 16px;
          padding: 20px;
          transition: box-shadow .2s, border-color .2s, transform .2s;
          position: relative; overflow: hidden;
          cursor: default;
        }
        .lp-card:hover {
          box-shadow: 0 8px 28px rgba(0,0,0,0.07);
          transform: translateY(-3px);
          border-color: #e0e7ff;
        }

        .lp-card::before {
          content: ''; position: absolute; inset: 0;
          border-radius: 16px; pointer-events: none;
          opacity: 0; transition: opacity .1s;
        }
        .lp-card.flash-up::before { opacity: 1; }
        .lp-card.flash-dn::before { opacity: 1; }

        .lp-coin-hdr { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
        .lp-coin-icon {
          width: 42px; height: 42px; border-radius: 12px;
          overflow: hidden; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .lp-coin-name { font-size: 14px; font-weight: 700; color: #111827; line-height: 1.2; }
        .lp-coin-sym  { font-size: 11.5px; color: #9ca3af; font-weight: 600; margin-top: 1px; }

        .lp-rank {
          margin-left: auto; padding: 2px 8px; border-radius: 6px;
          font-size: 10.5px; font-weight: 700;
          background: #f3f4f6; color: #6b7280;
        }

        .lp-divider { height: 1px; background: #f5f5f5; margin-bottom: 14px; }

        .lp-price-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; }
        .lp-price {
          font-size: 20px; font-weight: 800; color: #111827;
          letter-spacing: -.02em; line-height: 1;
          transition: color .3s;
          font-variant-numeric: tabular-nums;
        }
        .lp-price.up { color: #16a34a; }
        .lp-price.dn { color: #dc2626; }

        .lp-change {
          display: inline-flex; align-items: center; gap: 3px;
          padding: 5px 9px; border-radius: 8px;
          font-size: 12px; font-weight: 700; flex-shrink: 0;
          transition: background .3s, color .3s;
        }
        .lp-change.up { background: #f0fdf4; color: #16a34a; }
        .lp-change.dn { background: #fef2f2; color: #dc2626; }

        .lp-bar-wrap { margin-top: 14px; height: 3px; border-radius: 3px; background: #f3f4f6; overflow: hidden; }
        .lp-bar {
          height: 100%; border-radius: 3px;
          transition: width .6s ease, background .3s;
        }
        .lp-bar.up { background: linear-gradient(90deg, #86efac, #22c55e); }
        .lp-bar.dn { background: linear-gradient(90deg, #fca5a5, #ef4444); }

        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .lp-skel {
          border-radius: 6px;
          background: linear-gradient(90deg,#f3f4f6 25%,#e9ebee 50%,#f3f4f6 75%);
          background-size: 400px 100%;
          animation: shimmer 1.4s infinite;
        }

        @keyframes lp-pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .lp-pulse { animation: lp-pulse 1.8s ease-in-out infinite; }

        @keyframes lp-in { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        .lp-card:nth-child(1) { animation: lp-in .3s .04s ease both; }
        .lp-card:nth-child(2) { animation: lp-in .3s .10s ease both; }
        .lp-card:nth-child(3) { animation: lp-in .3s .16s ease both; }
        .lp-card:nth-child(4) { animation: lp-in .3s .22s ease both; }
      `}</style>

      <section className="lp lp-section">
        <div className="lp-inner">

          <div className="lp-hdr">
            <div>
              <div className="lp-title">
                <div className="lp-title-icon">
                  <TrendingUp size={18} color="#4f46e5" />
                </div>
                Live Cryptocurrency Prices
              </div>
              <div className="lp-sub">Real-time prices via Binance WebSocket</div>
            </div>

            <div className={`lp-live ${connected ? "on" : "off"}`}>
              <div className={`lp-live-dot${connected ? " lp-pulse" : ""}`} />
              {connected ? "Live" : "Reconnecting…"}
              {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            </div>
          </div>

          <div className="lp-grid">
            {coins.map((coin, idx) => {
              const changeVal = Number(coin.change) || 0;
              const isUp      = changeVal >= 0;
              const dir       = isUp ? "up" : "dn";
              const flash     = flashes[coin.symbol];
              const barWidth  = Math.min(Math.abs(changeVal) * 8, 100);
              const isLoaded  = coin.price !== null;

              return (
                <div
                  key={idx}
                  className={`lp-card${flash ? ` flash-${flash}` : ""}`}
                >
                  <div className="lp-coin-hdr">
                    <div className="lp-coin-icon">
                      <CoinIcon symbol={coin.symbol} size={42} />
                    </div>
                    <div>
                      <div className="lp-coin-name">{coin.name}</div>
                      <div className="lp-coin-sym">{coin.symbol.replace("USDT", "")}/USDT</div>
                    </div>
                    <div className="lp-rank">#{idx + 1}</div>
                  </div>

                  <div className="lp-divider" />

                  {isLoaded ? (
                    <>
                      <div className="lp-price-row">
                        <div className={`lp-price${flash ? ` ${flash}` : ""}`}>
                          ${Number(coin.price).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                        <span className={`lp-change ${dir}`}>
                          {isUp ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
                          {Math.abs(changeVal).toFixed(2)}%
                        </span>
                      </div>
                      <div className="lp-bar-wrap">
                        <div className={`lp-bar ${dir}`} style={{ width: `${barWidth}%` }} />
                      </div>
                    </>
                  ) : (
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                        <div className="lp-skel" style={{ height: 24, width: "55%" }} />
                        <div className="lp-skel" style={{ height: 28, width: 64, borderRadius: 8 }} />
                      </div>
                      <div className="lp-bar-wrap" style={{ marginTop: 14 }}>
                        <div className="lp-skel" style={{ height: 3, width: "100%", borderRadius: 3 }} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>
    </>
  );
}
