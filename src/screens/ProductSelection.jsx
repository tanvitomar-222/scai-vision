import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Icons ─────────────────────────────────────────────────────────────────
function SFAIcon({ active }) {
  const stroke = active ? C.teal : "#4A7C6A";
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="6" y="3" width="16" height="22" rx="3" stroke={stroke} strokeWidth="1.8" />
      <line x1="10" y1="9"  x2="18" y2="9"  stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="10" y1="13" x2="18" y2="13" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="10" y1="17" x2="14" y2="17" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="17" cy="20" r="2.5" fill={stroke} />
      <path d="M15.5 20l1 1 2-2" stroke={active ? "#001A14" : C.card} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EB2BIcon({ active }) {
  const stroke = active ? C.teal : "#4A7C6A";
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="3" y="13" width="22" height="12" rx="3" stroke={stroke} strokeWidth="1.8" />
      <path d="M8 13V10a6 6 0 0112 0v3" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="19" r="2" fill={stroke} />
      <line x1="14" y1="21" x2="14" y2="23" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CheckCircle({ filled }) {
  return filled ? (
    <div
      style={{
        width: 26, height: 26, borderRadius: "50%",
        background: C.teal,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
        boxShadow: `0 0 12px rgba(0,201,167,0.5)`,
        animation: "checkPop 0.3s cubic-bezier(.34,1.56,.64,1) both",
      }}
    >
      <svg width="13" height="10" viewBox="0 0 13 10" fill="none">
        <path d="M1.5 5L5 8.5L11.5 1.5" stroke="#001A14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  ) : (
    <div style={{
      width: 26, height: 26, borderRadius: "50%",
      border: `2px solid ${C.subtleBorder}`, flexShrink: 0,
      transition: "border-color 0.2s ease",
    }} />
  );
}

// ─── Step Indicator ─────────────────────────────────────────────────────────
function StepIndicator({ hasSelection }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 40 }}>

      {/* Step 1 */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: C.teal,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 16px rgba(0,201,167,0.4)`,
          transition: "all 0.3s ease",
        }}>
          {hasSelection ? (
            <svg width="16" height="13" viewBox="0 0 16 13" fill="none">
              <path d="M1.5 6.5L6 11L14.5 1.5" stroke="#001A14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <span style={{ color: "#001A14", fontSize: 13, fontWeight: 800 }}>1</span>
          )}
        </div>
        <span style={{ color: C.teal, fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
          Product
        </span>
      </div>

      {/* Connector */}
      <div style={{
        width: 120, height: 2, background: C.cardBorder,
        margin: "0 8px", marginBottom: 24, borderRadius: 2,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, height: "100%",
          width: hasSelection ? "100%" : "0%",
          background: `linear-gradient(90deg, ${C.teal}, ${C.blue})`,
          borderRadius: 2,
          transition: "width 0.5s cubic-bezier(.22,1,.36,1)",
        }} />
      </div>

      {/* Step 2 */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: hasSelection ? "rgba(10,132,255,0.15)" : C.cardBorder,
          border: hasSelection ? `2px solid ${C.blue}` : `2px solid ${C.subtleBorder}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.35s ease",
        }}>
          <span style={{ color: hasSelection ? C.blue : C.textTertiary, fontSize: 13, fontWeight: 800, transition: "color 0.3s" }}>
            2
          </span>
        </div>
        <span style={{ color: hasSelection ? C.textSecondary : C.textTertiary, fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", transition: "color 0.3s" }}>
          Configure
        </span>
      </div>
    </div>
  );
}

