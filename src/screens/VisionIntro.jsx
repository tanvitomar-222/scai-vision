import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C, KEYFRAMES } from "../tokens";

// ─── Styles ──────────────────────────────────────────────────────────────────
const CSS = `
  ${KEYFRAMES}

  @keyframes logoEntrance {
    0%   { opacity: 0; transform: scale(0.4) rotate(-15deg); filter: blur(12px); }
    55%  { opacity: 1; transform: scale(1.06) rotate(2deg); filter: blur(0); }
    100% { opacity: 1; transform: scale(1) rotate(0deg); filter: blur(0); }
  }
  @keyframes headlineReveal {
    from { opacity: 0; transform: translateY(28px) skewY(2deg); filter: blur(4px); }
    to   { opacity: 1; transform: translateY(0) skewY(0deg); filter: blur(0); }
  }
  @keyframes cardRise {
    from { opacity: 0; transform: translateY(50px) scale(0.95); filter: blur(3px); }
    to   { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
  }
  @keyframes ctaReveal {
    from { opacity: 0; transform: scale(0.88); filter: blur(4px); }
    to   { opacity: 1; transform: scale(1); filter: blur(0); }
  }
  @keyframes ctaGlow {
    0%, 100% { box-shadow: 0 0 0 0 rgba(0,201,167,0), 0 8px 32px rgba(0,201,167,0.2); }
    50%       { box-shadow: 0 0 0 14px rgba(0,201,167,0.08), 0 8px 48px rgba(0,201,167,0.4); }
  }
  @keyframes shimmerSweep {
    from { transform: translateX(-100%) skewX(-20deg); }
    to   { transform: translateX(300%) skewX(-20deg); }
  }
  @keyframes scanLine {
    0%   { top: 2%; opacity: 0; }
    5%   { opacity: 1; }
    95%  { opacity: 1; }
    100% { top: 96%; opacity: 0; }
  }
  @keyframes detectFrame {
    0%   { width: 18px; height: 18px; opacity: 0; border-color: rgba(0,201,167,0.1); border-radius: 2px; }
    30%  { opacity: 1; }
    70%  { width: 56px; height: 44px; border-color: rgba(0,201,167,1); border-radius: 4px; }
    85%  { width: 54px; height: 42px; }
    100% { width: 56px; height: 44px; border-color: rgba(0,201,167,0.65); border-radius: 4px; }
  }
  @keyframes confidenceTick {
    from { opacity: 0; transform: translateY(6px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes waveRipple {
    from { transform: scale(0.7); opacity: 0.7; }
    to   { transform: scale(2.8); opacity: 0; }
  }
  @keyframes stepFill {
    from { width: 0%; }
    to   { width: 100%; }
  }
  @keyframes starFloat {
    0%   { opacity: 0; transform: translateY(0) translateX(0); }
    10%  { opacity: var(--op); }
    90%  { opacity: var(--op); }
    100% { opacity: 0; transform: translateY(calc(var(--drift-y) * 1px)) translateX(calc(var(--drift-x) * 1px)); }
  }
  @keyframes orbitRing {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes orbitRingR {
    from { transform: rotate(0deg); }
    to   { transform: rotate(-360deg); }
  }
  @keyframes horizonGlow {
    0%, 100% { opacity: 0.4; }
    50%       { opacity: 0.7; }
  }
  @keyframes tagBlink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }

  .vi-card {
    border-radius: 18px;
    padding: 20px 22px 18px;
    position: relative;
    overflow: hidden;
    transition: transform 0.35s cubic-bezier(.22,1,.36,1), box-shadow 0.35s ease;
    cursor: default;
  }
  .vi-card:hover {
    transform: translateY(-8px) scale(1.015) !important;
  }
  .vi-card::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 60%);
    pointer-events: none;
  }

  .enter-btn {
    position: relative; overflow: hidden;
    background: linear-gradient(135deg, #00C9A7 0%, #009B85 100%);
    color: #001A14;
    border: none;
    padding: 15px 22px;
    border-radius: 12px;
    font-weight: 800;
    font-size: 15px;
    cursor: pointer;
    letter-spacing: -0.01em;
    font-family: inherit;
    width: 100%;
    display: inline-flex; align-items: center; justify-content: center; gap: 10px;
    transition: all 0.25s ease;
    animation: ctaGlow 2.8s ease-in-out infinite;
  }
  .enter-btn::after {
    content: '';
    position: absolute;
    top: 0; left: 0; bottom: 0;
    width: 40%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    animation: shimmerSweep 2.2s ease-in-out infinite 1s;
    pointer-events: none;
  }
  .enter-btn:hover {
    transform: translateY(-2px) scale(1.01);
    box-shadow: 0 16px 56px rgba(0,201,167,0.5);
    animation: none;
  }
  .enter-btn:active { transform: translateY(0) scale(1); }

  .hero-g {
    background: linear-gradient(135deg, #00C9A7 0%, #4A9EFF 45%, #A78BFA 100%);
    background-size: 200% auto;
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: gradientShift 6s ease infinite;
  }

  .sub-tag {
    display: inline-flex; align-items: center; gap: 6px;
    background: rgba(0,201,167,0.07);
    border: 1px solid rgba(0,201,167,0.22);
    border-radius: 20px; padding: 6px 14px;
    color: #00C9A7; font-size: 11px; font-weight: 700;
    letter-spacing: 0.1em; text-transform: uppercase;
  }

  .vi-input {
    width: 100%;
    height: 46px;
    box-sizing: border-box;
    padding: 0 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(0,201,167,0.22);
    border-radius: 11px;
    color: #fff;
    font-size: 14px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s ease, background 0.2s ease;
  }
  .vi-input::placeholder { color: rgba(255,255,255,0.35); }
  .vi-input:focus {
    border-color: rgba(0,201,167,0.6);
    background: rgba(0,201,167,0.04);
  }

  .vi-dd-item:hover {
    background: rgba(0,201,167,0.1) !important;
  }

  .form-card-grad {
    background:
      radial-gradient(circle at 0% 0%, rgba(0,201,167,0.08) 0%, transparent 50%),
      radial-gradient(circle at 100% 100%, rgba(74,158,255,0.06) 0%, transparent 50%),
      linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%);
  }

  .fld-label {
    display: block; font-size: 10.5px; font-weight: 700;
    color: rgba(255,255,255,0.5); letter-spacing: 0.08em;
    margin-bottom: 5px; text-transform: uppercase;
  }

  @media (max-width: 960px) {
    .hero-form-grid { grid-template-columns: 1fr !important; }
    .feature-grid { grid-template-columns: 1fr !important; }
  }
`;

