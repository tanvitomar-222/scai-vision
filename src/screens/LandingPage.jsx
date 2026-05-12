import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Shared mini-components ────────────────────────────────────────────────
function LiveDot({ color = C.success }) {
  return (
    <span
      style={{
        width:        7,
        height:       7,
        borderRadius: "50%",
        background:   color,
        display:      "inline-block",
        animation:    "pulseDot 1.8s ease-in-out infinite",
        flexShrink:   0,
      }}
    />
  );
}

function TaskRow({ title, sub, status, delay = 0 }) {
  const isLive = status === "LIVE";
  return (
    <div
      className="fade-up task-row"
      style={{
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        "14px 16px",
        animationDelay: `${delay}s`,
      }}
    >
      <div>
        <div style={{ color: C.textPrimary, fontWeight: 600, fontSize: 14, letterSpacing: "-0.01em", marginBottom: 3 }}>
          {title}
        </div>
        <div style={{ color: C.textTertiary, fontSize: 12, fontWeight: 500 }}>
          {sub}
        </div>
      </div>

      {isLive ? (
        <span className="badge-live">
          <LiveDot />
          LIVE
        </span>
      ) : (
        <span className="badge-scheduled">SCHEDULED</span>
      )}
    </div>
  );
}

function StatCard({ value, label, color, delay = 0 }) {
  return (
    <div
      className="stat-card fade-up"
      style={{ flex: 1, textAlign: "center", padding: "16px 12px", animationDelay: `${delay}s` }}
    >
      <div style={{ fontSize: 26, fontWeight: 800, color, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
        {value}
      </div>
      <div style={{ color: C.textTertiary, fontSize: 11.5, fontWeight: 500, marginTop: 5, letterSpacing: "0.01em" }}>
        {label}
      </div>
    </div>
  );
}

// ─── Screen ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const navigate      = useNavigate();
  const [demoOpen, setDemoOpen] = useState(false);

  const tasks = [
    { title: "Cooler Purity Audit",        sub: "NCR Region",                  status: "LIVE"      },
    { title: "Shelf Share Tracking",       sub: "Modern Trade",                status: "LIVE"      },
    { title: "Diwali Promo Display Check", sub: "Pan India · 340 outlets",     status: "SCHEDULED" },
  ];

  const stats = [
    { value: "1,247", label: "Tasks Today",      color: C.teal    },
    { value: "92.4%", label: "Completion Rate",  color: C.blue    },
    { value: "3.2x",  label: "ROI vs Manual",    color: C.success },
  ];

  return (
    <>
      <style>{`
        ${KEYFRAMES}

        .task-row { transition: all 0.2s ease; border-radius: 10px; cursor: pointer; }
        .task-row:hover { background: var(--c-overlay-4); }

        .badge-live {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(0,228,160,0.12); color: ${C.success};
          padding: 5px 11px; border-radius: 20px;
          font-size: 11px; font-weight: 700; letter-spacing: 0.05em;
          border: 1px solid rgba(0,228,160,0.2);
        }
        .badge-scheduled {
          display: inline-flex; align-items: center;
          background: rgba(255,181,71,0.12); color: ${C.warning};
          padding: 5px 11px; border-radius: 20px;
          font-size: 11px; font-weight: 700; letter-spacing: 0.05em;
          border: 1px solid rgba(255,181,71,0.25);
        }
        .stat-card { transition: all 0.25s ease; border-radius: 10px; cursor: default; }
        .stat-card:hover { background: var(--c-overlay-4); transform: translateY(-2px); }

        .hero-gradient {
          background: linear-gradient(135deg, #00C9A7 0%, #0A84FF 50%, #00C9A7 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: gradientShift 4s ease infinite;
        }

        .btn-launch {
          background: ${C.teal}; color: #001A14;
          border: none; padding: 14px 28px; border-radius: 10px;
          font-weight: 700; font-size: 15px; cursor: pointer;
          transition: all 0.2s ease; display: inline-flex; align-items: center; gap: 8px;
          letter-spacing: -0.01em; font-family: inherit;
        }
        .btn-launch:hover { background: #00E4B8; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,201,167,0.35); }
        .btn-launch:active { transform: translateY(0); }

        .btn-demo {
          background: transparent; color: ${C.textPrimary};
          border: 1.5px solid ${C.subtleBorder}; padding: 14px 28px; border-radius: 10px;
          font-weight: 600; font-size: 15px; cursor: pointer;
          transition: all 0.2s ease; letter-spacing: -0.01em; font-family: inherit;
        }
        .btn-demo:hover { border-color: ${C.teal}; color: ${C.teal}; background: rgba(0,201,167,0.05); transform: translateY(-1px); }

        .preview-card { animation: float 5s ease-in-out infinite; }

        .trust-badge {
          display: flex; align-items: center; gap: 8px;
          color: ${C.textTertiary}; font-size: 13px; font-weight: 500;
          cursor: default; transition: color 0.2s;
        }
        .trust-badge:hover { color: ${C.textSecondary}; }
      `}</style>

      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>

        {/* BG grid */}
        <div className="bg-grid" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }} />

        {/* Radial glows */}
        <div style={{ position: "absolute", top: -120, right: -80, width: 600, height: 600,
          background: "radial-gradient(circle, rgba(0,201,167,0.09) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0 }} />
        <div style={{ position: "absolute", bottom: -100, left: -80, width: 500, height: 500,
          background: "radial-gradient(circle, rgba(10,132,255,0.07) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0 }} />

        {/* Nav */}
        <NavBar />

        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <main style={{
          position:        "relative",
          zIndex:          1,
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "space-between",
          padding:         "0 48px",
          flex:            1,
          gap:             48,
          maxWidth:        1280,
          margin:          "0 auto",
          width:           "100%",
        }}>

          {/* Left: text */}
          <div style={{ flex: "0 0 auto", maxWidth: 560 }}>

            {/* Badge */}
            <div className="fade-up" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "rgba(0,201,167,0.08)", border: `1px solid rgba(0,201,167,0.25)`,
              borderRadius: 20, padding: "6px 14px", marginBottom: 28, animationDelay: "0s",
            }}>
              <span style={{ fontSize: 13 }}>👁️</span>
              <span style={{ color: C.teal, fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                AI-Powered Image Intelligence
              </span>
            </div>

            {/* Headline */}
            <h1 className="fade-up" style={{
              fontSize: 62, fontWeight: 900, lineHeight: 1.08,
              letterSpacing: "-0.04em", marginBottom: 24, animationDelay: "0.1s",
            }}>
              <span style={{ color: C.textPrimary }}>Create</span><br />
              <span className="hero-gradient">Smart Vision</span><br />
              <span className="hero-gradient">Tasks</span><br />
              <span style={{ color: C.textPrimary }}>in Minutes</span>
            </h1>

            {/* Subtext */}
            <p className="fade-up" style={{
              color: C.textSecondary, fontSize: 17, lineHeight: 1.65,
              marginBottom: 36, maxWidth: 480, animationDelay: "0.2s", fontWeight: 400,
            }}>
              An AI engine that designs image audit tasks, recommends optimal
              configurations, targets the right outlets, and drives shelf execution
              — all from one dashboard.
            </p>

            {/* CTAs */}
            <div className="fade-up" style={{ display: "flex", gap: 14, alignItems: "center", animationDelay: "0.3s" }}>
              <button className="btn-launch" onClick={() => navigate("/intro")}>
                Launch Vision →
              </button>
              <button className="btn-demo" onClick={() => setDemoOpen(true)}>
                Book a Demo
              </button>
            </div>

            {/* Social proof */}
            <div className="fade-up" style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 32, animationDelay: "0.4s" }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                {["#FF6B6B","#4ECDC4","#45B7D1","#96CEB4"].map((bg, i) => (
                  <div key={i} style={{
                    width: 28, height: 28, borderRadius: "50%", background: bg,
                    border: `2px solid ${C.bg}`, marginLeft: i === 0 ? 0 : -8, zIndex: 4 - i,
                  }} />
                ))}
              </div>
              <div style={{ color: C.textSecondary, fontSize: 13 }}>
                <span style={{ color: C.textPrimary, fontWeight: 700 }}>200+</span> brands trust SCAI Vision
              </div>
            </div>
          </div>

          {/* Right: floating dashboard card */}
          <div className="fade-right preview-card" style={{ flex: "0 0 auto", width: 420, animationDelay: "0.25s" }}>

            <div style={{
              background:   C.card,
              border:       `1px solid ${C.cardBorder}`,
              borderRadius: 16,
              overflow:     "hidden",
              boxShadow:    "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px var(--c-overlay-4) inset",
            }}>
              {/* Title bar */}
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "16px 20px", borderBottom: `1px solid ${C.cardBorder}`,
              }}>
                <div style={{ display: "flex", gap: 7 }}>
                  {["#FF5F56","#FFBD2E","#27C93F"].map((c, i) => (
                    <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c, opacity: 0.9 }} />
                  ))}
                </div>
                <span style={{ color: C.teal, fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Active Vision Tasks
                </span>
                <div style={{ width: 44 }} />
              </div>

              {/* Task list */}
              <div style={{ padding: "8px 8px" }}>
                {tasks.map((t, i) => (
                  <div key={i}>
                    <TaskRow {...t} delay={0.4 + i * 0.1} />
                    {i < tasks.length - 1 && (
                      <div style={{ height: 1, background: C.cardBorder, margin: "0 8px", opacity: 0.6 }} />
                    )}
                  </div>
                ))}
              </div>

              <div style={{ height: 1, background: C.cardBorder, opacity: 0.8 }} />

              {/* Stats */}
              <div style={{ display: "flex", padding: "6px 8px 14px", gap: 4 }}>
                {stats.map((s, i) => (
                  <StatCard key={i} {...s} delay={0.6 + i * 0.08} />
                ))}
              </div>
            </div>

            {/* Floating toast — bottom-left */}
            <div className="fade-up" style={{
              position: "relative", marginTop: -18, marginLeft: -18,
              background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 12,
              padding: "12px 16px", display: "inline-flex", alignItems: "center", gap: 10,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)", animationDelay: "0.8s", zIndex: 2,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: "rgba(0,201,167,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              }}>🤖</div>
              <div>
                <div style={{ color: C.textPrimary, fontWeight: 700, fontSize: 13 }}>AI Task Created</div>
                <div style={{ color: C.teal, fontSize: 11, fontWeight: 500, marginTop: 2 }}>
                  "Cooler purity check · 124 outlets"
                </div>
              </div>
            </div>

            {/* Floating badge — top-right */}
            <div className="fade-up" style={{
              position: "relative", float: "right", marginTop: -90, marginRight: -12,
              background: C.card, border: `1px solid rgba(0,228,160,0.25)`,
              borderRadius: 12, padding: "10px 14px",
              display: "inline-flex", alignItems: "center", gap: 8,
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)", animationDelay: "0.9s", zIndex: 2,
            }}>
              <LiveDot />
              <span style={{ color: C.success, fontSize: 12, fontWeight: 700 }}>+23 tasks synced</span>
            </div>
          </div>
        </main>

        {/* ── Trust bar ─────────────────────────────────────────────────────── */}
        <footer style={{
          position: "relative", zIndex: 1,
          borderTop: `1px solid ${C.cardBorder}`,
          padding: "16px 48px",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 32,
          background: "rgba(17,24,39,0.5)", backdropFilter: "blur(8px)",
        }}>
          {["🏢 Trusted by leading CPG brands", "⚡ No code required", "🚀 Live in minutes"].map((txt, i) => (
            <>
              {i > 0 && (
                <div key={`dot-${i}`} style={{ width: 4, height: 4, borderRadius: "50%", background: C.textTertiary }} />
              )}
              <div key={txt} className="trust-badge">
                <span style={{ fontSize: 15 }}>{txt.split(" ")[0]}</span>
                {txt.split(" ").slice(1).join(" ")}
              </div>
            </>
          ))}
        </footer>
      </div>

      {/* ── Demo modal ─────────────────────────────────────────────────────── */}
      {demoOpen && (
        <div
          onClick={() => setDemoOpen(false)}
          style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: C.card, border: `1px solid ${C.cardBorder}`,
              borderRadius: 18, padding: 40, width: 440, textAlign: "center",
              boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 16 }}>📅</div>
            <h2 style={{ color: C.textPrimary, fontWeight: 800, fontSize: 22, marginBottom: 10, letterSpacing: "-0.02em" }}>
              Book a Demo
            </h2>
            <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
              Our team will walk you through the SCAI Vision Engine and tailor a live demo for your brand and category.
            </p>
            <button
              onClick={() => setDemoOpen(false)}
              style={{
                background: C.teal, color: "#001A14", border: "none",
                padding: "12px 28px", borderRadius: 10, fontWeight: 700,
                fontSize: 14, cursor: "pointer", width: "100%", fontFamily: "inherit",
              }}
            >
              Request Demo →
            </button>
            <button
              onClick={() => setDemoOpen(false)}
              style={{
                background: "none", border: "none", color: C.textTertiary,
                fontSize: 13, cursor: "pointer", marginTop: 16, fontFamily: "inherit",
              }}
            >
              Maybe later
            </button>
          </div>
        </div>
      )}
    </>
  );
}
