import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { C } from "../tokens";

// Reusable stub for screens we deferred to Day 15.
// Used by: Insights, Templates, AI Explore.
export default function ComingSoon({ activeItem, title, tagline, eta = "Day 15", bullets = [] }) {
  const navigate = useNavigate();
  return (
    <AppShell activeItem={activeItem} title={title} subtitle={`Ships ${eta}`}>
      <div
        style={{
          maxWidth:     720,
          margin:       "0 auto",
          padding:      "48px 24px",
          textAlign:    "center",
        }}
      >
        {/* Soft halo */}
        <div
          style={{
            width: 72, height: 72, margin: "0 auto 22px",
            borderRadius: 20,
            background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
            boxShadow: `0 10px 30px rgba(0,201,167,0.28)`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="#001A14" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        <div
          style={{
            display: "inline-block",
            padding: "5px 12px",
            borderRadius: 14,
            background: "rgba(0,201,167,0.10)",
            border: `1px solid rgba(0,201,167,0.25)`,
            color: C.teal,
            fontSize: 11.5, fontWeight: 700, letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          COMING IN {eta.toUpperCase()}
        </div>

        <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", color: C.textPrimary, margin: "6px 0 10px" }}>
          {title}
        </h1>
        <p style={{ fontSize: 14.5, color: C.textSecondary, lineHeight: 1.55, margin: "0 auto 24px", maxWidth: 520 }}>
          {tagline}
        </p>

        {bullets.length > 0 && (
          <div
            style={{
              background:   C.card,
              border:       `1px solid ${C.cardBorder}`,
              borderRadius: 14,
              padding:      "18px 22px",
              textAlign:    "left",
              maxWidth:     520,
              margin:       "0 auto 26px",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: C.textTertiary, marginBottom: 12 }}>
              WHAT TO EXPECT
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
              {bullets.map((b, i) => (
                <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: C.textSecondary }}>
                  <span
                    style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: C.teal, flexShrink: 0, marginTop: 6,
                    }}
                  />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button
            onClick={() => navigate("/home")}
            style={{
              padding: "11px 20px",
              borderRadius: 10,
              background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
              border: "none",
              color: "#001A14",
              fontSize: 13, fontWeight: 700, letterSpacing: "-0.01em",
              cursor: "pointer",
              boxShadow: `0 4px 14px rgba(0,201,167,0.25)`,
            }}
          >
            Back to Home
          </button>
          <button
            onClick={() => navigate("/create")}
            style={{
              padding: "11px 20px",
              borderRadius: 10,
              background: "transparent",
              border: `1px solid ${C.cardBorder}`,
              color: C.textPrimary,
              fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em",
              cursor: "pointer",
            }}
          >
            Create a task instead
          </button>
        </div>
      </div>
    </AppShell>
  );
}