// ─── Star field (decorative) ──────────────────────────────────────────────────
function StarField() {
  const stars = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    top:  Math.random() * 100,
    size: Math.random() * 2 + 0.8,
    dur:  Math.random() * 8 + 6,
    delay: Math.random() * 8,
    op:   (Math.random() * 0.4 + 0.2).toFixed(2),
    dx:   (Math.random() - 0.5) * 40,
    dy:   -(Math.random() * 60 + 20),
  }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {stars.map(s => (
        <div key={s.id} style={{
          position: "absolute",
          left: `${s.left}%`, top: `${s.top}%`,
          width: s.size, height: s.size,
          borderRadius: "50%",
          background: s.id % 5 === 0 ? "#A78BFA" : s.id % 3 === 0 ? "#4A9EFF" : "#00C9A7",
          "--op": s.op, "--drift-x": s.dx, "--drift-y": s.dy,
          animation: `starFloat ${s.dur}s ease-in-out ${s.delay}s infinite`,
          opacity: 0,
        }} />
      ))}
    </div>
  );
}

// ─── Card visuals (unchanged from original) ───────────────────────────────────
function TrainingViz() {
  return (
    <div style={{ height: 108, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <div style={{
        width: 60, height: 90, borderRadius: 12,
        border: "1.5px solid rgba(0,201,167,0.45)",
        background: "rgba(0,201,167,0.04)",
        position: "relative", overflow: "hidden", flexShrink: 0,
      }}>
        <div style={{
          position: "absolute", left: 4, right: 4, height: 1.5,
          background: "linear-gradient(90deg, transparent, #00C9A7, transparent)",
          animation: "scanLine 2.4s ease-in-out infinite",
          boxShadow: "0 0 6px rgba(0,201,167,0.6)",
        }} />
        <div style={{
          position: "absolute", bottom: 12, left: "50%", transform: "translateX(-50%)",
          width: 30, height: 36, borderRadius: 4,
          background: "rgba(255,255,255,0.07)",
        }}>
          <div style={{
            position: "absolute", inset: -5,
            border: "1.5px solid rgba(0,201,167,0.7)", borderRadius: 4,
            animation: "detectFrame 3s cubic-bezier(.22,1,.36,1) 0.3s infinite",
          }} />
          {[["-2px","-2px","tl"],["calc(100% - 6px)","-2px","tr"],["-2px","calc(100% - 6px)","bl"],["calc(100% - 6px)","calc(100% - 6px)","br"]].map(([l,t,k]) => (
            <div key={k} style={{
              position: "absolute", left: l, top: t,
              width: 7, height: 7,
              borderTop: k.includes("b") ? "none" : "2px solid #00C9A7",
              borderBottom: k.includes("t") ? "none" : "2px solid #00C9A7",
              borderLeft: k.includes("r") ? "none" : "2px solid #00C9A7",
              borderRight: k.includes("l") ? "none" : "2px solid #00C9A7",
            }} />
          ))}
        </div>
        <div style={{ position: "absolute", top: 5, left: "50%", transform: "translateX(-50%)", width: 12, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.15)" }} />
      </div>

      <svg width="28" height="14" viewBox="0 0 28 14" fill="none" style={{ flexShrink: 0, opacity: 0.5 }}>
        <path d="M0 7h24M18 2l6 5-6 5" stroke="#00C9A7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>

      <div style={{
        background: "rgba(0,201,167,0.08)",
        border: "1px solid rgba(0,201,167,0.25)",
        borderRadius: 12, padding: "12px 16px", textAlign: "center", flexShrink: 0,
        animation: "confidenceTick 0.5s 1s both",
      }}>
        <div style={{ color: "#00C9A7", fontSize: 28, fontWeight: 900, lineHeight: 1, letterSpacing: "-0.04em" }}>98%</div>
        <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 9, fontWeight: 700, letterSpacing: "0.08em", marginTop: 5 }}>ACCURACY</div>
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 4, justifyContent: "center" }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#00C9A7", animation: "pulseDot 1.4s ease-in-out infinite" }} />
          <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 9, fontWeight: 600 }}>LIVE</span>
        </div>
      </div>
    </div>
  );
}

