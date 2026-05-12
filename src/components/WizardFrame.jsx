import { useNavigate } from "react-router-dom";
import AppShell from "./AppShell";
import { C } from "../tokens";

// 5-step wizard frame shared by Create / Configure / Outlets / Schedule / Review.
// Responsibilities:
//   - Show step indicator (5 dots with labels)
//   - Show back / next buttons
//   - Leaves page body to the child.
const STEPS = [
  { key: "create",    label: "Template",   path: "/create" },
  { key: "configure", label: "Details",    path: "/create-task/configure" },
  { key: "outlets",   label: "Outlets",    path: "/create-task/outlets" },
  { key: "schedule",  label: "Schedule",   path: "/create-task/schedule" },
  { key: "review",    label: "Review",     path: "/create-task/review" },
];

export default function WizardFrame({
  step,                  // 1..5
  title,
  subtitle,
  canContinue = true,
  continueLabel = "Continue",
  onContinue,
  onBack,
  hideBack = false,
  sidePanel,             // optional right rail (e.g. live summary)
  children,
}) {
  const navigate = useNavigate();
  const currentIdx = step - 1;

  const handleBack = () => {
    if (onBack) return onBack();
    if (step === 1) navigate("/home");
    else navigate(STEPS[currentIdx - 1].path);
  };

  const handleContinue = () => {
    if (!canContinue) return;
    if (onContinue) return onContinue();
    if (step === 5) navigate("/home");
    else navigate(STEPS[currentIdx + 1].path);
  };

  return (
    <AppShell
      activeItem="tasks"
      title={title}
      subtitle={subtitle}
      right={
        <button
          onClick={() => navigate("/home")}
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            background: "transparent",
            border: `1px solid ${C.cardBorder}`,
            color: C.textSecondary,
            fontSize: 12.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      }
    >
      {/* ── Step indicator ────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 0,
          marginBottom: 28,
          padding: "14px 20px",
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 12,
        }}
      >
        {STEPS.map((s, i) => {
          const done = i < currentIdx;
          const active = i === currentIdx;
          return (
            <div key={s.key} style={{ display: "flex", alignItems: "center", flex: i === STEPS.length - 1 ? "0 0 auto" : 1 }}>
              <div
                onClick={() => i < currentIdx && navigate(s.path)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  cursor: i < currentIdx ? "pointer" : "default",
                }}
              >
                <div
                  style={{
                    width: 24, height: 24, borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: done
                      ? C.teal
                      : active
                        ? `linear-gradient(135deg, ${C.teal}, #00A888)`
                        : "transparent",
                    border: `1.5px solid ${done || active ? C.teal : C.cardBorder}`,
                    color: done || active ? "#001A14" : C.textTertiary,
                    fontSize: 11, fontWeight: 800,
                    flexShrink: 0,
                    transition: "all 0.2s",
                  }}
                >
                  {done ? (
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: active ? 700 : 500,
                    color: active ? C.textPrimary : done ? C.textSecondary : C.textTertiary,
                    whiteSpace: "nowrap",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  style={{
                    flex: 1,
                    height: 2,
                    background: done ? C.teal : C.cardBorder,
                    margin: "0 14px",
                    borderRadius: 1,
                    transition: "background 0.25s",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* ── Page body ────────────────────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: sidePanel ? "1fr 320px" : "1fr",
          gap: 24,
          alignItems: "start",
        }}
      >
        <div>{children}</div>
        {sidePanel && (
          <div style={{ position: "sticky", top: 80 }}>{sidePanel}</div>
        )}
      </div>

      {/* ── Footer nav ──────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 32,
          paddingTop: 20,
          borderTop: `1px solid ${C.cardBorder}`,
        }}
      >
        {hideBack ? <div /> : (
          <button
            onClick={handleBack}
            style={{
              padding: "10px 18px",
              borderRadius: 10,
              background: "transparent",
              border: `1px solid ${C.cardBorder}`,
              color: C.textSecondary,
              fontSize: 13, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {step === 1 ? "Cancel" : "← Back"}
          </button>
        )}

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ fontSize: 12, color: C.textTertiary }}>
            Step {step} of 5
          </div>
          <button
            onClick={handleContinue}
            disabled={!canContinue}
            style={{
              padding: "10px 22px",
              borderRadius: 10,
              background: canContinue
                ? `linear-gradient(135deg, ${C.teal}, #00A888)`
                : C.overlay5,
              border: "none",
              color: canContinue ? "#001A14" : C.textTertiary,
              fontSize: 13, fontWeight: 700,
              cursor: canContinue ? "pointer" : "not-allowed",
              letterSpacing: "-0.01em",
              boxShadow: canContinue ? `0 4px 14px rgba(0,201,167,0.25)` : "none",
              transition: "all 0.15s",
            }}
          >
            {continueLabel} {step < 5 ? "→" : ""}
          </button>
        </div>
      </div>
    </AppShell>
  );
}
