import { useNavigate } from "react-router-dom";
import { C } from "../tokens";

// Route map for each nav key
const ROUTES = {
  Dashboard: "/dashboard",
  Tasks:     "/dashboard",   // My Tasks screen not built yet → fall back to dashboard
  Explore:   "/explore",
  Outlets:   "/data",
  Analytics: null,           // not built yet
  Settings:  null,           // not built yet
};

const NAV_ITEMS = [
  {
    label: "Dashboard",
    d: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  },
  {
    label: "Tasks",
    d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  },
  {
    label: "Explore",
    d: "M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74z",
    badge: "3",
  },
  {
    label: "Outlets",
    d: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z",
  },
  {
    label: "Analytics",
    d: "M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    label: "Settings",
    d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
  },
];

/**
 * Shared 64-px icon-only sidebar used by all "inner" screens
 * (CreateVisionTask flow, AIExplore, etc.).
 *
 * Props:
 *   activeLabel  – string matching one of the NAV_ITEMS labels, e.g. "Explore"
 */
export default function IconSidebar({ activeLabel = "" }) {
  const navigate = useNavigate();

  const handleClick = (label) => {
    const route = ROUTES[label];
    if (route) {
      navigate(route);
    }
    // Items with no route yet (Analytics, Settings) do nothing silently
  };

  return (
    <div style={{
      width: 64,
      background: C.card,
      borderRight: `1px solid ${C.cardBorder}`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      paddingTop: 20,
      paddingBottom: 20,
      gap: 4,
      flexShrink: 0,
      position: "sticky",
      top: 0,
      height: "100vh",
    }}>
      {/* Logo */}
      <div style={{
        width: 36, height: 36, borderRadius: 10, background: C.teal,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 16, cursor: "pointer", flexShrink: 0,
      }} onClick={() => navigate("/dashboard")}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke="#000" strokeWidth={2.5} strokeLinecap="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      </div>

      {NAV_ITEMS.map(({ label, d, badge }) => {
        const isActive = label === activeLabel;
        const hasRoute = Boolean(ROUTES[label]);
        return (
          <div
            key={label}
            title={label}
            onClick={() => handleClick(label)}
            style={{
              width: isActive ? "100%" : 40,
              height: 40,
              borderRadius: isActive ? "0 10px 10px 0" : 10,
              cursor: hasRoute ? "pointer" : "default",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: isActive ? "rgba(0,201,167,0.1)" : "transparent",
              boxShadow: isActive ? `inset 3px 0 0 ${C.teal}` : "none",
              border: "none",
              transition: "background 0.15s",
              position: "relative",
            }}
            onMouseEnter={e => {
              if (!isActive && hasRoute) e.currentTarget.style.background = C.overlay4;
            }}
            onMouseLeave={e => {
              if (!isActive) e.currentTarget.style.background = "transparent";
            }}
          >
            <div style={{ position: "relative" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke={isActive ? C.teal : hasRoute ? C.textSecondary : C.textTertiary}
                strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d={d}/>
              </svg>
              {badge && (
                <div style={{
                  position: "absolute", top: -8, right: -10,
                  background: C.teal, color: "#000",
                  borderRadius: 8, fontSize: 8, fontWeight: 800,
                  padding: "1px 4px", lineHeight: 1.5,
                  pointerEvents: "none",
                }}>
                  {badge}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