function EdgeViz() {
  return (
    <div style={{ height: 108, display: "flex", alignItems: "center", justifyContent: "space-around" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{
          width: 58, height: 58, borderRadius: 14,
          background: "rgba(10,132,255,0.1)", border: "1px solid rgba(10,132,255,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 6px", fontSize: 26, position: "relative",
        }}>
          📱
          {[0, 0.5, 1.0].map((d, i) => (
            <div key={i} style={{
              position: "absolute", inset: -(i * 10 + 4),
              border: "1px solid rgba(10,132,255,0.18)",
              borderRadius: "50%",
              animation: `waveRipple 2s ease-out ${d}s infinite`,
            }} />
          ))}
        </div>
        <div style={{ color: "#4A9EFF", fontSize: 9, fontWeight: 700, letterSpacing: "0.07em" }}>ON-DEVICE</div>
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{ color: "rgba(255,255,255,0.1)", fontSize: 13, fontWeight: 900 }}>VS</div>
      </div>

      <div style={{ textAlign: "center", opacity: 0.55 }}>
        <div style={{
          width: 58, height: 58, borderRadius: 14,
          background: "rgba(255,92,92,0.06)", border: "1px solid rgba(255,92,92,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 6px", fontSize: 26, position: "relative",
        }}>
          ☁️
          <div style={{
            position: "absolute", inset: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{
              width: 2, height: 44,
              background: "#FF5C5C",
              transform: "rotate(45deg)",
              borderRadius: 2, opacity: 0.7,
            }} />
          </div>
        </div>
        <div style={{ color: "#FF5C5C", fontSize: 9, fontWeight: 700, letterSpacing: "0.04em" }}>NO CLOUD</div>
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{
          background: "rgba(10,132,255,0.08)", border: "1px solid rgba(10,132,255,0.28)",
          borderRadius: 12, padding: "10px 14px",
        }}>
          <div style={{ color: "#4A9EFF", fontSize: 26, fontWeight: 900, lineHeight: 1, letterSpacing: "-0.04em" }}>₹0</div>
          <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 9, fontWeight: 700, letterSpacing: "0.08em", marginTop: 4 }}>PER SCAN</div>
        </div>
      </div>
    </div>
  );
}

