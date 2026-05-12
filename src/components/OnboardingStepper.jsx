import { C } from "../tokens";

// ─── Onboarding steps for SCAI Vision portal ────────────────────────────────
// These represent the setup journey: Products > Outlets > First Task > Go Live
// In production, step completion would come from backend state.
// For demo, we simulate: Products = done, Outlets = done, First Task = done, Go Live = pending

const STEPS = [
  { id: "products",   label: "Add Product Catalogue",   status: "completed" },
  { id: "outlets",    label: "Add Outlets",              status: "completed" },
  { id: "task",       label: "Create First Task",        status: "completed" },
  { id: "live",       label: "Go Live",                  status: "pending"   },
];

export default function OnboardingStepper() {
  const allDone = STEPS.every(s => s.status === "completed");
  if (allDone) return null; // Hide once fully onboarded

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 0,
      padding: "14px 24px",
      background: C.card,
      borderBottom: `1px solid ${C.cardBorder}`,
      flexShrink: 0,
    }}>
      {STEPS.map((step, i) => (
        <div key={step.id} style={{ display: "flex", alignItems: "center" }}>
          {/* Step badge + label */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
          }}>
            {/* Status badge */}
            {step.status === "completed" ? (
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "4px 10px", borderRadius: 12,
                background: "rgba(0,228,160,0.12)",
                border: "1px solid rgba(0,228,160,0.25)",
              }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="6" fill="#00E4A0" />
                  <path d="M5.5 8l2 2 3.5-3.5" stroke="#001A14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#00E4A0", letterSpacing: "0.02em" }}>
                  Completed
                </span>
              </span>
            ) : (
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "4px 10px", borderRadius: 12,
                background: "rgba(255,181,71,0.12)",
                border: "1px solid rgba(255,181,71,0.25)",
              }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="5.5" stroke={C.warning} strokeWidth="1.3" />
                  <path d="M8 5v3.5M8 10.5v.5" stroke={C.warning} strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <span style={{ fontSize: 11, fontWeight: 700, color: C.warning, letterSpacing: "0.02em" }}>
                  Pending
                </span>
              </span>
            )}

            {/* Step label */}
            <span style={{
              fontSize: 12.5, fontWeight: 600,
              color: step.status === "completed" ? C.textSecondary : C.textPrimary,
            }}>
              {step.label}
            </span>
          </div>

          {/* Connector line */}
          {i < STEPS.length - 1 && (
            <div style={{
              width: 48, height: 1.5,
              background: STEPS[i + 1].status === "completed"
                ? "rgba(0,228,160,0.4)"
                : C.cardBorder,
              margin: "0 12px",
            }} />
          )}
        </div>
      ))}

      {/* Back to Home button */}
      <button
        onClick={() => window.location.href = "#/home"}
        style={{
          marginLeft: "auto",
          display: "flex", alignItems: "center", gap: 6,
          padding: "7px 14px", borderRadius: 8,
          background: "transparent",
          border: `1px solid ${C.cardBorder}`,
          color: C.textSecondary,
          fontSize: 12, fontWeight: 600,
          cursor: "pointer",
          transition: "all 0.18s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = C.teal;
          e.currentTarget.style.color = C.textPrimary;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = C.cardBorder;
          e.currentTarget.style.color = C.textSecondary;
        }}
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
          <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back to Home
      </button>
    </div>
  );
}
