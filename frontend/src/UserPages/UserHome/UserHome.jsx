/**
 * ═══════════════════════════════════════════════════════════
 *  NEXUS ICO — Premium Web3 Landing Page
 *  Theme: White + Blue (Light, Professional, Vibrant)
 *  Stack: React + Tailwind CSS + Framer Motion + Recharts
 * ═══════════════════════════════════════════════════════════
 */

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import {
  Shield, Globe, Zap, RefreshCcw, ChevronDown,
  Twitter, Github, Send, Linkedin, ArrowRight, Check,
  TrendingUp, Lock, Eye, Wallet, Bell, BarChart2, Star,
  Menu, X, ExternalLink, Play
} from "lucide-react";

/* ─────────────────────────────────────────────
   GLOBAL STYLES — WHITE + BLUE THEME
───────────────────────────────────────────── */


/* ─────────────────────────────────────────────
   FADE IN WRAPPER
───────────────────────────────────────────── */
const FadeIn = ({ children, delay = 0, direction = "up", className = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-70px" });
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === "up" ? 36 : direction === "down" ? -36 : 0,
      x: direction === "left" ? 36 : direction === "right" ? -36 : 0,
      scale: direction === "scale" ? 0.93 : 1,
    },
    visible: { opacity: 1, y: 0, x: 0, scale: 1, transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] } },
  };
  return (
    <motion.div ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} variants={variants} className={className}>
      {children}
    </motion.div>
  );
};