function SpeedViz() {
  const steps = [
    { label: "Sign up",     time: "0 hrs",  color: "#00C9A7" },
    { label: "Onboard",     time: "4 hrs",  color: "#4A9EFF" },
    { label: "Configure",   time: "8 hrs",  color: "#A78BFA" },
    { label: "First audit", time: "48 hrs", color: "#00E4A0", highlight: true },
  ];
  return (
    <div style={{ height: 108, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 6, height: 6, borderRadius: "50%",
            background: s.color, flexShrink: 0,
            boxShadow: s.highlight ? `0 0 8px ${s.color}` : "none",
          }} />
          <div style={{ flex: 1, height: 3, background: "rgba(255,255,255,0.05)", borderRadius: 2, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 2,
              background: `linear-gradient(90deg, ${s.color}99, ${s.color})`,
              width: "0%",
              animation: `stepFill 0.7s cubic-bezier(.22,1,.36,1) ${0.4 + i * 0.18}s both`,
              animationFillMode: "forwards",
            }} />
          </div>
          <span style={{
            color: s.highlight ? s.color : "rgba(255,255,255,0.3)",
            fontSize: 10, fontWeight: s.highlight ? 800 : 600,
            minWidth: 34, textAlign: "right",
          }}>
            {s.time}
          </span>
          <span style={{
            color: s.highlight ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.3)",
            fontSize: 10, fontWeight: s.highlight ? 700 : 500,
            minWidth: 60,
          }}>
            {s.label}
          </span>
        </div>
      ))}
      <div style={{ marginTop: 4, display: "flex", justifyContent: "flex-end" }}>
        <span style={{ color: "#00E4A0", fontSize: 10, fontWeight: 800 }}>⚡ 3× faster than traditional</span>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    color: "#00C9A7", tag: "Lowest Training Cost",
    title: "Zero training\nimages required",
    metric: "90%", metricLabel: "less setup time",
    desc: "Just upload pictures of your own products — our pre-trained foundation model does the rest. Field-ready in hours, not weeks.",
    Visual: TrainingViz,
  },
  {
    color: "#4A9EFF", tag: "Zero Recurring Cost",
    title: "Edge AI.\nNo cloud bills.",
    metric: "₹0", metricLabel: "per inference",
    desc: "Models run entirely on the device. No API calls. No per-scan pricing. The more you scale, the more you save.",
    Visual: EdgeViz,
  },
  {
    color: "#00E4A0", tag: "Fastest Implementation",
    title: "Live in\n48 hours",
    metric: "2 days", metricLabel: "avg time to first audit",
    desc: "Self-serve onboarding. No integrators, no custom dev. From signup to your first live field audit in under 48 hours.",
    Visual: SpeedViz,
  },
];

