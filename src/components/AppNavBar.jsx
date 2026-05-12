import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { C } from "../tokens";

// Ordered stages — left = earlier, right = later.
// Users can go BACK (click tabs to the left) but NOT forward (tabs to the right are locked).
const APP_TABS = [
  { key: "dashboard",  label: "Dashboard",  path: "/dashboard" },
  { key: "my-tasks",   label: "Task",       path: "/my-tasks"  },
  { key: "analytics",  label: "Analytics",  path: "/analytics" },
];
const STAGE_ORDER = APP_TABS.map(t => t.key);

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 2a6 6 0 00-6 6v2.5L2.5 12v1h15v-1L16 10.5V8a6 6 0 00-6-6z"
        stroke={C.textSecondary}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 14a2 2 0 004 0"
        stroke={C.textSecondary}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AppNavBar({ activePage = "dashboard" }) {
  const navigate      = useNavigate();
  const location      = useLocation();
  const [hoveredTab, setHoveredTab] = useState(null);
  const [bellHovered, setBellHovered] = useState(false);

  const isOnboarding  = location.pathname.startsWith("/onboarding");
  const currentIdx    = STAGE_ORDER.indexOf(activePage);
  // taskId passed via location state so the Task tab can navigate back to the right task
  const taskId        = location.state?.taskId ?? 1;

  function handleTabClick(tab, tabIdx) {
    if (tabIdx >= currentIdx) return; // cannot go forward, current tab does nothing
    if (tab.key === "dashboard") navigate("/dashboard");
    else if (tab.key === "my-tasks") navigate(`/task/${taskId}`);
    else if (tab.key === "analytics") navigate("/analytics");
  }

  return (
    <nav
      style={{
        position:       "relative",
        zIndex:         10,
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        "0 24px 0 0",
        height:         64,
        borderBottom:   `1px solid ${C.cardBorder}`,
        background:     "rgba(10,15,26,0.97)",
        backdropFilter: "blur(12px)",
        flexShrink:     0,
      }}
    >
      {/* ── Logo ─────────────────────────────────────────────────────────── */}
      <div
        style={{
          display:     "flex",
          alignItems:  "center",
          gap:         14,
          padding:     "0 24px",
          cursor:      "pointer",
          height:      "100%",
          borderRight: `1px solid ${C.cardBorder}`,
          flexShrink:  0,
        }}
        onClick={() => navigate("/dashboard")}
      >
        <div
          style={{
            width:         32,
            height:        32,
            background:    `linear-gradient(135deg, ${C.teal}, #00A888)`,
            borderRadius:  8,
            display:       "flex",
            alignItems:    "center",
            justifyContent:"center",
            fontWeight:    800,
            fontSize:      13,
            color:         "#001A14",
            letterSpacing: "0.02em",
            boxShadow:     `0 4px 12px rgba(0,201,167,0.3)`,
            flexShrink:    0,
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

        {/* SFA pill */}
        <div
          style={{
            background:   "transparent",
            border:       `1.5px solid ${C.teal}`,
            borderRadius: 20,
            padding:      "3px 10px",
            color:        C.teal,
            fontSize:     11,
            fontWeight:   700,
            letterSpacing:"0.06em",
            textTransform:"uppercase",
          }}
        >
          SFA
        </div>
      </div>

      {/* ── Centre tabs — hidden during onboarding ────────────────────────── */}
      {!isOnboarding && (
        <div
          style={{
            display:   "flex",
            alignItems:"stretch",
            height:    "100%",
            position:  "absolute",
            left:      "50%",
            transform: "translateX(-50%)",
          }}
        >
          {APP_TABS.map((tab, tabIdx) => {
            const isActive   = activePage === tab.key;
            const isBack     = tabIdx < currentIdx;   // clickable — navigates back
            const isLocked   = tabIdx > currentIdx;   // grayed out, not clickable
            const isHovered  = hoveredTab === tab.key && !isLocked;
            return (
              <button
                key={tab.key}
                onMouseEnter={() => !isLocked && setHoveredTab(tab.key)}
                onMouseLeave={() => setHoveredTab(null)}
                onClick={() => handleTabClick(tab, tabIdx)}
                title={isLocked ? "Complete earlier steps first" : undefined}
                style={{
                  position:       "relative",
                  display:        "flex",
                  alignItems:     "center",
                  padding:        "0 20px",
                  background:     "none",
                  border:         "none",
                  cursor:         isLocked ? "not-allowed" : isBack ? "pointer" : "default",
                  color:          isLocked
                    ? C.textTertiary
                    : isActive
                      ? C.textPrimary
                      : isHovered
                        ? C.textSecondary
                        : C.textTertiary,
                  opacity:        isLocked ? 0.4 : 1,
                  fontSize:       14,
                  fontWeight:     isActive ? 600 : 500,
                  fontFamily:     "inherit",
                  whiteSpace:     "nowrap",
                  transition:     "color 0.18s ease, opacity 0.18s ease",
                  userSelect:     "none",
                }}
              >
                {tab.label}

                {/* Active underline */}
                <div
                  style={{
                    position:     "absolute",
                    bottom:       0,
                    left:         "50%",
                    transform:    "translateX(-50%)",
                    height:       2,
                    borderRadius: "2px 2px 0 0",
                    background:   C.teal,
                    width:        isActive ? "60%" : isHovered && isBack ? "30%" : "0%",
                    transition:   "width 0.2s ease",
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* ── Right cluster ────────────────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>

        {/* Notification bell */}
        <button
          onMouseEnter={() => setBellHovered(true)}
          onMouseLeave={() => setBellHovered(false)}
          style={{
            position:     "relative",
            width:        38,
            height:       38,
            borderRadius: 10,
            background:   bellHovered ? C.overlay6 : "none",
            border:       "none",
            cursor:       "pointer",
            display:      "flex",
            alignItems:   "center",
            justifyContent:"center",
            transition:   "background 0.18s ease",
          }}
        >
          <BellIcon />
          {/* Teal dot */}
          <div
            style={{
              position:     "absolute",
              top:          8,
              right:        8,
              width:        7,
              height:       7,
              borderRadius: "50%",
              background:   C.teal,
              border:       `1.5px solid ${C.bg}`,
              animation:    "pulseDot 2s ease-in-out infinite",
            }}
          />
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 24, background: C.subtleBorder, margin: "0 4px" }} />

        {/* User avatar + info */}
        <div
          style={{
            display:     "flex",
            alignItems:  "center",
            gap:         10,
            padding:     "6px 10px",
            borderRadius:10,
            cursor:      "pointer",
            transition:  "background 0.18s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = C.overlay5)}
          onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
        >
          {/* Avatar */}
          <div
            style={{
              width:         34,
              height:        34,
              borderRadius:  "50%",
              background:    `linear-gradient(135deg, ${C.teal}, #00A888)`,
              display:       "flex",
              alignItems:    "center",
              justifyContent:"center",
              fontWeight:    800,
              fontSize:      12,
              color:         "#001A14",
              letterSpacing: "0.02em",
              flexShrink:    0,
              boxShadow:     `0 0 12px rgba(0,201,167,0.3)`,
            }}
          >
            RS
          </div>

          {/* Name + role */}
          <div>
            <div style={{ color: C.textPrimary, fontSize: 13, fontWeight: 600, lineHeight: 1.2 }}>
              Rahul Singh
            </div>
            <div style={{ color: C.textTertiary, fontSize: 11, fontWeight: 500, marginTop: 1 }}>
              Admin
            </div>
          </div>

          {/* Chevron */}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ marginLeft: 2 }}>
            <path d="M4 5.5l3 3 3-3" stroke={C.textTertiary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </nav>
  );
}
