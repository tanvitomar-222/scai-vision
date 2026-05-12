import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import WizardFrame from "../components/WizardFrame";
import { C } from "../tokens";
import { TEMPLATES } from "../data/seed";

const standardTemplates = TEMPLATES.filter((t) => t.group === "standard");
const aiTemplates       = TEMPLATES.filter((t) => t.group === "ai");

// Step 1: Pick a task type. 5 standard tiles + 2 AI tiles + Blank option.
export default function CreateVisionTask() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const prefill = params.get("template");
  const [selected, setSelected] = useState(prefill || null);

  return (
    <WizardFrame
      step={1}
      title="Create a new task"
      subtitle="Pick a task type. Each one captures different data and generates different insights."
      canContinue={!!selected}
      onContinue={() => {
        try {
          sessionStorage.setItem("scai-draft", JSON.stringify({ template: selected }));
        } catch {}
        navigate("/create-task/configure");
      }}
    >
      {/* ── Standard task types ──────────────────────────────────────── */}
      <SectionLabel label="Standard tasks" count={standardTemplates.length} />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 12,
          marginBottom: 24,
        }}
      >
        {standardTemplates.map((t) => (
          <TemplateTile
            key={t.id}
            template={t}
            active={selected === t.id}
            onClick={() => setSelected(t.id)}
          />
        ))}
      </div>

      {/* ── AI-driven personalised tasks ─────────────────────────────── */}
      <SectionLabel label="AI-personalised tasks" badge="Powered by SCAI Engine" />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 12,
          marginBottom: 20,
        }}
      >
        {aiTemplates.map((t) => (
          <TemplateTile
            key={t.id}
            template={t}
            active={selected === t.id}
            onClick={() => setSelected(t.id)}
            isAi
          />
        ))}
      </div>

      {/* ── Blank / start from scratch ───────────────────────────────── */}
      <div
        onClick={() => setSelected("blank")}
        style={{
          cursor: "pointer",
          padding: "14px 16px",
          borderRadius: 12,
          background: selected === "blank" ? "rgba(0,201,167,0.06)" : C.card,
          border: `1.5px solid ${selected === "blank" ? C.teal : C.cardBorder}`,
          display: "flex",
          alignItems: "center",
          gap: 12,
          transition: "all 0.15s",
        }}
      >
        <div
          style={{
            width: 36, height: 36, borderRadius: 9,
            background: C.overlay4,
            border: `1px dashed ${C.cardBorder}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: C.textSecondary,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>Start from scratch</div>
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 2 }}>Configure every detail manually</div>
        </div>
        {selected === "blank" && <Check />}
      </div>
    </WizardFrame>
  );
}

function SectionLabel({ label, count, badge }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
      <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", color: C.textTertiary, textTransform: "uppercase" }}>
        {label}
      </span>
      {count != null && (
        <span style={{ fontSize: 10.5, padding: "1px 7px", borderRadius: 999, background: C.overlay5, color: C.textTertiary, fontWeight: 700 }}>
          {count}
        </span>
      )}
      {badge && (
        <span style={{
          fontSize: 10, padding: "2px 8px", borderRadius: 999,
          background: "rgba(244,114,182,0.12)", color: "#F472B6",
          fontWeight: 700, letterSpacing: "0.04em",
          border: "1px solid rgba(244,114,182,0.3)",
        }}>
          {badge}
        </span>
      )}
    </div>
  );
}

function TemplateTile({ template, active, onClick, isAi }) {
  return (
    <div
      onClick={onClick}
      style={{
        cursor: "pointer",
        padding: "16px 16px 14px",
        borderRadius: 12,
        background: active ? "rgba(0,201,167,0.06)" : C.card,
        border: `1.5px solid ${active ? C.teal : C.cardBorder}`,
        position: "relative",
        overflow: "hidden",
        transition: "all 0.15s",
      }}
    >
      {/* corner glow */}
      <div
        style={{
          position: "absolute", top: -30, right: -30,
          width: 80, height: 80, borderRadius: "50%",
          background: template.accent, opacity: active ? 0.18 : 0.08,
          filter: "blur(20px)",
        }}
      />
      <div style={{ display: "flex", alignItems: "flex-start", gap: 11 }}>
        <div
          style={{
            width: 36, height: 36, borderRadius: 9,
            background: `${template.accent}22`,
            border: `1px solid ${template.accent}40`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: template.accent, flexShrink: 0,
          }}
        >
          <TemplateIcon id={template.icon} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em" }}>
              {template.name}
            </span>
            <span
              style={{
                fontSize: 10, fontWeight: 700, letterSpacing: "0.04em",
                color: template.accent,
                padding: "2px 6px", borderRadius: 999,
                background: `${template.accent}18`,
                border: `1px solid ${template.accent}40`,
              }}
            >
              {isAi ? "AI" : template.avgSetup}
            </span>
          </div>
          <div style={{ fontSize: 12, color: C.textSecondary, marginTop: 4, lineHeight: 1.45 }}>
            {template.tagline}
          </div>
        </div>
        {active && <Check />}
      </div>
    </div>
  );
}

function TemplateIcon({ id }) {
  const s = 17;
  switch (id) {
    case "availability":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <rect x="3" y="2" width="10" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 6h4M6 9h3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="5" cy="6" r="0.7" fill="currentColor" /><circle cx="5" cy="9" r="0.7" fill="currentColor" />
        </svg>
      );
    case "shelf":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <rect x="2" y="3" width="12" height="3" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <rect x="2" y="8" width="12" height="3" rx="1" stroke="currentColor" strokeWidth="1.3" />
          <path d="M5 3v3M9 3v3M5 8v3M9 8v3" stroke="currentColor" strokeWidth="1.1" />
          <path d="M2 13h12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "posm":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <path d="M3 3l10 2v6l-10 2V3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M6 4v8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "competitor":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <circle cx="6" cy="8" r="4" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="10" cy="8" r="4" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case "planogram":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M2 6h12M2 10h12M6 2v12M10 2v12" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "cooler":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <rect x="3" y="1" width="10" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M3 5h10M3 11h10" stroke="currentColor" strokeWidth="1.1" />
          <path d="M13 7h1M13 9h1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="8" cy="8" r="1.2" stroke="currentColor" strokeWidth="1" />
          <path d="M8 6.8v-0.5M8 9.2v0.5M6.8 8h-0.5M9.2 8h0.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" />
        </svg>
      );
    case "ai":
      return (
        <svg width={s} height={s} viewBox="0 0 16 16" fill="none">
          <path d="M8 2l1.5 3.5L13 7l-3.5 1.5L8 12l-1.5-3.5L3 7l3.5-1.5L8 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="12" cy="3" r="1" fill="currentColor" /><circle cx="13" cy="12" r="0.8" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

function Check() {
  return (
    <div
      style={{
        width: 22, height: 22, borderRadius: "50%",
        background: C.teal,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
        <path d="M3 8l3.5 3.5L13 5" stroke="#001A14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