// ─── Company list (FMCG brands) ───────────────────────────────────────────────
const COMPANIES = [
  { name: "Coca-Cola",          domain: "coca-cola.com" },
  { name: "ITC",                domain: "itcportal.com" },
  { name: "Mars",               domain: "mars.com" },
  { name: "Britannia",          domain: "britannia.co.in" },
  { name: "Nestlé",             domain: "nestle.com" },
  { name: "PepsiCo",            domain: "pepsico.com" },
  { name: "Unilever",           domain: "unilever.com" },
  { name: "Hindustan Unilever", domain: "hul.co.in" },
  { name: "Procter & Gamble",   domain: "pg.com" },
  { name: "Colgate-Palmolive",  domain: "colgate.com" },
  { name: "Dabur",              domain: "dabur.com" },
  { name: "Parle Products",     domain: "parleproducts.com" },
  { name: "Mondelēz",           domain: "mondelezinternational.com" },
  { name: "Cadbury",            domain: "cadbury.co.uk" },
  { name: "Amul",               domain: "amul.com" },
  { name: "Haldiram's",         domain: "haldirams.com" },
  { name: "Marico",             domain: "marico.com" },
  { name: "Godrej",             domain: "godrejcp.com" },
  { name: "Emami",              domain: "emamigroup.com" },
  { name: "Reckitt",            domain: "reckitt.com" },
];

const logoUrl = (domain) => `https://logo.clearbit.com/${domain}`;

