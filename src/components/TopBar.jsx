import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { C } from "../tokens";
import { BRAND } from "../data/seed";

// Minimal top bar: page title on left, credits + help + notifications + user on right.
export default function TopBar({ title, subtitle, right, onHintsClick }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    if (menuOpen) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  return (
    <header
      style={{
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        "0 36px",
        height:         60,
        borderBottom:   `1px solid ${C.cardBorder}`,
        background:     C.card,
        flexShrink:     0,
        position:       "sticky",
        top:            0,
        zIndex:         5,
      }}
    >
      {/* ── Left: page title + subtitle ───────────────────────────────── */}
      <div data-hint-id="hint-home-title" style={{ minWidth: 0, flex: 1 }}>
        {title && (
          <div style={{ fontSize: 15.5, fontWeight: 700, letterSpacing: "-0.015em", color: C.textPrimary }}>
            {title}
          </div>
        )}
        {subtitle && (
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 2 }}>
            {subtitle}
          </div>
        )}
      </div>

      {/* ── Right: page actions, credits, help, notifications, user ───── */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {right}

        {/* Hints icon button */}
        <button
          data-hint-id="hint-hints-btn"
          onClick={onHintsClick}
          aria-label="Guided hints"
          style={{
            width: 34, height: 34, borderRadius: 10,
            background: "transparent",
            border: `1px solid ${C.cardBorder}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: C.teal,
            transition: "all 0.18s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,201,167,0.08)";
            e.currentTarget.style.borderColor = C.teal;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = C.cardBorder;
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 11.5V11c0-1 1-1.5 2-2.5s1.5-1.5 1.5-2.5a2.5 2.5 0 00-5 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M6.5 11.5h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M6.5 13.5h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="8" cy="3" r="0.5" fill="currentColor" />
          </svg>
        </button>

        {/* Quick Start button */}
        <button
          style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "7px 14px",
            borderRadius: 20,
            background: "transparent",
            border: `1px solid ${C.teal}`,
            color: C.teal,
            fontSize: 12, fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.18s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,201,167,0.08)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
          }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
            <path d="M6.5 5.5l4 2.5-4 2.5z" fill="currentColor" />
          </svg>
          Quick Start
        </button>

        {/* Credits counter with circular ring */}
        <div data-hint-id="hint-credits" style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "5px 12px 5px 5px",
          borderRadius: 20,
          border: `1px solid ${C.cardBorder}`,
          background: C.overlay2,
        }}>
          {/* Circular progress ring */}
          <div style={{ position: "relative", width: 24, height: 24 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="12" cy="12" r="9" fill="none" stroke={C.overlay8} strokeWidth="2.5" />
              <circle cx="12" cy="12" r="9" fill="none" stroke={C.teal} strokeWidth="2.5"
                strokeDasharray={`${0.72 * 2 * Math.PI * 9} ${2 * Math.PI * 9}`}
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>
            <span style={{ color: C.teal }}>360</span>/500 Credits
          </span>
          {/* Expiry badge */}
          <span style={{
            fontSize: 10, fontWeight: 700,
            padding: "3px 8px", borderRadius: 10,
            background: "rgba(255,181,71,0.15)",
            color: C.warning,
            border: `1px solid rgba(255,181,71,0.25)`,
            letterSpacing: "0.02em",
          }}>
            Expires in 14 Days
          </span>
        </div>

        {/* Notifications bell */}
        <button
          aria-label="Notifications"
          style={{
            width: 34, height: 34, borderRadius: 10,
            background: "transparent",
            border: `1px solid ${C.cardBorder}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: C.textSecondary,
            position: "relative",
            transition: "all 0.18s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = C.textPrimary;
            e.currentTarget.style.background = C.overlay4;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = C.textSecondary;
            e.currentTarget.style.background = "transparent";
          }}
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
            <path d="M3.5 7a4.5 4.5 0 019 0v2l1 2H2.5l1-2V7z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M6.5 13a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span style={{
            position: "absolute", top: 7, right: 8,
            width: 7, height: 7, borderRadius: "50%",
            background: C.alert, border: `2px solid ${C.card}`,
          }} />
        </button>

      </div>
    </header>
  );
}
