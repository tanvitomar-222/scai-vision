// ─── SCAI Vision Engine — Design Tokens ──────────────────────────────────────
// Single source of truth. Import wherever needed.
//
// Theme-sensitive colours use CSS custom properties — they automatically
// respond when the <html data-theme="…"> attribute changes.
// Brand / accent colours are static hex values used across both themes.

export const C = {
  // ── Theme-responsive (CSS custom properties) ─────────────────────────────
  bg:            "var(--c-bg)",
  card:          "var(--c-card)",
  cardBorder:    "var(--c-cardBorder)",
  elevated:      "var(--c-elevated)",
  textPrimary:   "var(--c-textPrimary)",
  textSecondary: "var(--c-textSecondary)",
  textTertiary:  "var(--c-textTertiary)",
  subtleBorder:  "var(--c-subtleBorder)",
  navBg:         "var(--c-navBg)",
  inputBg:       "var(--c-inputBg)",

  // ── Overlay / hover (theme-responsive) ────────────────────────────────────
  overlay1:      "var(--c-overlay-1)",
  overlay2:      "var(--c-overlay-2)",
  overlay3:      "var(--c-overlay-3)",
  overlay3b:     "var(--c-overlay-3b)",
  overlay4:      "var(--c-overlay-4)",
  overlay5:      "var(--c-overlay-5)",
  overlay6:      "var(--c-overlay-6)",
  overlay7:      "var(--c-overlay-7)",
  overlay8:      "var(--c-overlay-8)",
  overlay10:     "var(--c-overlay-10)",
  overlay12:     "var(--c-overlay-12)",
  overlay15:     "var(--c-overlay-15)",
  overlay20:     "var(--c-overlay-20)",
  overlay25:     "var(--c-overlay-25)",
  overlay30:     "var(--c-overlay-30)",
  overlay35:     "var(--c-overlay-35)",
  overlay45:     "var(--c-overlay-45)",
  overlay50:     "var(--c-overlay-50)",
  overlay55:     "var(--c-overlay-55)",
  gridLine:      "var(--c-gridLine)",

  // ── Brand / accent (static across themes) ────────────────────────────────
  teal:          "#00C9A7",
  blue:          "#0A84FF",
  success:       "#00E4A0",
  warning:       "#FFB547",
  alert:         "#FF5C5C",
};

// Shared keyframes string — inject once per screen via <style>
export const KEYFRAMES = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeInRight {
    from { opacity: 0; transform: translateX(36px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.94); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50%       { transform: translateY(-10px); }
  }
  @keyframes pulseDot {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.35; }
  }
  @keyframes checkPop {
    0%   { transform: scale(0); opacity: 0; }
    60%  { transform: scale(1.2); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
  }
  @keyframes cardSelect {
    0%   { box-shadow: 0 0 0 0 rgba(0,201,167,0); }
    50%  { box-shadow: 0 0 32px 6px rgba(0,201,167,0.18); }
    100% { box-shadow: 0 0 20px 2px rgba(0,201,167,0.12); }
  }
  @keyframes gradientShift {
    0%   { background-position: 0% 50%; }
    50%  { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  @keyframes gridPulse {
    0%, 100% { opacity: 0.03; }
    50%       { opacity: 0.065; }
  }
  @keyframes spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes countUp {
    from { opacity: 0; transform: scale(0.85); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes tealPulse {
    0%   { box-shadow: 0 0 0 0 rgba(0,201,167,0.45), 0 16px 48px rgba(0,0,0,0.4); border-color: rgba(0,201,167,0.6); }
    50%  { box-shadow: 0 0 18px 4px rgba(0,201,167,0.2), 0 16px 48px rgba(0,0,0,0.4); border-color: rgba(0,201,167,0.25); }
    100% { box-shadow: 0 0 0 0 rgba(0,201,167,0.45), 0 16px 48px rgba(0,0,0,0.4); border-color: rgba(0,201,167,0.6); }
  }

  .fade-up    { animation: fadeInUp   0.55s cubic-bezier(.22,1,.36,1) both; }
  .fade-right { animation: fadeInRight 0.75s cubic-bezier(.22,1,.36,1) both; }
  .fade-in    { animation: fadeIn     0.4s ease both; }
  .scale-in   { animation: scaleIn   0.55s cubic-bezier(.22,1,.36,1) both; }
  .float-card { animation: float 5s ease-in-out infinite; }

  .bg-grid {
    background-image:
      linear-gradient(var(--c-gridLine) 1px, transparent 1px),
      linear-gradient(90deg, var(--c-gridLine) 1px, transparent 1px);
    background-size: 52px 52px;
    animation: gridPulse 7s ease-in-out infinite;
  }
`;
