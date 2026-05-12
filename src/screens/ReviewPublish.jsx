import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import WizardFrame from "../components/WizardFrame";
import { C } from "../tokens";
import { TEMPLATES, OUTLETS } from "../data/seed";

// Step 5: Review everything, publish. Clean summary. No confetti, no animations.
function readDraft() {
  try { return JSON.parse(sessionStorage.getItem("scai-draft") || "{}"); }
  catch { return {}; }
}
function clearDraft() {
  try { sessionStorage.removeItem("scai-draft"); } catch {}
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch { return iso; }
}

export default function ReviewPublish() {
  const navigate = useNavigate();
  const draft = readDraft();
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished]   = useState(false);

  const tpl = useMemo(() => TEMPLATES.find((t) => t.id === draft.template), [draft.template]);
  const outletCount = (draft.outletIds || []).length;
  const sampleOutlets = useMemo(() => {
    const set = new Set(draft.outletIds || []);
    return OUTLETS.filter((o) => set.has(o.id)).slice(0, 4);
  }, [draft.outletIds]);

  const refUploaded = (draft.refImages || []).filter(Boolean).length;

  // Publish checklist
  const checks = [
    { done: !!(draft.name && draft.name.trim().length >= 3),   label: "Task named" },
    { done: refUploaded > 0,                                   label: "Reference images uploaded" },
    { done: outletCount > 0,                                   label: "Outlets selected" },
    { done: !!(draft.start && draft.end),                       label: "Schedule set" },
  ];
  const allPassing = checks.every((c) => c.done);

  const handlePublish = () => {
    setPublishing(true);
    setTimeout(() => {
      setPublishing(false);
      setPublished(true);
      clearDraft();
    }, 900);
  };

  if (published) return <PublishedScreen onHome={() => navigate("/home")} onAnother={() => navigate("/create")} />;

  return (
    <WizardFrame
      step={5}
      title="Review & publish"
      subtitle="One last look before it goes live in your reps' SFA app"
      canContinue={allPassing && !publishing}
      continueLabel={publishing ? "Publishing..." : "Publish task"}
      onContinue={handlePublish}
    >
      {/* ── Hero summary card ────────────────────────────────────────── */}
      <div
        style={{
          background: `linear-gradient(135deg, ${tpl ? `${tpl.accent}18` : "rgba(0,201,167,0.08)"}, transparent 60%), ${C.card}`,
          border: `1px solid ${tpl ? `${tpl.accent}40` : C.cardBorder}`,
          borderRadius: 14,
          padding: "20px 22px",
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          {tpl && (
            <span
              style={{
                padding: "3px 9px",
                borderRadius: 999,
                background: `${tpl.accent}22`,
                color: tpl.accent,
                fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
                border: `1px solid ${tpl.accent}40`,
              }}
            >
              {tpl.name}
            </span>
          )}
          <span
            style={{
              padding: "3px 9px",
              borderRadius: 999,
              background: C.overlay5,
              color: C.textSecondary,
              fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
              textTransform: "capitalize",
            }}
          >
            {draft.priority || "normal"} priority
          </span>
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.02em", lineHeight: 1.2 }}>
          {draft.name || "Untitled task"}
        </div>
        {draft.description && (
          <div style={{ fontSize: 13.5, color: C.textSecondary, marginTop: 8, lineHeight: 1.5 }}>
            {draft.description}
          </div>
        )}
      </div>

      {/* ── Section blocks ───────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14, marginBottom: 14 }}>
        <InfoBlock title="Reference images" editPath="/create-task/configure">
          {refUploaded === 0 ? (
            <div style={{ fontSize: 12.5, color: C.alert }}>
              No reference images yet. AI matching needs at least one.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(refUploaded, 4)}, 1fr)`, gap: 6 }}>
              {(draft.refImages || []).filter(Boolean).slice(0, 4).map((img, i) => (
                <div key={i} style={{ aspectRatio: "3/2", borderRadius: 6, overflow: "hidden", background: "#000" }}>
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>
          )}
        </InfoBlock>

        <InfoBlock title="Schedule" editPath="/create-task/schedule">
          <Row label="Start"      value={formatDate(draft.start)} />
          <Row label="End"        value={formatDate(draft.end)} />
          <Row label="Frequency"  value={draft.frequency ? draft.frequency.charAt(0).toUpperCase() + draft.frequency.slice(1) : "—"} />
          <Row label="Assignment" value={draft.assignment === "all" ? "All assigned reps" : "Specific reps"} />
        </InfoBlock>

        <InfoBlock title={`Outlets · ${outletCount}`} editPath="/create-task/outlets" fullWidth>
          {outletCount === 0 ? (
            <div style={{ fontSize: 12.5, color: C.alert }}>
              No outlets picked yet.
            </div>
          ) : (
            <>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
                {sampleOutlets.map((o) => (
                  <span
                    key={o.id}
                    style={{
                      fontSize: 12,
                      padding: "4px 9px",
                      borderRadius: 7,
                      background: C.overlay4,
                      border: `1px solid ${C.cardBorder}`,
                      color: C.textSecondary,
                    }}
                  >
                    {o.name}
                  </span>
                ))}
                {outletCount > 4 && (
                  <span style={{ fontSize: 12, padding: "4px 9px", color: C.textTertiary }}>
                    + {outletCount - 4} more
                  </span>
                )}
              </div>
            </>
          )}
        </InfoBlock>
      </div>

      {/* ── Readiness checklist ──────────────────────────────────────── */}
      <div
        style={{
          background: allPassing ? "rgba(0,201,167,0.07)" : "rgba(255,181,71,0.07)",
          border: `1px solid ${allPassing ? "rgba(0,201,167,0.3)" : "rgba(255,181,71,0.3)"}`,
          borderRadius: 12,
          padding: "14px 18px",
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: allPassing ? C.teal : C.warning, letterSpacing: "-0.01em", marginBottom: 10 }}>
          {allPassing ? "Ready to publish" : "Missing items"}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6 }}>
          {checks.map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: c.done ? C.textPrimary : C.textSecondary }}>
              <div
                style={{
                  width: 16, height: 16, borderRadius: "50%",
                  background: c.done ? C.teal : "transparent",
                  border: `1.5px solid ${c.done ? C.teal : C.cardBorder}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {c.done && (
                  <svg width="9" height="9" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8l3.5 3.5L13 5" stroke="#001A14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              {c.label}
            </div>
          ))}
        </div>
      </div>
    </WizardFrame>
  );
}

// ─── Info block ──────────────────────────────────────────────────────────────
function InfoBlock({ title, editPath, fullWidth, children }) {
  const navigate = useNavigate();
  return (
    <div
      style={{
        gridColumn: fullWidth ? "1 / -1" : "auto",
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 12,
        padding: "14px 16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: C.textTertiary, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          {title}
        </div>
        {editPath && (
          <button
            onClick={() => navigate(editPath)}
            style={{
              fontSize: 11.5, fontWeight: 600,
              color: C.teal,
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            Edit
          </button>
        )}
      </div>
      {children}
    </div>
  );
}
function Row({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "4px 0" }}>
      <span style={{ color: C.textTertiary }}>{label}</span>
      <span style={{ color: C.textPrimary, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

// ─── Published success screen ───────────────────────────────────────────────
function PublishedScreen({ onHome, onAnother }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
      }}
    >
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 18,
          padding: "40px 32px",
          textAlign: "center",
          maxWidth: 440,
          width: "100%",
        }}
      >
        <div
          style={{
            width: 58, height: 58, margin: "0 auto 18px",
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 10px 28px rgba(0,201,167,0.28)`,
          }}
        >
          <svg width="26" height="26" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l3.5 3.5L13 5" stroke="#001A14" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.02em" }}>
          Task published
        </div>
        <div style={{ fontSize: 13.5, color: C.textSecondary, marginTop: 8, lineHeight: 1.5 }}>
          Your reps will see it in their SFA app on their next sync. You'll start seeing results on your Home screen as photos come in.
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "center" }}>
          <button
            onClick={onHome}
            style={{
              padding: "11px 20px",
              borderRadius: 10,
              background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
              border: "none",
              color: "#001A14",
              fontSize: 13, fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Back to Home
          </button>
          <button
            onClick={onAnother}
            style={{
              padding: "11px 20px",
              borderRadius: 10,
              background: "transparent",
              border: `1px solid ${C.cardBorder}`,
              color: C.textPrimary,
              fontSize: 13, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Create another
          </button>
        </div>
      </div>
    </div>
  );
}
