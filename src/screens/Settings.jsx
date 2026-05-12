import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import { useTheme } from "../ThemeContext";
import { BRAND } from "../data/seed";

// Minimal Day-0 settings: profile, workspace, theme, sign out. Everything else deferred.
export default function Settings() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const [name, setName]   = useState("Amy");
  const [email, setEmail] = useState("amy@salescode.ai");

  return (
    <AppShell
      activeItem="settings"
      title="Settings"
      subtitle="Account, workspace and preferences"
    >
      <div style={{ maxWidth: 680 }}>
        {/* ── Profile ─────────────────────────────────────────────── */}
        <Section title="Your profile">
          <Field label="Full name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
          </Field>
          <Field label="Work email">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </Field>
        </Section>

        {/* ── Workspace ──────────────────────────────────────────── */}
        <Section title="Workspace">
          <Row label="Brand"   value={BRAND.name} />
          <Row label="Plan"    value={BRAND.plan} accent={C.teal} />
          <Row label="Region"  value="India" />
        </Section>

        {/* ── Appearance ─────────────────────────────────────────── */}
        <Section title="Appearance">
          <div style={{ display: "flex", gap: 8 }}>
            {["dark", "light", "system"].map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 9,
                  background: theme === t ? "rgba(0,201,167,0.14)" : "transparent",
                  border: `1px solid ${theme === t ? C.teal : C.cardBorder}`,
                  color: theme === t ? C.teal : C.textSecondary,
                  fontSize: 12.5, fontWeight: 600,
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </Section>

        {/* ── Danger zone ────────────────────────────────────────── */}
        <Section title="Session">
          <button
            onClick={() => navigate("/")}
            style={{
              padding: "10px 18px",
              borderRadius: 9,
              background: "transparent",
              border: `1px solid ${C.alert}50`,
              color: C.alert,
              fontSize: 13, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Sign out
          </button>
        </Section>
      </div>
    </AppShell>
  );
}

function Section({ title, children }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 12,
        padding: "18px 20px",
        marginBottom: 14,
      }}
    >
      <div style={{ fontSize: 13.5, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em", marginBottom: 12 }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textTertiary, letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 6 }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function Row({ label, value, accent }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "7px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
      <span style={{ color: C.textTertiary }}>{label}</span>
      <span style={{ color: accent || C.textPrimary, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 13px",
  borderRadius: 9,
  background: C.overlay3,
  border: `1px solid ${C.cardBorder}`,
  color: C.textPrimary,
  fontSize: 13,
  fontFamily: "inherit",
  outline: "none",
};
