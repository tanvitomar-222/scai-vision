import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { C } from "../tokens";


// ─── Icons ────────────────────────────────────────────────────────────────────
const icons = {
  home: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2.5 6.5L8 2l5.5 4.5V13a1 1 0 01-1 1h-9a1 1 0 01-1-1V6.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  ),
  tasks: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="12" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  outlets: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 14s5-4.5 5-8A5 5 0 108 14z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="8" cy="6" r="1.8" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ),
  database: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <ellipse cx="8" cy="4" rx="5" ry="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3 4v4c0 1.1 2.24 2 5 2s5-.9 5-2V4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M3 8v4c0 1.1 2.24 2 5 2s5-.9 5-2V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
  insights: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 12l3.5-4 3 2.5L12 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="5.5" r="1.5" fill="currentColor" />
    </svg>
  ),
  templates: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="8.5" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="2" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ),
  explore: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 5.5L7 9l-1.5 2.5L7 9l2.5-1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  plus: (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  displays: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="2" y="3" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M5 13h6M8 11v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M5.5 6.5l2 1.5-2 1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  settings: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.42 1.42M11.53 11.53l1.42 1.42M3.05 12.95l1.42-1.42M11.53 4.47l1.42-1.42"
        stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  ),
};

// ─── Navigation structure (grouped like Sales Agent) ─────────────────────────
const VISION_ITEMS = [
  { key: "home",     label: "Home",              icon: "home",     path: "/home" },
  { key: "tasks",    label: "Tasks",             icon: "tasks",    path: "/tasks",    badge: "8" },
  { key: "displays", label: "Display Programs",  icon: "displays", path: "/displays", badge: "5" },
];

const MANAGE_ITEMS = [
  { key: "insights", label: "Insights",          icon: "insights", path: "/insights" },
  { key: "data",     label: "Data Management",   icon: "database", path: "/data" },
  { key: "settings", label: "Settings",          icon: "settings", path: "/settings" },
];

const COMING_ITEMS = [
  { key: "templates", label: "Template Library",  icon: "templates", path: "/templates" },
  { key: "explore",   label: "AI Explore",        icon: "explore",   path: "/explore" },
];