// ─── Company searchable dropdown ──────────────────────────────────────────────
function CompanyDropdown({ value, onChange }) {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false); setQuery("");
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const filtered = useMemo(
    () => COMPANIES.filter(c => c.name.toLowerCase().includes(query.toLowerCase())),
    [query]
  );
  const selected = COMPANIES.find(c => c.name === value);

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%" }}>
      <div
        onClick={() => setOpen(!open)}
        className="vi-input"
        style={{
          display: "flex", alignItems: "center", gap: 10,
          cursor: "pointer",
          color: selected ? "#fff" : "rgba(255,255,255,0.35)",
          borderColor: open ? "rgba(0,201,167,0.6)" : "rgba(0,201,167,0.22)",
        }}
      >
        {selected ? (
          <img
            src={logoUrl(selected.domain)}
            alt=""
            style={{ width: 22, height: 22, borderRadius: 4, background: "#fff", objectFit: "contain", flexShrink: 0 }}
            onError={(e) => { e.target.style.display = "none"; }}
          />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, opacity: 0.6 }}>
            <path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h2m2 0h2M9 13h2m2 0h2M9 17h2m2 0h2" stroke="#00C9A7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
        <span style={{ flex: 1, fontWeight: selected ? 600 : 400 }}>
          {selected ? selected.name : "Select your company"}
        </span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ opacity: 0.6, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }}>
          <path d="M3 5l4 4 4-4" stroke="rgba(255,255,255,0.7)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 8px)", left: 0, right: 0,
          background: "#0B1426",
          border: "1px solid rgba(0,201,167,0.28)",
          borderRadius: 12,
          zIndex: 20,
          boxShadow: "0 24px 60px rgba(0,0,0,0.7)",
          overflow: "hidden",
        }}>
          <div style={{ padding: 8, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <input
              autoFocus
              placeholder="Search company..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: "100%", boxSizing: "border-box",
                padding: "10px 12px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                color: "#fff", fontSize: 13, outline: "none",
                fontFamily: "inherit",
              }}
            />
          </div>
          <div style={{ maxHeight: 240, overflowY: "auto" }}>
            {filtered.length === 0 && (
              <div style={{ padding: "14px 16px", color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                No matches. Type your company name.
              </div>
            )}
            {filtered.map((c) => (
              <div
                key={c.name}
                className="vi-dd-item"
                onClick={() => { onChange(c.name); setOpen(false); setQuery(""); }}
                style={{
                  padding: "10px 14px",
                  display: "flex", alignItems: "center", gap: 12,
                  cursor: "pointer",
                  transition: "background 0.15s ease",
                }}
              >
                <img
                  src={logoUrl(c.domain)}
                  alt=""
                  style={{ width: 24, height: 24, borderRadius: 5, background: "#fff", objectFit: "contain", flexShrink: 0 }}
                  onError={(e) => { e.target.style.visibility = "hidden"; }}
                />
                <span style={{ color: "#fff", fontSize: 13.5, fontWeight: 500 }}>{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function VisionIntro() {
  const navigate = useNavigate();
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const frameRef = useRef(null);
  const targetMouse = useRef({ x: 0, y: 0 });

  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [phone,   setPhone]   = useState("");
  const [company, setCompany] = useState("");
  const [agree,   setAgree]   = useState(false);

  const canSubmit = name && email && phone && company && agree;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    console.log("Lead captured:", { name, email, phone, company });
    navigate("/select-product");
  };

  const onMouseMove = (e) => {
    targetMouse.current = {
      x: (e.clientX / window.innerWidth  - 0.5) * 2,
      y: (e.clientY / window.innerHeight - 0.5) * 2,
    };
  };

  useEffect(() => {
    const loop = () => {
      setMouse(prev => ({
        x: prev.x + (targetMouse.current.x - prev.x) * 0.07,
        y: prev.y + (targetMouse.current.y - prev.y) * 0.07,
      }));
      frameRef.current = requestAnimationFrame(loop);
    };
    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <>
      <style>{CSS}</style>

      <div
        onMouseMove={onMouseMove}
        style={{
          minHeight: "100vh",
          background: "#060C18",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
          overflow: "hidden",
          padding: "32px 24px 48px",
        }}
      >
        {/* Background decoration */}
        <StarField />
        <div className="bg-grid" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }} />
        <div style={{
          position: "absolute", top: "15%", left: "35%",
          transform: `translate(-50%, -50%) translate(${mouse.x * -18}px, ${mouse.y * -14}px)`,
          width: 800, height: 500,
          background: "radial-gradient(ellipse, rgba(0,201,167,0.09) 0%, transparent 65%)",
          pointerEvents: "none", zIndex: 0,
          transition: "transform 0.1s linear",
        }} />
        <div style={{
          position: "absolute", top: "20%", right: "5%",
          width: 500, height: 500,
          background: "radial-gradient(circle, rgba(74,158,255,0.07) 0%, transparent 65%)",
          pointerEvents: "none", zIndex: 0,
        }} />

        {/* Skip top-right */}
        <button
          onClick={() => navigate("/select-product")}
          style={{
            position: "absolute", top: 24, right: 32,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "rgba(255,255,255,0.45)",
            padding: "7px 16px", borderRadius: 20,
            fontSize: 12, fontWeight: 500,
            cursor: "pointer", fontFamily: "inherit",
            transition: "all 0.2s ease", zIndex: 5,
          }}
          onMouseEnter={e => { e.target.style.color = "rgba(255,255,255,0.95)"; e.target.style.borderColor = "rgba(255,255,255,0.2)"; }}
          onMouseLeave={e => { e.target.style.color = "rgba(255,255,255,0.45)"; e.target.style.borderColor = "rgba(255,255,255,0.1)"; }}
        >
          Skip →
        </button>

        {/* ── Above-the-fold: hero + form side by side ── */}
        <div style={{
          position: "relative", zIndex: 1,
          width: "100%", maxWidth: 1240, margin: "0 auto",
        }}>
          <div
            className="hero-form-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1.05fr 0.95fr",
              gap: 56,
              alignItems: "center",
              minHeight: "calc(100vh - 80px)",
              paddingTop: 20,
            }}
          >
            {/* LEFT: Hero */}
            <div style={{ maxWidth: 620 }}>
              <div className="sub-tag" style={{
                animation: "headlineReveal 0.7s cubic-bezier(.22,1,.36,1) 0.2s both",
                marginBottom: 20,
              }}>
                <span style={{ animation: "tagBlink 1.2s step-end infinite", color: "#FF5C5C" }}>●</span>
                New: SCAI Vision — AI Field Intelligence for FMCG
              </div>

              <h1 style={{
                fontSize: 56, fontWeight: 900, lineHeight: 1.04,
                letterSpacing: "-0.04em", margin: "0 0 18px",
                animation: "headlineReveal 0.8s cubic-bezier(.22,1,.36,1) 0.35s both",
                opacity: 0,
              }}>
                <span style={{ color: "rgba(255,255,255,0.95)" }}>World's </span>
                <span className="hero-g">Fastest, Cheapest</span>
                <span style={{ color: "rgba(255,255,255,0.95)" }}> and </span>
                <span className="hero-g">Most Intelligent</span>
                <span style={{ color: "rgba(255,255,255,0.95)" }}> IR Platform.</span>
              </h1>

              <p style={{
                color: "rgba(255,255,255,0.55)", fontSize: 16, lineHeight: 1.6,
                margin: "0 0 22px", maxWidth: 560,
                animation: "headlineReveal 0.7s cubic-bezier(.22,1,.36,1) 0.55s both",
                opacity: 0,
              }}>
                A complete AI vision engine. Lowest training cost, zero cloud bills,
                live in 48 hours. Built for India's trade.
              </p>

              <div style={{
                fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em",
                lineHeight: 1.4,
                animation: "headlineReveal 0.7s cubic-bezier(.22,1,.36,1) 0.7s both",
                opacity: 0,
              }}>
                <span className="hero-g">SCAI Vision</span>
                <span style={{ color: "rgba(255,255,255,0.95)" }}> sees every shelf. So your team </span>
                <span style={{ color: "#FF5C5C" }}>SELLS BETTER</span>
                <span style={{ color: "rgba(255,255,255,0.95)" }}>.</span>
              </div>

              <div style={{
                display: "flex", alignItems: "center", gap: 22,
                marginTop: 26,
                animation: "ctaReveal 0.8s cubic-bezier(.22,1,.36,1) 0.9s both",
                opacity: 0,
              }}>
                {[
                  { label: "Self-serve", color: "#00C9A7" },
                  { label: "Enterprise ready", color: "#4A9EFF" },
                  { label: "GT-first", color: "#A78BFA" },
                ].map((t) => (
                  <div key={t.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: t.color, opacity: 0.8 }} />
                    <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 12, fontWeight: 600 }}>{t.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: Form card */}
            <div
              className="form-card-grad"
              style={{
                border: "1px solid rgba(0,201,167,0.22)",
                borderRadius: 20,
                padding: "26px 28px",
                boxShadow: "0 30px 90px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
                animation: "cardRise 0.9s cubic-bezier(.22,1,.36,1) 0.5s both",
                opacity: 0,
              }}
            >
              <div style={{ marginBottom: 18 }}>
                <div style={{
                  fontSize: 12, fontWeight: 700,
                  color: "#00C9A7", letterSpacing: "0.08em",
                  textTransform: "uppercase", marginBottom: 4,
                }}>
                  Get Started
                </div>
                <h2 style={{
                  fontSize: 22, fontWeight: 900, letterSpacing: "-0.03em",
                  color: "rgba(255,255,255,0.95)", margin: 0, lineHeight: 1.25,
                }}>
                  Try <span className="hero-g">SCAI Vision</span> Free
                </h2>
                <p style={{
                  color: "rgba(255,255,255,0.5)", fontSize: 13,
                  margin: "4px 0 0",
                }}>
                  Live in 48 hours. No credit card required.
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <div>
                    <label className="fld-label">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rahul Singh"
                      className="vi-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="fld-label">Work Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="vi-input"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="fld-label">Phone</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <div className="vi-input" style={{
                      width: 86, flexShrink: 0,
                      display: "flex", alignItems: "center", gap: 6,
                      cursor: "default",
                    }}>
                      <span style={{ fontSize: 16 }} role="img" aria-label="India">🇮🇳</span>
                      <span style={{ color: "rgba(255,255,255,0.95)", fontWeight: 600, fontSize: 13 }}>+91</span>
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, ""))}
                      placeholder="98765 43210"
                      className="vi-input"
                      style={{ flex: 1 }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="fld-label">Company</label>
                  <CompanyDropdown value={company} onChange={setCompany} />
                </div>

                <label style={{
                  display: "flex", alignItems: "flex-start", gap: 9,
                  fontSize: 12, color: "rgba(255,255,255,0.6)",
                  cursor: "pointer", marginTop: 2,
                }}>
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    style={{
                      width: 15, height: 15, marginTop: 2,
                      accentColor: "#00C9A7", cursor: "pointer",
                    }}
                  />
                  <span>
                    I agree to the{" "}
                    <span style={{ color: "#00C9A7", textDecoration: "underline", fontWeight: 600 }}>
                      Terms & Conditions
                    </span>
                    . No spam, ever.
                  </span>
                </label>

                <button
                  type="submit"
                  className="enter-btn"
                  disabled={!canSubmit}
                  style={{
                    marginTop: 4,
                    opacity: canSubmit ? 1 : 0.55,
                    cursor: canSubmit ? "pointer" : "not-allowed",
                  }}
                >
                  Try SCAI Vision For Free
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="#001A14" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </form>
            </div>
          </div>

          {/* ── Below the fold: supporting feature cards ── */}
          <div style={{ marginTop: 24, paddingTop: 40, position: "relative" }}>
            <div style={{
              position: "absolute", top: 0, left: "5%", right: "5%", height: 1,
              background: "linear-gradient(90deg, transparent 0%, rgba(0,201,167,0.18) 30%, rgba(74,158,255,0.18) 70%, transparent 100%)",
              animation: "horizonGlow 5s ease-in-out infinite",
            }} />

            <div style={{ textAlign: "center", marginBottom: 24 }}>
              <div style={{
                fontSize: 11, fontWeight: 700,
                color: "rgba(255,255,255,0.5)", letterSpacing: "0.12em",
                textTransform: "uppercase", marginBottom: 8,
              }}>
                Why SCAI Vision
              </div>
              <h2 style={{
                fontSize: 28, fontWeight: 900, letterSpacing: "-0.03em",
                color: "rgba(255,255,255,0.95)", margin: 0,
              }}>
                Built for <span className="hero-g">scale, speed and savings</span>.
              </h2>
            </div>

            <div
              className="feature-grid"
              style={{
                display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14, width: "100%",
              }}
            >
              {FEATURES.map((f, i) => {
                const tiltX =  mouse.y * 3;
                const tiltY = -mouse.x * 3;
                return (
                  <div
                    key={i}
                    className="vi-card"
                    style={{
                      background: `linear-gradient(145deg, rgba(255,255,255,0.035) 0%, rgba(255,255,255,0.015) 100%)`,
                      border: `1px solid ${f.color}20`,
                      boxShadow: `0 0 40px ${f.color}08, inset 0 1px 0 rgba(255,255,255,0.06)`,
                      transform: `perspective(900px) rotateX(${tiltX * (i === 1 ? 0.7 : 1)}deg) rotateY(${tiltY * (i === 1 ? 0.7 : 1)}deg)`,
                    }}
                  >
                    <div style={{
                      position: "absolute", top: 0, left: "10%", right: "10%", height: 1,
                      background: `linear-gradient(90deg, transparent, ${f.color}60, transparent)`,
                    }} />

                    <div style={{
                      display: "inline-flex", alignItems: "center", gap: 6,
                      background: `${f.color}10`, border: `1px solid ${f.color}25`,
                      borderRadius: 16, padding: "3px 10px",
                      color: f.color, fontSize: 9.5, fontWeight: 700,
                      letterSpacing: "0.07em", marginBottom: 10,
                    }}>
                      {f.tag}
                    </div>

                    <h3 style={{
                      fontSize: 21, fontWeight: 900, letterSpacing: "-0.035em",
                      lineHeight: 1.15, color: "rgba(255,255,255,0.95)",
                      marginBottom: 4, whiteSpace: "pre-line",
                    }}>
                      {f.title}
                    </h3>

                    <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 12 }}>
                      <span style={{
                        color: f.color, fontSize: 26, fontWeight: 900,
                        letterSpacing: "-0.05em", lineHeight: 1,
                      }}>
                        {f.metric}
                      </span>
                      <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 10.5, fontWeight: 600 }}>
                        {f.metricLabel}
                      </span>
                    </div>

                    <div style={{
                      background: "rgba(0,0,0,0.2)", borderRadius: 10,
                      padding: "10px 14px", marginBottom: 12,
                      border: "1px solid rgba(255,255,255,0.05)",
                    }}>
                      <f.Visual />
                    </div>

                    <p style={{
                      color: "rgba(255,255,255,0.38)", fontSize: 12, lineHeight: 1.6, fontWeight: 400,
                    }}>
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
