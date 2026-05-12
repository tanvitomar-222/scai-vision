import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { C } from "../tokens";

const NAV_LINKS = [
  { key: "features",   label: "Features",      path: null },
  { key: "how",        label: "How It Works",  path: null },
  { key: "pricing",    label: "Pricing",       path: null },
  { key: "customers",  label: "Customers",     path: null },
];

export default function NavBar() {
  const navigate   = useNavigate();
  const location   = useLocation();
  const [hovered, setHovered] = useState(null);

  return (
    <nav
      style={{
        position:       "relative",
        zIndex:         10,
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        "0 48px",
        height:         64,
        borderBottom:   `1px solid ${C.cardBorder}`,
        backdropFilter: "blur(12px)",
        background:     "rgba(10,15,26,0.88)",
        flexShrink:     0,
      }}
    >
      {/* ── Logo ─────────────────────────────────────────────────────────── */}
      <div
        style={{ display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
        onClick={() => navigate("/")}
      >
        <div
          style={{
            width:        32,
            height:       32,
            background:   `linear-gradient(135deg, ${C.teal}, #00A888)`,
            borderRadius: 8,
            display:      "flex",
            alignItems:   "center",
            justifyContent: "center",
            fontWeight:   800,
            fontSize:     13,
            color:        "#001A14",
            letterSpacing:"0.02em",
            boxShadow:    `0 4px 12px rgba(0,201,167,0.3)`,
            flexShrink:   0,
          }}
        >
          SC
        </div>

        <span style={{ fontWeight: 800, fontSize: 16, letterSpacing: "-0.02em", color: C.textPrimary }}>
          SCAI
        </span>

        <div style={{ width: 1, height: 18, background: C.subtleBorder }} />

        <span style={{ fontWeight: 600, fontSize: 14, color: C.teal, letterSpacing: "-0.01em" }}>
          Vision Engine
        </span>
      </div>

      {/* ── Centre nav links ──────────────────────────────────────────────── */}
      <div
        style={{
          display:   "flex",
          alignItems:"center",
          gap:       4,
          position:  "absolute",
          left:      "50%",
          transform: "translateX(-50%)",
        }}
      >
        {NAV_LINKS.map((item) => {
          const isHov = hovered === item.key;
          return (
            <button
              key={item.key}
              onMouseEnter={() => setHovered(item.key)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => item.path && navigate(item.path)}
              style={{
                color:        isHov ? C.textPrimary : C.textSecondary,
                fontSize:     14,
                fontWeight:   500,
                padding:      "7px 14px",
                borderRadius: 8,
                cursor:       "pointer",
                background:   isHov ? C.overlay5 : "none",
                border:       "none",
                whiteSpace:   "nowrap",
                transition:   "all 0.18s ease",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ── Right cluster ────────────────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {/* System status pill */}
        <div
          style={{
            display:      "flex",
            alignItems:   "center",
            gap:          7,
            background:   "rgba(0,228,160,0.08)",
            border:       "1px solid rgba(0,228,160,0.2)",
            borderRadius: 20,
            padding:      "6px 13px",
          }}
        >
          <span
            style={{
              width:        7,
              height:       7,
              borderRadius: "50%",
              background:   C.success,
              display:      "inline-block",
              animation:    "pulseDot 1.8s ease-in-out infinite",
            }}
          />
          <span style={{ color: C.success, fontSize: 12, fontWeight: 600 }}>
            All systems live
          </span>
        </div>

        {/* Sign In */}
        <button
          style={{
            background:   "none",
            border:       "none",
            color:        C.textSecondary,
            fontSize:     14,
            fontWeight:   600,
            cursor:       "pointer",
            padding:      "7px 14px",
            borderRadius: 8,
            transition:   "all 0.18s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = C.textPrimary;
            e.currentTarget.style.background = C.overlay5;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = C.textSecondary;
            e.currentTarget.style.background = "none";
          }}
        >
          Sign In
        </button>
      </div>
    </nav>
  );
}