export default function Sidebar({ activeItem = null }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);

  function Row({ item, isActive, disabled }) {
    const isHov = hovered === item.key;
    const color = isActive
      ? C.textPrimary
      : disabled
        ? C.textTertiary
        : isHov
          ? C.textPrimary
          : C.textSecondary;
    return (
      <div
        data-hint-id={`hint-nav-${item.key}`}
        onMouseEnter={() => setHovered(item.key)}
        onMouseLeave={() => setHovered(null)}
        onClick={() => !disabled && item.path && navigate(item.path)}
        style={{
          position:     "relative",
          display:      "flex",
          alignItems:   "center",
          gap:          11,
          padding:      "9px 14px",
          borderRadius: 10,
          cursor:       disabled ? "default" : "pointer",
          color,
          background:   isActive
            ? "rgba(0,201,167,0.08)"
            : isHov && !disabled
              ? C.overlay4
              : "transparent",
          transition:   "all 0.18s ease",
          borderLeft:   isActive
            ? `2.5px solid ${C.teal}`
            : "2.5px solid transparent",
          marginLeft:   -2,
          opacity:      disabled ? 0.72 : 1,
        }}
      >
        <span style={{ display: "flex", flexShrink: 0, opacity: isActive ? 1 : 0.85 }}>
          {icons[item.icon]}
        </span>
        <span style={{ fontSize: 13, fontWeight: 500, flex: 1, letterSpacing: "-0.01em" }}>
          {item.label}
        </span>
        {item.badge && (
          <div
            style={{
              background: "rgba(0,201,167,0.15)",
              color: C.teal,
              fontSize: 10.5, fontWeight: 700,
              padding: "2px 7px", borderRadius: 10,
              letterSpacing: "0.03em",
              border: `1px solid rgba(0,201,167,0.25)`,
            }}
          >
            {item.badge}
          </div>
        )}
        {disabled && (
          <div style={{
            fontSize: 9.5, fontWeight: 700, letterSpacing: "0.08em",
            color: C.textTertiary,
            padding: "2px 6px", borderRadius: 6,
            background: C.overlay4,
            border: `1px solid ${C.cardBorder}`,
          }}>
            SOON
          </div>
        )}
      </div>
    );
  }

  return (
    <aside
      style={{
        width:        232,
        flexShrink:   0,
        background:   C.card,
        borderRight:  `1px solid ${C.cardBorder}`,
        display:      "flex",
        flexDirection:"column",
        overflow:     "hidden",
        position:     "sticky",
        top:          0,
        height:       "100vh",
      }}
    >
      {/* ── Scrollable nav area ──────────────────────────────────────── */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "16px 12px 12px",
      }}>
        {/* ── Logo ───────────────────────────────────────────────────── */}
        <div
          style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 10px 18px", cursor: "pointer" }}
          onClick={() => navigate("/home")}
        >
          <div
            style={{
              width: 30, height: 30,
              background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
              borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: 12, color: "#001A14", letterSpacing: "0.02em",
              boxShadow: `0 4px 10px rgba(0,201,167,0.25)`,
            }}
          >
            SC
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.02em", lineHeight: 1.1 }}>
              SCAI Vision
            </div>
            <div style={{ fontSize: 10.5, color: C.teal, fontWeight: 600, lineHeight: 1.2 }}>
              Brand Portal
            </div>
          </div>
        </div>

        {/* ── VISION section ─────────────────────────────────────────── */}
        <SectionLabel>Vision</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, marginBottom: 6 }}>
          {VISION_ITEMS.map((item) => (
            <Row key={item.key} item={item} isActive={activeItem === item.key} />
          ))}
        </div>

        {/* ── MANAGE section ─────────────────────────────────────────── */}
        <SectionLabel style={{ marginTop: 14 }}>Manage</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, marginBottom: 6 }}>
          {MANAGE_ITEMS.map((item) => (
            <Row key={item.key} item={item} isActive={activeItem === item.key} />
          ))}
        </div>

        {/* ── COMING SOON section ────────────────────────────────────── */}
        <SectionLabel style={{ marginTop: 14 }}>Coming Soon</SectionLabel>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {COMING_ITEMS.map((item) => (
            <Row key={item.key} item={item} isActive={activeItem === item.key} disabled />
          ))}
        </div>
      </div>

      {/* ── Fixed bottom section (never scrolls) ─────────────────────── */}
      <div style={{
        flexShrink: 0,
        padding: "0 12px 16px",
        borderTop: `1px solid ${C.cardBorder}`,
        background: C.card,
      }}>

      {/* ── User info ────────────────────────────────────────────────── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "8px 10px",
        marginTop: 12,
        marginBottom: 8,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: "50%",
          background: C.teal,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 700, color: "#001A14",
        }}>
          AM
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, lineHeight: 1.2 }}>Amy</div>
          <div style={{ fontSize: 10.5, color: C.textTertiary }}>Admin</div>
        </div>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ color: C.textTertiary, flexShrink: 0 }}>
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* ── Credits Used ─────────────────────────────────────────────── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "6px 10px",
        marginBottom: 8,
      }}>
        {/* Circular ring */}
        <div style={{ position: "relative", width: 22, height: 22 }}>
          <svg width="22" height="22" viewBox="0 0 22 22" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="11" cy="11" r="8" fill="none" stroke={C.overlay8} strokeWidth="2.5" />
            <circle cx="11" cy="11" r="8" fill="none" stroke={C.teal} strokeWidth="2.5"
              strokeDasharray={`${0.72 * 2 * Math.PI * 8} ${2 * Math.PI * 8}`}
              strokeLinecap="round"
            />
          </svg>
        </div>
        <span style={{ fontSize: 12, color: C.textSecondary }}>
          Credits Used: <span style={{ fontWeight: 700, color: C.teal }}>360</span> /500
        </span>
      </div>

      {/* ── Upgrade CTA ──────────────────────────────────────────────── */}
      <button
        onClick={() => navigate("/settings")}
        style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          padding: "10px 14px",
          borderRadius: 10,
          background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
          border: "none",
          color: "#001A14",
          fontSize: 12.5, fontWeight: 700,
          cursor: "pointer",
          boxShadow: `0 4px 14px rgba(0,201,167,0.28)`,
          transition: "transform 0.15s, box-shadow 0.15s",
          width: "100%",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-1px)";
          e.currentTarget.style.boxShadow = `0 6px 18px rgba(0,201,167,0.38)`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = `0 4px 14px rgba(0,201,167,0.28)`;
        }}
      >
        <span style={{ fontSize: 13 }}>&#x1F451;</span>
        Upgrade Now
      </button>
      </div>
    </aside>
  );
}

function SectionLabel({ children, style }) {
  return (
    <div
      style={{
        fontSize: 10.5,
        fontWeight: 700,
        letterSpacing: "0.08em",
        color: C.textTertiary,
        padding: "0 14px 6px",
        textTransform: "uppercase",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