// ─── Product Card ───────────────────────────────────────────────────────────
function ProductCard({ id, icon, title, description, pills, outletText, isSelected, onSelect, animDelay }) {
  return (
    <div
      onClick={() => onSelect(id)}
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onSelect(id)}
      className={`product-card scale-in ${isSelected ? "selected" : ""}`}
      style={{ animationDelay: `${animDelay}s` }}
    >
      {/* Top row */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{
          width: 56, height: 56, borderRadius: 14,
          background:   isSelected ? "rgba(0,201,167,0.14)" : "rgba(0,201,167,0.07)",
          border:       `1.5px solid ${isSelected ? "rgba(0,201,167,0.35)" : "rgba(0,201,167,0.12)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.25s ease", flexShrink: 0,
        }}>
          {icon}
        </div>
        <CheckCircle filled={isSelected} />
      </div>

      {/* Content */}
      <div style={{ flex: 1 }}>
        <h3 style={{ color: C.textPrimary, fontWeight: 700, fontSize: 19, letterSpacing: "-0.02em", marginBottom: 10, lineHeight: 1.2 }}>
          {title}
        </h3>
        <p style={{ color: C.textSecondary, fontSize: 14, lineHeight: 1.65, fontWeight: 400 }}>
          {description}
        </p>
      </div>

      {/* Pills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {pills.map((pill, i) => (
          <span key={i} className="feature-pill">{pill}</span>
        ))}
      </div>

      {/* Footer */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        paddingTop: 14,
        borderTop: `1px solid ${isSelected ? "rgba(0,201,167,0.15)" : C.cardBorder}`,
        transition: "border-color 0.25s ease",
        marginTop: "auto",
      }}>
        <span style={{
          width: 7, height: 7, borderRadius: "50%",
          background: isSelected ? C.teal : C.textTertiary,
          display: "inline-block", flexShrink: 0,
          animation: isSelected ? "pulseDot 1.8s ease-in-out infinite" : "none",
          transition: "background 0.25s ease",
        }} />
        <span style={{
          color: isSelected ? C.teal : C.textTertiary,
          fontSize: 12.5, fontWeight: 600,
          transition: "color 0.25s ease", letterSpacing: "-0.01em",
        }}>
          {outletText}
        </span>
      </div>

      {/* Selected inner glow */}
      {isSelected && (
        <div style={{
          position: "absolute", inset: 0, borderRadius: 18,
          background: "radial-gradient(ellipse at 30% 20%, rgba(0,201,167,0.05) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
      )}
    </div>
  );
}

// ─── Screen ────────────────────────────────────────────────────────────────
export default function ProductSelection() {
  const navigate     = useNavigate();
  const [selected, setSelected] = useState(null);
  const [loading, setLoading]   = useState(false);

  const handleContinue = () => {
    if (!selected || loading) return;
    setLoading(true);
    setTimeout(() => {
      navigate("/onboarding/products", { state: { product: selected } });
    }, 600);
  };

  const products = [
    {
      id: "sfa",
      icon: <SFAIcon active={selected === "sfa"} />,
      title: "My field reps will capture images",
      description: "Your sales team visits outlets as part of their daily route. Vision tasks are assigned to reps automatically when they check in — images get captured during their regular store visits. Powered by your SFA app.",
      pills: ["Route-based assignment", "Rep check-in", "Territory tracking"],
      outletText: "1,247 active outlets · 86 reps",
      animDelay: 0.25,
    },
    {
      id: "eb2b",
      icon: <EB2BIcon active={selected === "eb2b"} />,
      title: "Store owners will capture images",
      description: "Retailers take images themselves during restocking, order delivery, or promotional setups — no rep visit needed. Great for high-frequency, partner-driven audits at scale.",
      pills: ["Retailer self-serve", "Order-linked audits", "Promo verification"],
      outletText: "3,420 active retailers · 12 regions",
      animDelay: 0.35,
    },
  ];

  return (
    <>
      <style>{`
        ${KEYFRAMES}

        .product-card {
          position: relative; width: 420px; min-height: 320px;
          background: ${C.card}; border: 1.5px solid ${C.cardBorder};
          border-radius: 18px; padding: 32px; cursor: pointer;
          transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.18s ease;
          display: flex; flex-direction: column; gap: 20px; outline: none;
        }
        .product-card:hover {
          border-color: rgba(0,201,167,0.4);
          box-shadow: 0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,201,167,0.1) inset;
          transform: translateY(-3px);
        }
        .product-card.selected {
          border-color: ${C.teal};
          box-shadow: 0 0 0 1px ${C.teal}, 0 16px 56px rgba(0,0,0,0.5), 0 0 40px rgba(0,201,167,0.12);
          transform: translateY(-3px);
        }

        .feature-pill {
          display: inline-flex; align-items: center; gap: 6px;
          background: var(--c-overlay-4);
          border: 1px solid ${C.cardBorder}; border-radius: 20px;
          padding: 5px 12px; color: ${C.textSecondary};
          font-size: 12px; font-weight: 500; white-space: nowrap;
          transition: all 0.2s ease; letter-spacing: -0.01em;
        }
        .product-card.selected .feature-pill {
          background: rgba(0,201,167,0.06);
          border-color: rgba(0,201,167,0.2);
          color: rgba(0,201,167,0.85);
        }

        .btn-continue {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 14px 32px; border-radius: 11px;
          font-size: 15px; font-weight: 700; letter-spacing: -0.01em;
          cursor: pointer; border: none; font-family: inherit;
          transition: all 0.22s ease;
        }
        .btn-continue.off  { background: var(--c-overlay-6); color: ${C.textTertiary}; cursor: not-allowed; }
        .btn-continue.on   { background: ${C.teal}; color: #001A14; box-shadow: 0 8px 28px rgba(0,201,167,0.3); }
        .btn-continue.on:hover { background: #00E4B8; transform: translateY(-1px); box-shadow: 0 12px 36px rgba(0,201,167,0.4); }
        .btn-continue.on:active { transform: translateY(0); }

        @keyframes checkPop {
          0%   { transform: scale(0); opacity: 0; }
          60%  { transform: scale(1.2); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>

        {/* BG grid */}
        <div className="bg-grid" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }} />

        {/* Glows */}
        <div style={{ position: "absolute", top: -160, left: "50%", transform: "translateX(-50%)",
          width: 700, height: 500,
          background: "radial-gradient(ellipse, rgba(0,201,167,0.07) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0 }} />
        <div style={{ position: "absolute", bottom: -120, left: "50%", transform: "translateX(-50%)",
          width: 900, height: 400,
          background: "radial-gradient(ellipse, rgba(10,132,255,0.05) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0 }} />

        <NavBar />

        {/* ── Center ─────────────────────────────────────────────────────── */}
        <div style={{
          flex: 1, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          padding: "48px 24px", position: "relative", zIndex: 1,
        }}>
          <StepIndicator hasSelection={!!selected} />

          {/* Heading */}
          <div className="fade-up" style={{ textAlign: "center", marginBottom: 10, animationDelay: "0.1s" }}>
            <h1 style={{ color: C.textPrimary, fontWeight: 800, fontSize: 28, letterSpacing: "-0.03em", lineHeight: 1.25, marginBottom: 12 }}>
              Who will be capturing the images?
            </h1>
            <p style={{ color: C.textSecondary, fontSize: 16, fontWeight: 400, lineHeight: 1.6, maxWidth: 520, margin: "0 auto" }}>
              This determines how tasks are assigned, which outlets are targeted, and how images reach your dashboard.
            </p>
          </div>

          {/* Cards */}
          <div style={{ display: "flex", gap: 40, marginTop: 36, marginBottom: 28, justifyContent: "center", flexWrap: "wrap" }}>
            {products.map((p) => (
              <ProductCard
                key={p.id}
                {...p}
                isSelected={selected === p.id}
                onSelect={setSelected}
              />
            ))}
          </div>

          {/* Helper */}
          <p className="fade-up" style={{ color: C.textTertiary, fontSize: 13, marginBottom: 32, animationDelay: "0.45s" }}>
            Not sure?{" "}
            <span style={{
              color: C.textSecondary,
              textDecoration: "underline", textDecorationStyle: "dashed", textUnderlineOffset: 3,
              cursor: "pointer", transition: "color 0.2s",
            }}
              onMouseEnter={(e) => (e.target.style.color = C.teal)}
              onMouseLeave={(e) => (e.target.style.color = C.textSecondary)}
            >
              You can switch between products anytime from settings.
            </span>
          </p>

          {/* Footer bar */}
          <div className="fade-up" style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            width: "100%", maxWidth: 880, animationDelay: "0.5s",
          }}>
            {/* Back */}
            <button
              onClick={() => navigate("/")}
              style={{
                background: "none", border: "none",
                color: C.textTertiary, fontSize: 14, fontWeight: 500,
                cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                padding: "8px 4px", borderRadius: 8, transition: "color 0.2s", fontFamily: "inherit",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = C.textSecondary)}
              onMouseLeave={(e) => (e.currentTarget.style.color = C.textTertiary)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back to Home
            </button>

            {/* Right cluster */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              {selected && (
                <div className="fade-in" style={{ display: "flex", alignItems: "center", gap: 8, color: C.textSecondary, fontSize: 13, fontWeight: 500 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: "50%", background: C.teal,
                    display: "inline-block", animation: "pulseDot 1.8s ease-in-out infinite",
                  }} />
                  {selected === "sfa" ? "Field reps selected" : "Store owners selected"}
                </div>
              )}

              <button
                className={`btn-continue ${selected ? "on" : "off"}`}
                onClick={handleContinue}
                disabled={!selected || loading}
              >
                {loading ? (
                  <>
                    <span style={{
                      display: "inline-block", width: 14, height: 14,
                      border: "2px solid rgba(0,26,20,0.3)", borderTopColor: "#001A14",
                      borderRadius: "50%", animation: "spin 0.7s linear infinite",
                    }} />
                    Continuing...
                  </>
                ) : (
                  <>
                    Continue
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