/* ─────────────────────────────────────────────
   ANIMATED COUNTER
───────────────────────────────────────────── */
const Counter = ({ target, prefix = "", suffix = "", duration = 1800 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const step = () => {
      const p = Math.min((Date.now() - start) / duration, 1);
      setCount(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target, duration]);
  return <span ref={ref} className="font-display">{prefix}{count.toLocaleString()}{suffix}</span>;
};

/* ─────────────────────────────────────────────
   COUNTDOWN TIMER
───────────────────────────────────────────── */
const Countdown = () => {
  const targetTime = useRef(Date.now() + 32 * 86400000 + 14 * 3600000);
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, targetTime.current - Date.now());
      setT({ d: Math.floor(diff / 86400000), h: Math.floor((diff % 86400000) / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const Block = ({ val, label }) => (
    <div className="flex flex-col items-center">
      <div className="glass-white rounded-xl px-4 py-3 min-w-[62px] text-center mb-2 shadow-sm">
        <span className="font-display text-3xl md:text-4xl font-extrabold text-blue-700 tabular-nums">{String(val).padStart(2, "0")}</span>
      </div>
      <span className="text-[10px] text-blue-400 font-semibold tracking-widest uppercase">{label}</span>
    </div>
  );
  return (
    <div className="flex gap-3 md:gap-4 justify-center">
      <Block val={t.d} label="Days" />
      <span className="text-blue-400 text-2xl font-bold self-center pb-5">:</span>
      <Block val={t.h} label="Hours" />
      <span className="text-blue-400 text-2xl font-bold self-center pb-5">:</span>
      <Block val={t.m} label="Mins" />
      <span className="text-blue-400 text-2xl font-bold self-center pb-5">:</span>
      <Block val={t.s} label="Secs" />
    </div>
  );
};

/* ─────────────────────────────────────────────
   BLOBS — light blue
───────────────────────────────────────────── */
const Blobs = ({ variant = "default" }) => {
  const sets = {
    default: [
      { color: "#bfdbfe", size: 520, top: "5%",   left: "-8%",  delay: "0s",   opacity: 0.7 },
      { color: "#c7d2fe", size: 380, top: "55%",  right: "-5%", delay: "3s",   opacity: 0.5 },
      { color: "#bae6fd", size: 300, bottom: "8%",left: "35%",  delay: "1.5s", opacity: 0.5 },
    ],
    soft: [
      { color: "#dbeafe", size: 500, top: "10%", left: "10%",   delay: "0s",   opacity: 0.9 },
      { color: "#e0e7ff", size: 350, bottom: "5%",right: "5%",  delay: "2s",   opacity: 0.7 },
    ],
    hero: [
      { color: "#93c5fd", size: 600, top: "-10%", left: "-15%", delay: "0s",   opacity: 0.4 },
      { color: "#a5b4fc", size: 450, top: "40%", right: "-10%", delay: "2.5s", opacity: 0.35 },
      { color: "#7dd3fc", size: 300, bottom: "0%",left: "40%",  delay: "1s",   opacity: 0.3 },
    ],
  };
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {(sets[variant] || sets.default).map((b, i) => (
        <div key={i} className="blob" style={{ width: b.size, height: b.size, background: b.color, top: b.top, left: b.left, right: b.right, bottom: b.bottom, animationDelay: b.delay, opacity: b.opacity }} />
      ))}
    </div>
  );
};

/* ─────────────────────────────────────────────
   COIN SVG
───────────────────────────────────────────── */
const Coin = ({ color = "#1d4ed8", size = 60, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
    <defs>
      <linearGradient id={`cg${size}${color.replace("#","")}`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={color} />
        <stop offset="100%" stopColor={color} stopOpacity="0.55" />
      </linearGradient>
      <filter id={`cs${size}`}><feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={color} floodOpacity="0.25"/></filter>
    </defs>
    <ellipse cx="32" cy="40" rx="22" ry="8" fill={color} opacity="0.1"/>
    <circle cx="32" cy="28" r="24" fill={`url(#cg${size}${color.replace("#","")})`} filter={`url(#cs${size})`}/>
    <circle cx="32" cy="28" r="19" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
    <circle cx="28" cy="24" r="6" fill="rgba(255,255,255,0.15)"/>
    <text x="32" y="33" textAnchor="middle" fontSize="13" fontWeight="800" fill="white" fontFamily="Syne,sans-serif">N</text>
  </svg>
);

/* ═══════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════ */
const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  const links = ["Features", "Investment", "Tokenomics", "Roadmap", "App", "FAQ"];
  return (
    <motion.nav initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.55 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "nav-bg" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl btn-primary flex items-center justify-center shadow-md">
            <Zap size={17} className="text-white"/>
          </div>
          <span className="font-display font-bold text-xl text-slate-900">NEXUS<span className="grad-text">ICO</span></span>
        </a>
        <div className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <a key={l} href={`#${l.toLowerCase()}`}
              className="px-4 py-2 text-sm text-slate-500 hover:text-blue-700 font-medium rounded-lg hover:bg-blue-50 transition-all duration-200">{l}</a>
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3">
          <button className="btn-outline px-5 py-2 rounded-lg text-sm font-semibold">Whitepaper</button>
          <button className="btn-primary px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-md">Launch App <ArrowRight size={14}/></button>
        </div>
        <button className="md:hidden text-slate-700 p-2" onClick={() => setOpen(!open)}>
          {open ? <X size={22}/> : <Menu size={22}/>}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28 }}
            className="md:hidden nav-bg border-t border-blue-100 overflow-hidden">
            <div className="px-4 py-4 flex flex-col gap-2">
              {links.map(l => <a key={l} href={`#${l.toLowerCase()}`} onClick={() => setOpen(false)} className="px-4 py-3 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg font-medium text-sm">{l}</a>)}
              <button className="btn-primary px-5 py-3 rounded-lg text-sm font-semibold mt-2">Launch App →</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

/* ═══════════════════════════════════════════
   HERO
═══════════════════════════════════════════ */
const Hero = () => {
  const raised = 24700000, goal = 40000000, pct = Math.round((raised / goal) * 100);
  return (
    <section id="home" className="relative min-h-screen flex flex-col justify-center overflow-hidden hero-gradient grid-bg">
      <Blobs variant="hero"/>
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* LEFT */}
          <div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-ring"/>
              <span className="text-sm font-semibold">Token Sale Live — Phase 2</span>
              <span className="text-xs text-blue-600 font-bold">→</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: [0.22,1,0.36,1] }}
              className="font-display text-5xl md:text-6xl xl:text-7xl font-extrabold text-slate-900 leading-none mb-6 tracking-tight">
              Launch Your
              <span className="block grad-text">Next-Gen</span>
              ICO Project
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              className="text-lg text-slate-500 leading-relaxed mb-10 max-w-lg">
              The most secure, transparent, and globally accessible decentralized token launch platform — trusted by 120,000+ investors across 90 countries.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 mb-12">
              <button className="btn-primary flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-semibold text-base shadow-lg">
                <Zap size={18}/> Start Your ICO
              </button>
              <button className="btn-outline flex items-center justify-center gap-3 px-8 py-4 rounded-xl font-semibold text-base">
                <ExternalLink size={16}/> Whitepaper
              </button>
            </motion.div>

            {/* Progress */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
              className="glass-white rounded-2xl p-6 max-w-lg shadow-md">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-slate-700">ICO Progress</span>
                <span className="text-sm font-bold text-blue-600">{pct}% Filled</span>
              </div>
              <div className="w-full h-3 bg-blue-100 rounded-full overflow-hidden mb-3">
                <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.6, delay: 0.9 }}
                  className="h-full rounded-full relative overflow-hidden" style={{ background: "linear-gradient(90deg,#1d4ed8,#0ea5e9)" }}>
                  <div className="shimmer absolute inset-0"/>
                </motion.div>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Raised: <span className="text-emerald-600 font-bold">${(raised/1e6).toFixed(1)}M</span></span>
                <span>Goal: <span className="text-slate-700 font-bold">${goal/1e6}M</span></span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="flex gap-8 mt-8">
              {[["120K+","Investors"],["90+","Countries"],["$0.08","Token Price"]].map(([v,l]) => (
                <div key={l}>
                  <div className="font-display font-extrabold text-xl text-blue-700">{v}</div>
                  <div className="text-xs text-slate-400 font-medium">{l}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT */}
          <motion.div initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.35 }}
            className="relative flex flex-col items-center">
            <div className="relative w-full max-w-sm mx-auto">
              <div className="relative mx-auto w-56 h-56 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full" style={{ background: "radial-gradient(circle, rgba(29,78,216,0.1) 0%, transparent 70%)" }}/>
                <div className="absolute inset-8 rounded-full" style={{ background: "radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 70%)" }}/>
                <div className="relative z-10 glass-white rounded-full p-6 shadow-xl border-2 border-blue-100">
                  <div className="w-20 h-20 rounded-full btn-primary flex items-center justify-center shadow-lg">
                    <span className="font-display font-extrabold text-2xl text-white">NXS</span>
                  </div>
                </div>
                <div className="coin-float absolute -top-8 -right-8"><Coin color="#2563eb" size={56}/></div>
                <div className="coin-float-d1 absolute -bottom-6 -right-12"><Coin color="#0ea5e9" size={44}/></div>
                <div className="coin-float-d2 absolute top-4 -left-14"><Coin color="#6366f1" size={48}/></div>
                <div className="coin-float absolute -bottom-10 left-8"><Coin color="#0284c7" size={36}/></div>
              </div>

              <div className="mt-12 glass-blue rounded-2xl p-6 shadow-md">
                <p className="text-center text-sm text-blue-600 font-semibold mb-4">Phase 2 Ends In</p>
                <Countdown/>
              </div>

              <motion.div animate={{ y: [0,-8,0] }} transition={{ duration: 3, repeat: Infinity }}
                className="absolute -top-6 -left-4 glass-white rounded-2xl px-4 py-3 shadow-lg border border-blue-100">
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-emerald-500"/>
                  <div>
                    <div className="text-xs text-slate-400">Token Price</div>
                    <div className="font-bold text-sm text-blue-700">$0.08 <span className="text-xs text-slate-400">USDT</span></div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div animate={{ y: [0,8,0] }} transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <span className="text-xs text-slate-400">Scroll to explore</span>
        <ChevronDown size={18} className="text-blue-400"/>
      </motion.div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   PARTNERS MARQUEE
═══════════════════════════════════════════ */
const Partners = () => {
  const logos = [
    "Binance Labs",
    "a16z Crypto",
    "Coinbase Ventures",
    "Pantera Capital",
    "Multicoin Capital",
    "Polychain Capital",
    "Paradigm",
    "Sequoia Crypto",
  ];

  return (
    <section className="py-10 sm:py-12 lg:py-16 section-white border-y border-blue-50 max-w-[1500px] w-full mx-auto overflow-hidden px-4 sm:px-6">
      
      {/* Heading */}
      <div className="text-center text-[10px] sm:text-xs text-slate-400 uppercase tracking-widest mb-6 sm:mb-8 font-semibold">
        Backed By World-Class Investors
      </div>

      <div className="relative overflow-hidden">

        {/* Left Gradient */}
        <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-12 lg:w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(90deg,white,transparent)" }}
        />

        {/* Right Gradient */}
        <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-12 lg:w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(-90deg,white,transparent)" }}
        />

        {/* Marquee */}
        <div className="flex whitespace-nowrap marquee-inner">

          {[...logos, ...logos].map((name, i) => (
            <div
              key={i}
              className="
              inline-flex items-center gap-2
              glass-white
              rounded-lg sm:rounded-xl
              px-4 sm:px-6
              py-2 sm:py-3
              mx-2 sm:mx-3
              shadow-sm
              border border-blue-50
              "
            >
              <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full btn-primary flex items-center justify-center">
                <Star size={10} className="text-white" />
              </div>

              <span className="font-semibold text-slate-600 text-xs sm:text-sm">
                {name}
              </span>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   FEATURES
═══════════════════════════════════════════ */
const Features = () => {
  const cards = [
    { icon: <Shield size={26}/>, title: "Secure Smart Contracts", desc: "Audited by CertiK & Trail of Bits. Multi-sig controls and time-locks on all treasury operations.", tags: ["CertiK Audited","Multi-Sig"], color: "#1d4ed8", bg: "#eff6ff", border: "#bfdbfe" },
    { icon: <Globe size={26}/>, title: "Multi-Chain Support", desc: "Deploy on Ethereum, BNB Chain, Solana, Polygon, and Arbitrum with unified liquidity management.", tags: ["10+ Chains","Cross-Bridge"], color: "#0284c7", bg: "#f0f9ff", border: "#bae6fd" },
    { icon: <BarChart2 size={26}/>, title: "Global Investor Access", desc: "KYC-verified onboarding in 190+ countries with fiat-to-crypto gateway and 12 payment methods.", tags: ["190+ Countries","Fiat Gateway"], color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
    { icon: <RefreshCcw size={26}/>, title: "Automated Distribution", desc: "Smart vesting schedules, cliff periods, and instant on-chain token distribution with full audit trail.", tags: ["Auto-Vesting","On-Chain"], color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc" },
  ];
  return (
    <section id="features" className="py-24 md:py-32 relative overflow-hidden section-soft">
      <Blobs variant="soft"/>
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-6">
              <Zap size={12} className="text-blue-600"/><span className="text-sm font-semibold text-blue-700">Why Choose NexusICO</span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Built for the <span className="grad-text">Future of Finance</span></h2>
            <p className="text-slate-500 max-w-xl mx-auto text-lg">Enterprise-grade infrastructure combined with consumer-grade simplicity.</p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((c, i) => (
            <FadeIn key={i} delay={i * 0.12}>
              <motion.div whileHover={{ y: -8, scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}
                className="card-light rounded-2xl p-6 h-full flex flex-col gap-4 group relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl" style={{ background: `linear-gradient(90deg,${c.color},${c.color}70)` }}/>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none" style={{ background: `radial-gradient(circle at 50% 0%, ${c.bg} 0%, transparent 70%)` }}/>
                <div className="relative w-14 h-14 rounded-xl flex items-center justify-center" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>{c.icon}</div>
                <h3 className="font-display font-bold text-lg text-slate-900 leading-tight">{c.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed flex-1">{c.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {c.tags.map(tag => <span key={tag} className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>{tag}</span>)}
                </div>
                <div className="flex items-center gap-2 text-xs font-bold group-hover:gap-3 transition-all" style={{ color: c.color }}>Learn more <ArrowRight size={12}/></div>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   INVESTMENT
═══════════════════════════════════════════ */
const Investment = () => {
  const stats = [
    { label: "Total Value Locked", value: 248, suffix: "M+", prefix: "$", color: "#1d4ed8" },
    { label: "Token Holders",       value: 120, suffix: "K+", prefix: "",  color: "#7c3aed" },
    { label: "APY Staking Reward",  value: 18,  suffix: "%",  prefix: "",  color: "#059669" },
    { label: "Security Score",      value: 99,  suffix: "/100",prefix: "", color: "#0284c7" },
  ];
  const feats = [
    { icon: <TrendingUp size={15}/>, text: "Consistent 3x–10x growth across token rounds", color: "#1d4ed8" },
    { icon: <Lock size={15}/>,       text: "Multi-signature treasury with time-lock security", color: "#7c3aed" },
    { icon: <Eye size={15}/>,        text: "Full on-chain transparency and public audit logs", color: "#0284c7" },
    { icon: <BarChart2 size={15}/>,  text: "Real-time portfolio analytics and reporting", color: "#059669" },
    { icon: <RefreshCcw size={15}/>, text: "Automated re-staking and yield optimization", color: "#0891b2" },
  ];
  return (
    <section id="investment" className="py-24 md:py-32 relative overflow-hidden section-white">
      <Blobs variant="soft"/>
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeIn direction="right">
            <div className="relative">
              <div className="grid grid-cols-2 gap-4 mb-4">
                {stats.map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ scale: 1.04 }} className="card-light rounded-2xl p-5 text-center">
                    <div className="font-display text-3xl font-extrabold mb-1" style={{ color: s.color }}><Counter target={s.value} prefix={s.prefix} suffix={s.suffix}/></div>
                    <div className="text-xs text-slate-500 font-medium mb-3">{s.label}</div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} whileInView={{ width: "72%" }} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.1, duration: 0.9 }} className="h-full rounded-full" style={{ background: s.color }}/>
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="card-light rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-slate-700">NXS Price Performance</span>
                  <span className="badge-green text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1"><TrendingUp size={10}/> +247% YTD</span>
                </div>
                <svg viewBox="0 0 300 80" className="w-full">
                  <defs>
                    <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.18"/>
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.01"/>
                    </linearGradient>
                  </defs>
                  <path d="M0,70 L30,60 L60,50 L90,55 L120,35 L150,30 L180,20 L210,25 L240,10 L270,15 L300,5" fill="none" stroke="#1d4ed8" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M0,70 L30,60 L60,50 L90,55 L120,35 L150,30 L180,20 L210,25 L240,10 L270,15 L300,5 L300,80 L0,80 Z" fill="url(#chartFill)"/>
                  {[0,60,120,180,240,300].map((x,i) => <circle key={i} cx={x} cy={[70,50,35,20,10,5][i]} r="3.5" fill="#1d4ed8"/>)}
                </svg>
              </div>
            </div>
          </FadeIn>
          <FadeIn direction="left">
            <div className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-6"><TrendingUp size={12} className="text-blue-600"/><span className="text-sm font-semibold text-blue-700">Investment Opportunity</span></div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">Invest in the <span className="grad-text">Next-Gen</span><br/>Digital Asset</h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-8">NXS token powers a decentralized financial ecosystem with staking rewards, governance rights, and revenue sharing — giving holders real utility beyond speculation.</p>
            <div className="flex flex-col gap-3 mb-10">
              {feats.map((f, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.09 }} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-white" style={{ background: f.color }}>{f.icon}</div>
                  <span className="text-slate-600 text-sm font-medium">{f.text}</span>
                </motion.div>
              ))}
            </div>
            <div className="flex gap-4">
              <button className="btn-primary px-7 py-3.5 rounded-xl font-semibold text-sm flex items-center gap-2 shadow-lg"><Wallet size={15}/> Invest Now</button>
              <button className="btn-outline px-7 py-3.5 rounded-xl font-semibold text-sm flex items-center gap-2"><Play size={14}/> Watch Demo</button>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   TOKENOMICS SUMMARY
═══════════════════════════════════════════ */
const TokenomicsSummary = () => (
  <section className="py-8 section-soft">
    <div className="max-w-7xl mx-auto px-4 md:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Token Symbol", value: "NXS",  sub: "ERC-20 / BEP-20 / SPL", color: "#1d4ed8" },
          { label: "Soft Cap",     value: "$8M",   sub: "Target minimum raise",  color: "#7c3aed" },
          { label: "Hard Cap",     value: "$40M",  sub: "Maximum raise",         color: "#059669" },
          { label: "Token Price",  value: "$0.08", sub: "Phase 2 · USDT",        color: "#0284c7" },
        ].map(({ label, value, sub, color }) => (
          <FadeIn key={label} direction="scale">
            <motion.div whileHover={{ y: -4 }} className="card-light rounded-2xl p-5 text-center">
              <div className="text-xs text-slate-400 uppercase tracking-wider mb-2 font-medium">{label}</div>
              <div className="font-display font-extrabold text-2xl mb-1" style={{ color }}>{value}</div>
              <div className="text-xs text-slate-400">{sub}</div>
            </motion.div>
          </FadeIn>
        ))}
      </div>
    </div>
  </section>
);

/* ═══════════════════════════════════════════
   TOKENOMICS PIE
═══════════════════════════════════════════ */
const ALLOC = [
  { name: "Public Sale",  value: 40, color: "#1d4ed8" },
  { name: "Private Sale", value: 20, color: "#0ea5e9" },
  { name: "Team",         value: 15, color: "#7c3aed" },
  { name: "Marketing",    value: 10, color: "#0891b2" },
  { name: "Development",  value: 10, color: "#059669" },
  { name: "Reserve",      value:  5, color: "#d97706" },
];
const LightTip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-white rounded-2xl px-4 py-3 shadow-xl border border-blue-100">
      <div className="font-bold text-slate-800 text-sm">{d.name}</div>
      <div className="font-display font-extrabold text-2xl" style={{ color: d.color }}>{d.value}%</div>
    </div>
  );
};

const Tokenomics = () => {
  const [active, setActive] = useState(null);
  const supply = [{ label: "Total Supply", value: "1,000,000,000 NXS" },{ label: "Initial Circ.", value: "250,000,000 NXS" },{ label: "Token Price", value: "$0.08 USDT" },{ label: "Hard Cap", value: "$40,000,000" }];
  return (
    <section id="tokenomics" className="py-24 md:py-32 relative overflow-hidden section-white">
      <Blobs variant="soft"/>
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-6"><BarChart2 size={12} className="text-blue-600"/><span className="text-sm font-semibold text-blue-700">Token Economics</span></div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Token Sale <span className="grad-text-2">Allocation</span></h2>
            <p className="text-slate-500 max-w-lg mx-auto">A transparent, community-first distribution designed for long-term ecosystem sustainability.</p>
          </div>
        </FadeIn>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <FadeIn direction="right" className="flex justify-center">
            <div className="relative w-full max-w-md">
              <ResponsiveContainer width="100%" height={360}>
                <PieChart>
                  <Pie data={ALLOC} cx="50%" cy="50%" innerRadius={90} outerRadius={140} paddingAngle={3} dataKey="value" animationBegin={300} animationDuration={1200} onMouseEnter={(_,i) => setActive(i)} onMouseLeave={() => setActive(null)}>
                    {ALLOC.map((entry, i) => (
                      <Cell key={i} fill={entry.color} opacity={active === null || active === i ? 1 : 0.3}
                        stroke={active === i ? "#fff" : "transparent"} strokeWidth={active === i ? 3 : 0}
                        style={{ filter: active === i ? `drop-shadow(0 0 10px ${entry.color}70)` : "none", cursor: "pointer", transition: "all 0.2s ease" }}/>
                    ))}
                  </Pie>
                  <Tooltip content={<LightTip/>}/>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-xs text-slate-400 font-medium uppercase tracking-widest">Total</div>
                <div className="font-display font-extrabold text-2xl text-slate-900">1B NXS</div>
              </div>
            </div>
          </FadeIn>
          <FadeIn direction="left">
            <div className="flex flex-col gap-3 mb-8">
              {ALLOC.map((a, i) => (
                <motion.div key={i} whileHover={{ x: 5 }}
                  className="flex items-center gap-4 glass-white rounded-xl px-5 py-3.5 cursor-pointer shadow-sm border border-blue-50"
                  style={{ borderColor: active === i ? `${a.color}40` : undefined, background: active === i ? `${a.color}06` : undefined }}
                  onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
                  <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: a.color, boxShadow: `0 0 6px ${a.color}50` }}/>
                  <span className="text-sm text-slate-700 flex-1 font-medium">{a.name}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-blue-50 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${a.value}%`, background: a.color }}/>
                    </div>
                    <span className="font-display font-bold text-sm text-slate-900 w-10 text-right">{a.value}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {supply.map(({ label, value }) => (
                <div key={label} className="card-light rounded-xl p-4">
                  <div className="text-xs text-slate-400 mb-1 font-medium">{label}</div>
                  <div className="font-display font-bold text-sm text-slate-900">{value}</div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   ROADMAP
═══════════════════════════════════════════ */
const Roadmap = () => {
  const phases = [
    { quarter: "Q1 2025", title: "Platform Development", status: "completed", items: ["Core smart contract architecture","Security audit completion","Testnet deployment","Community building (50K members)"], color: "#1d4ed8" },
    { quarter: "Q2 2025", title: "Private Sale Launch",   status: "completed", items: ["Private round — $8M raised","Strategic partnerships locked","KYC system integration","Whitelist opened globally"], color: "#7c3aed" },
    { quarter: "Q3 2025", title: "Public ICO",            status: "active",    items: ["Public token sale — Phase 1 & 2","Multi-chain deployment live","Staking rewards activated","Mobile app beta launch"], color: "#0284c7" },
    { quarter: "Q4 2025", title: "Exchange Listing",      status: "upcoming",  items: ["Tier-1 CEX listings (Binance, OKX)","DEX liquidity pools","DAO governance launch","V2 DeFi protocol release"], color: "#059669" },
  ];
  const sc = { completed: { color:"#059669",bg:"#ecfdf5",border:"#bbf7d0" }, active: { color:"#1d4ed8",bg:"#eff6ff",border:"#bfdbfe" }, upcoming: { color:"#d97706",bg:"#fffbeb",border:"#fde68a" } };
  const sl = { completed:"Completed", active:"In Progress", upcoming:"Upcoming" };
  return (
    <section id="roadmap" className="py-24 md:py-32 relative overflow-hidden section-soft">
      <div className="max-w-4xl mx-auto px-4 md:px-8">
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-6"><Zap size={12} className="text-blue-600"/><span className="text-sm font-semibold text-blue-700">Development Roadmap</span></div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Our Vision &<br/><span className="grad-text">Strategic Roadmap</span></h2>
          </div>
        </FadeIn>
        <div className="relative">
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 timeline-line opacity-20 -translate-x-1/2"/>
          <div className="flex flex-col gap-12">
            {phases.map((p, i) => (
              <FadeIn key={i} delay={i * 0.14}>
                <div className={`relative flex gap-6 md:gap-12 ${i%2===0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  <div className="absolute left-8 md:left-1/2 -translate-x-1/2 z-10">
                    <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ type:"spring", stiffness:300, delay:i*0.14 }}
                      className="w-8 h-8 rounded-full border-4 flex items-center justify-center"
                      style={{ background: p.color, borderColor: "#f0f6ff", boxShadow: `0 0 20px ${p.color}40` }}>
                      {p.status==="completed" && <Check size={12} className="text-white"/>}
                      {p.status==="active" && <motion.div animate={{ scale:[1,1.25,1] }} transition={{ repeat:Infinity, duration:1.4 }} className="w-3 h-3 rounded-full bg-white"/>}
                      {p.status==="upcoming" && <div className="w-2 h-2 rounded-full bg-white/60"/>}
                    </motion.div>
                  </div>
                  <div className={`ml-16 md:ml-0 md:w-5/12 ${i%2===0 ? "md:ml-auto md:mr-16" : "md:mr-auto md:ml-16"}`}>
                    <motion.div whileHover={{ scale:1.02 }} className="card-light rounded-2xl p-6" style={{ borderLeft:`3px solid ${p.color}` }}>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-display font-bold text-sm" style={{ color:p.color }}>{p.quarter}</span>
                        <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background:sc[p.status].bg, color:sc[p.status].color, border:`1px solid ${sc[p.status].border}` }}>{sl[p.status]}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-slate-900 mb-4">{p.title}</h3>
                      <ul className="flex flex-col gap-2">
                        {p.items.map((item,j) => <li key={j} className="flex items-start gap-2 text-sm text-slate-500"><Check size={12} className="mt-0.5 flex-shrink-0" style={{ color:p.color }}/>{item}</li>)}
                      </ul>
                    </motion.div>
                  </div>
                  <div className="hidden md:block md:w-5/12"/>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   MOBILE APP SECTION
═══════════════════════════════════════════ */
const AppSection = () => {
  const feats = [
    { icon: <TrendingUp size={17}/>, title: "Real-Time Tracking",  desc: "Live portfolio P&L, price alerts, and AI-powered insights.", color: "#1d4ed8", bg: "#eff6ff" },
    { icon: <Lock size={17}/>,       title: "Secure Wallet",       desc: "Biometric auth, hardware wallet connect, and MPC key management.", color: "#7c3aed", bg: "#f5f3ff" },
    { icon: <Zap size={17}/>,        title: "Instant Withdrawals", desc: "Sub-second cross-chain transfers with automated gas optimization.", color: "#0284c7", bg: "#f0f9ff" },
    { icon: <Bell size={17}/>,       title: "Smart Alerts",        desc: "Customizable price, volume, and whale movement notifications.", color: "#059669", bg: "#ecfdf5" },
  ];
  return (
    <section id="app" className="py-24 md:py-32 relative overflow-hidden section-white">
      <Blobs variant="soft"/>
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <FadeIn direction="right">
            <div className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-6"><Wallet size={12} className="text-blue-600"/><span className="text-sm font-semibold text-blue-700">NexusICO Mobile App</span></div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">Manage Wealth<br/><span className="grad-text">Anywhere, Anytime</span></h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-10">Your complete crypto command center. Available on iOS and Android with enterprise security and institutional-grade tools.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              {feats.map((f, i) => (
                <motion.div key={i} initial={{ opacity:0,y:20 }} whileInView={{ opacity:1,y:0 }} viewport={{ once:true }} transition={{ delay:i*0.1 }} whileHover={{ y:-4 }} className="card-light rounded-xl p-4 flex gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:f.bg, color:f.color }}>{f.icon}</div>
                  <div><div className="font-semibold text-sm text-slate-800 mb-1">{f.title}</div><div className="text-xs text-slate-400 leading-relaxed">{f.desc}</div></div>
                </motion.div>
              ))}
            </div>
            <div className="flex gap-3">
              {["App Store","Google Play"].map(s => <button key={s} className="btn-outline flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-semibold">{s==="App Store"?"🍎":"🤖"} {s}</button>)}
            </div>
          </FadeIn>

          <FadeIn direction="left" className="flex justify-center">
            <div className="relative">
              <div className="absolute -inset-16 pointer-events-none" style={{ background:"radial-gradient(ellipse,rgba(29,78,216,0.07) 0%,transparent 70%)" }}/>
              <div className="phone-float relative z-10">
                <div className="w-64 md:w-72 rounded-[44px] overflow-hidden shadow-2xl border-4"
                  style={{ borderColor:"#e2e8f0", background:"#f8faff", boxShadow:"0 40px 80px rgba(29,78,216,0.14)" }}>
                  <div className="h-7 flex items-center justify-center bg-white"><div className="w-24 h-4 bg-slate-100 rounded-full"/></div>
                  <div className="bg-slate-50 min-h-96 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-display font-bold text-slate-900 text-sm">NexusICO</span>
                      <Bell size={14} className="text-slate-400"/>
                    </div>
                    <div className="rounded-2xl p-4 mb-4 text-white" style={{ background:"linear-gradient(135deg,#1d4ed8,#0ea5e9)" }}>
                      <div className="text-xs text-blue-100 mb-1">Portfolio Value</div>
                      <div className="font-display font-extrabold text-2xl">$48,291.40</div>
                      <div className="text-xs text-emerald-300 mt-1">+$1,248.20 (+2.65%) today</div>
                    </div>
                    {[
                      { symbol:"NXS", name:"Nexus",    value:"$24,120", change:"+4.2%", up:true,  color:"#1d4ed8" },
                      { symbol:"BTC", name:"Bitcoin",  value:"$18,200", change:"+1.8%", up:true,  color:"#d97706" },
                      { symbol:"ETH", name:"Ethereum", value:"$5,971",  change:"-0.5%", up:false, color:"#7c3aed" },
                    ].map(item => (
                      <div key={item.symbol} className="flex items-center gap-3 mb-3 bg-white rounded-xl p-2.5 shadow-sm">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white" style={{ background:item.color }}>{item.symbol.slice(0,1)}</div>
                        <div className="flex-1"><div className="text-xs text-slate-800 font-bold">{item.symbol}</div><div className="text-xs text-slate-400">{item.name}</div></div>
                        <div className="text-right"><div className="text-xs font-bold text-slate-800">{item.value}</div><div className="text-xs font-semibold" style={{ color:item.up?"#059669":"#dc2626" }}>{item.change}</div></div>
                      </div>
                    ))}
                    <div className="flex justify-around pt-3 border-t border-slate-100 mt-3">
                      {[BarChart2,Wallet,RefreshCcw,Bell].map((Ic,i) => (
                        <div key={i} className={`p-2 rounded-xl ${i===0?"text-white":"text-slate-300"}`} style={{ background:i===0?"#1d4ed8":undefined }}><Ic size={16}/></div>
                      ))}
                    </div>
                  </div>
                  <div className="h-6 flex items-center justify-center bg-white"><div className="w-24 h-1 bg-slate-200 rounded-full"/></div>
                </div>
              </div>
              <motion.div animate={{ x:[0,8,0],y:[0,-5,0] }} transition={{ duration:4,repeat:Infinity }}
                className="absolute -right-8 top-20 glass-white rounded-2xl px-4 py-3 shadow-lg border border-emerald-100">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center"><TrendingUp size={10} className="text-emerald-600"/></div>
              <div>
  <div className="text-xs font-extrabold text-emerald-600">+$1,248</div>
  <div className="text-[10px] text-slate-400">Today Profit</div>
</div>
</div>
</motion.div>
</div>
</FadeIn>
</div>
</div>
</section>
);
};

/* ═══════════════════════════════════════════
   KYC
═══════════════════════════════════════════ */
const KYCSection = () => (
  <section className="py-16 section-soft">
    <div className="max-w-7xl mx-auto px-4 md:px-8">
      <FadeIn>
        <div className="rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-md" style={{ background:"linear-gradient(135deg,#eff6ff 0%,#f0f9ff 100%)", border:"1px solid #bfdbfe" }}>
          <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full blur-3xl opacity-20" style={{ background:"#1d4ed8" }}/>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4"><Shield size={20} className="text-emerald-600"/><span className="text-sm font-bold text-emerald-600 uppercase tracking-wider">Compliance First</span></div>
              <h3 className="font-display font-extrabold text-2xl md:text-3xl text-slate-900 mb-3">KYC / AML Verified Platform</h3>
              <p className="text-slate-500 leading-relaxed">All investors are KYC-verified through our Sumsub-powered onboarding. We operate in full compliance with global securities regulations, AML directives, and FATF guidelines across all 190+ countries.</p>
            </div>
            <div className="flex flex-col gap-3">
              {["SOC 2 Type II Certified","ISO 27001 Security","FATF AML Compliant","GDPR Data Protection"].map(item => (
                <div key={item} className="flex items-center gap-3 bg-white rounded-xl px-4 py-2.5 shadow-sm border border-blue-50">
                  <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 border border-emerald-100"><Check size={10} className="text-emerald-600"/></div>
                  <span className="text-sm text-slate-700 font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  </section>
);

/* ═══════════════════════════════════════════
   FAQ
═══════════════════════════════════════════ */
const FAQ = () => {
  const [open, setOpen] = useState(null);
  const faqs = [
    { q: "What is NexusICO and how does it work?", a: "NexusICO is a decentralized token launch platform enabling crypto projects to raise capital securely from a global pool of verified investors. Our smart contracts handle all token distribution, vesting, and compliance automatically — no intermediaries needed." },
    { q: "How do I participate in the NXS token sale?", a: "Complete your KYC verification, fund your wallet with USDT/USDC/ETH/BNB, connect your wallet, and purchase NXS tokens directly. Tokens are instantly locked with your chosen vesting schedule until the TGE (Token Generation Event)." },
    { q: "What is the NXS token price and when does the sale end?", a: "NXS is currently priced at $0.08 USDT in Phase 2. The phase-2 sale ends in 32 days. Phase 3 will be priced at $0.12 USDT. Token Generation Event (TGE) is scheduled for Q4 2025." },
    { q: "Is NexusICO audited and safe to use?", a: "Yes. All smart contracts have been audited by CertiK and Trail of Bits. We also use multi-sig wallets, time-locks on treasury, and a $10M bug bounty program to ensure maximum security." },
    { q: "What blockchains does NXS support?", a: "NXS is deployed on Ethereum (primary), BNB Chain, Solana, Polygon, and Arbitrum. Our cross-chain bridge allows seamless transfer between networks with synchronized cross-chain accounting." },
    { q: "What are the vesting terms for token holders?", a: "Public sale participants receive 20% of tokens at TGE, with the remaining 80% vesting linearly over 12 months. Private sale has a 6-month cliff followed by 18-month linear vesting. Team tokens vest over 36 months." },
  ];
  return (
    <section id="faq" className="py-24 md:py-32 relative overflow-hidden section-white">
      <div className="max-w-3xl mx-auto px-4 md:px-8">
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 badge-blue rounded-full px-4 py-2 mb-6"><Eye size={12} className="text-blue-600"/><span className="text-sm font-semibold text-blue-700">Frequently Asked</span></div>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">Got <span className="grad-text-2">Questions?</span></h2>
            <p className="text-slate-500 text-lg">Everything you need to know about NexusICO and the NXS token sale.</p>
          </div>
        </FadeIn>
        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => (
            <FadeIn key={i} delay={i * 0.06}>
              <motion.div className="card-light rounded-2xl overflow-hidden" style={{ borderLeft: open===i ? "3px solid #1d4ed8" : "3px solid transparent" }}>
                <button onClick={() => setOpen(open===i ? null : i)} className="w-full flex items-center justify-between px-6 py-5 text-left group">
                  <span className={`font-semibold text-sm leading-snug transition-colors ${open===i ? "text-blue-700" : "text-slate-700 group-hover:text-blue-600"}`}>{faq.q}</span>
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ml-4 transition-all duration-300 ${open===i ? "rotate-180" : ""}`}
                    style={{ background: open===i ? "#1d4ed8" : "#eff6ff", color: open===i ? "white" : "#1d4ed8" }}>
                    <ChevronDown size={14}/>
                  </div>
                </button>
                <AnimatePresence>
                  {open===i && (
                    <motion.div initial={{ height:0,opacity:0 }} animate={{ height:"auto",opacity:1 }} exit={{ height:0,opacity:0 }} transition={{ duration:0.3 }} className="overflow-hidden">
                      <div className="px-6 pb-5 pt-1 text-slate-500 text-sm leading-relaxed border-t border-blue-50">{faq.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ═══════════════════════════════════════════
   CTA — BLUE BG
═══════════════════════════════════════════ */
const CTA = () => (
  <section className="py-24 md:py-32 relative overflow-hidden section-blue">
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[{ color:"rgba(255,255,255,0.07)",size:500,top:"10%",left:"10%",delay:"0s" },{ color:"rgba(255,255,255,0.05)",size:350,bottom:"5%",right:"5%",delay:"2s" }].map((b,i) => (
        <div key={i} className="blob" style={{ width:b.size,height:b.size,background:b.color,top:b.top,left:b.left,right:b.right,bottom:b.bottom,animationDelay:b.delay }}/>
      ))}
    </div>
    <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage:"linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)", backgroundSize:"56px 56px" }}/>

    <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 text-center">
      <FadeIn>
        <div className="inline-flex items-center gap-2 card-on-blue rounded-full px-4 py-2 mb-8">
          <Zap size={12} className="text-white"/><span className="text-sm font-semibold text-white/80">Limited Allocation Remaining</span>
        </div>
        <h2 className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 tracking-tight leading-none">
          Ready to Join the<br/>Token Sale?
        </h2>
        <p className="text-white/70 text-xl leading-relaxed mb-12 max-w-2xl mx-auto">
          Don't miss Phase 2 pricing at $0.08 USDT. Phase 3 opens at $0.12. Over 73% of this round already sold.
        </p>
        <div className="card-on-blue rounded-2xl p-6 max-w-lg mx-auto mb-10">
          <div className="flex justify-between text-sm mb-3">
            <span className="text-white/70 font-medium">Phase 2 Progress</span>
            <span className="text-white font-bold">73% Sold</span>
          </div>
          <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden">
            <motion.div initial={{ width:0 }} whileInView={{ width:"73%" }} viewport={{ once:true }} transition={{ duration:1.5 }}
              className="h-full rounded-full relative overflow-hidden bg-white">
              <div className="shimmer absolute inset-0"/>
            </motion.div>
          </div>
          <div className="flex justify-between text-xs text-white/50 mt-2"><span>$29.2M Raised</span><span>$40M Hard Cap</span></div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
          <motion.button whileHover={{ scale:1.04,y:-2 }} whileTap={{ scale:0.97 }}
            className="bg-white text-blue-700 px-10 py-5 rounded-2xl font-extrabold text-lg flex items-center justify-center gap-3"
            style={{ boxShadow:"0 8px 40px rgba(0,0,0,0.18)" }}>
            <Zap size={20}/> Join Token Sale Now
          </motion.button>
          <button className="card-on-blue px-10 py-5 rounded-2xl text-white font-semibold text-lg flex items-center justify-center gap-3">
            <ExternalLink size={18}/> Read Whitepaper
          </button>
        </div>
        <div className="flex items-center justify-center gap-6 text-sm text-white/50">
          {["No hidden fees","Instant delivery","Secure & audited"].map(t => <span key={t} className="flex items-center gap-1"><Check size={12} className="text-white/70"/>{t}</span>)}
        </div>
      </FadeIn>
    </div>
  </section>
);

/* ═══════════════════════════════════════════
   FOOTER
═══════════════════════════════════════════ */
const Footer = () => {
  const [email, setEmail] = useState("");
  const socials = [
    { icon: <Twitter size={16}/>, label:"Twitter",  color:"#1d9bf0" },
    { icon: <Send size={16}/>,    label:"Telegram", color:"#0088cc" },
    { icon: <Github size={16}/>,  label:"GitHub",   color:"#1d4ed8" },
    { icon: <Linkedin size={16}/>,label:"LinkedIn", color:"#0077b5" },
  ];
  const links = {
    "Platform":  ["Token Sale","Staking","Governance","API Docs"],
    "Company":   ["About Us","Team","Careers","Press Kit"],
    "Resources": ["Whitepaper","Tokenomics","Security Audit","FAQ"],
    "Legal":     ["Privacy Policy","Terms of Use","AML Policy","Cookie Policy"],
  };
  return (
    <footer className="relative border-t border-blue-100 bg-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-12">
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl btn-primary flex items-center justify-center shadow-md"><Zap size={17} className="text-white"/></div>
              <span className="font-display font-bold text-xl text-slate-900">NEXUS<span className="grad-text">ICO</span></span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-6 max-w-xs">The future of decentralized fundraising. Secure, transparent, and globally accessible token launches for the next generation of Web3 projects.</p>
            <div className="flex gap-2 max-w-xs mb-2">
              <input value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com"
                className="flex-1 px-4 py-2.5 rounded-xl text-sm text-slate-700 placeholder-slate-300 outline-none"
                style={{ background:"#f8faff", border:"1.5px solid #e0eaff" }}/>
              <button className="btn-primary px-4 py-2.5 rounded-xl text-white text-sm font-semibold whitespace-nowrap shadow-md">Subscribe</button>
            </div>
            <p className="text-xs text-slate-300">Get ICO updates. No spam, ever.</p>
          </div>
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{section}</h4>
              <ul className="flex flex-col gap-2.5">
                {items.map(item => <li key={item}><a href="#" className="text-sm text-slate-400 hover:text-blue-700 transition-colors font-medium">{item}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="divider-blue mb-8"/>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-slate-400">© 2025 NexusICO Limited. All rights reserved. Trading digital assets involves risk.</div>
          <div className="flex items-center gap-2">
            {socials.map(({ icon, label, color }) => (
              <motion.a key={label} href="#" whileHover={{ scale:1.15,y:-2 }}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 transition-all duration-200 border border-blue-50"
                style={{ background:"#f8faff" }}
                onMouseEnter={e => { e.currentTarget.style.color=color; e.currentTarget.style.borderColor=color+"40"; e.currentTarget.style.background=color+"10"; }}
                onMouseLeave={e => { e.currentTarget.style.color=""; e.currentTarget.style.borderColor=""; e.currentTarget.style.background="#f8faff"; }}>
                {icon}
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

/* ═══════════════════════════════════════════
   ROOT
═══════════════════════════════════════════ */
export default function UserHome() {
  return (
    <>
      {/* <FontLoader/> */}

        {/* <Navbar/> */}
        <Hero/>
        {/* <Partners/> */}
        <Features/>
        <Investment/>
        <TokenomicsSummary/>
        <Tokenomics/>
        <Roadmap/>
        <AppSection/>
        <KYCSection/>
        <FAQ/>
        <CTA/>
        <Footer/>
     
    </>
  );
}