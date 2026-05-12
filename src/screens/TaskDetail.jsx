import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import { TASKS, TEMPLATES, OUTLETS } from "../data/seed";

const STATUS_COLOR = {
  live: "#22C55E", scheduled: C.warning, draft: C.textTertiary, completed: C.teal, paused: "#FBBF24",
};

function complianceColor(v) {
  if (v == null) return C.textTertiary;
  if (v >= 90) return C.teal;
  if (v >= 75) return C.warning;
  return C.alert;
}

// Synthesize per-outlet results for demo
function seedResults(taskId, count) {
  const sample = OUTLETS.slice(0, Math.min(count, OUTLETS.length));
  return sample.map((o, i) => {
    const hash = (taskId.charCodeAt(1) || 1) * 7 + i * 3;
    const captured = hash % 100 < 74;
    const compliance = captured ? 55 + (hash * 3) % 45 : null;
    const photos = captured ? 1 + (hash % 4) : 0;
    return { outlet: o, captured, compliance, photos };
  });
}

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const task = useMemo(() => TASKS.find((t) => t.id === id) || TASKS[0], [id]);
  const tpl  = TEMPLATES.find((t) => t.id === task.template) || { name: "Custom", accent: C.teal };
  const results = useMemo(() => seedResults(task.id, Math.min(task.outlets || 12, 40)), [task.id, task.outlets]);

  const [filter, setFilter] = useState("all");
  const capturedCount = results.filter((r) => r.captured).length;
  const avgCompl = useMemo(() => {
    const c = results.filter((r) => r.compliance != null);
    if (c.length === 0) return null;
    return Math.round(c.reduce((a, r) => a + r.compliance, 0) / c.length);
  }, [results]);

  const filteredResults = useMemo(() => {
    if (filter === "captured") return results.filter((r) => r.captured);
    if (filter === "pending")  return results.filter((r) => !r.captured);
    if (filter === "flagged")  return results.filter((r) => r.captured && r.compliance < 75);
    return results;
  }, [filter, results]);

  return (
    <AppShell
      activeItem="tasks"
      title={task.name}
      subtitle={`${tpl.name} · created ${task.createdAt} by ${task.createdBy}`}
      right={
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => navigate("/home")}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              background: "transparent",
              border: `1px solid ${C.cardBorder}`,
              color: C.textSecondary,
              fontSize: 12.5, fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ← All tasks
          </button>
          <button
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
              border: "none",
              color: "#001A14",
              fontSize: 12.5, fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Export CSV
          </button>
        </div>
      }
    >
      {/* ── Task Guidelines (if set) ──────────────────────────────────── */}
      {task.guidelines && (
        <div style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 14,
          padding: "16px 20px",
          marginBottom: 16,
          display: "flex",
          gap: 12,
          alignItems: "flex-start",
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "rgba(0,201,167,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, marginTop: 1,
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3h10v10H3z" stroke={C.teal} strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M5.5 6h5M5.5 8h3.5M5.5 10h4.5" stroke={C.teal} strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.teal, letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 4 }}>
              Task Guidelines
            </div>
            <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>
              {task.guidelines}
            </div>
          </div>
        </div>
      )}

      {/* ── Top stat strip ───────────────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr 1fr 1fr",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <StatusCard task={task} tpl={tpl} />
        <MetricCard label="Captured"         value={`${capturedCount} / ${results.length}`}  color={C.teal} />
        <MetricCard label="Avg compliance"   value={avgCompl != null ? `${avgCompl}%` : "—"} color={complianceColor(avgCompl)} />
        <MetricCard label="Flagged outlets"  value={results.filter((r) => r.captured && r.compliance < 75).length} color={C.alert} />
      </div>

      {/* ── Per-outlet results ───────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.015em" }}>
            Per-outlet results
          </div>
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 2 }}>
            {capturedCount} outlets audited so far · {results.length - capturedCount} still pending
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[
            { k: "all",       l: "All" },
            { k: "captured",  l: "Captured" },
            { k: "pending",   l: "Pending" },
            { k: "flagged",   l: "Flagged" },
          ].map((p) => (
            <button
              key={p.k}
              onClick={() => setFilter(p.k)}
              style={{
                padding: "6px 12px",
                borderRadius: 7,
                background: filter === p.k ? "#00C9A7" : "transparent",
                border: `1px solid ${filter === p.k ? C.teal : C.cardBorder}`,
                color: filter === p.k ? "#001A14" : C.textSecondary,
                fontSize: 12, fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {p.l}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 12,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2.2fr 1fr 0.9fr 1.3fr 0.8fr",
            gap: 16,
            padding: "11px 20px",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            borderBottom: `1px solid ${C.cardBorder}`,
            background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)",
          }}
        >
          <div>Outlet</div>
          <div>Region</div>
          <div>Photos</div>
          <div>Compliance</div>
          <div style={{ textAlign: "right" }}>Status</div>
        </div>

        {filteredResults.map((r) => (
          <ResultRow key={r.outlet.id} r={r} />
        ))}
        {filteredResults.length === 0 && (
          <div style={{ padding: "32px 20px", textAlign: "center", fontSize: 13, color: C.textTertiary }}>
            Nothing here in this filter.
          </div>
        )}
      </div>
    </AppShell>
  );
}

function StatusCard({ task, tpl }) {
  const color = STATUS_COLOR[task.status];
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 14,
        padding: "16px 18px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: tpl.accent, opacity: 0.85 }} />
      <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textTertiary, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        Status
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, boxShadow: `0 0 0 3px ${color}25` }} />
        <span style={{ fontSize: 17, fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.02em", textTransform: "capitalize" }}>
          {task.status}
        </span>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: `${tpl.accent}22`, color: tpl.accent, fontWeight: 700, letterSpacing: "0.02em" }}>
          {tpl.name}
        </span>
        <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: C.overlay4, color: C.textSecondary, fontWeight: 600 }}>
          {task.outlets} outlets
        </span>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 14,
        padding: "16px 18px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: color, opacity: 0.85 }} />
      <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textTertiary, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: C.textPrimary, marginTop: 6, letterSpacing: "-0.02em" }}>
        {value}
      </div>
    </div>
  );
}

function ResultRow({ r }) {
  const color = complianceColor(r.compliance);
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "2.2fr 1fr 0.9fr 1.3fr 0.8fr",
        gap: 16,
        padding: "12px 20px",
        alignItems: "center",
        borderBottom: `1px solid ${C.cardBorder}`,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {r.outlet.name}
        </div>
        <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 2 }}>
          {r.outlet.code} · {r.outlet.channel}
        </div>
      </div>
      <div style={{ fontSize: 12.5, color: C.textSecondary }}>{r.outlet.region}</div>
      <div style={{ fontSize: 12.5, color: r.captured ? C.textPrimary : C.textTertiary, fontWeight: 600 }}>
        {r.captured ? `${r.photos} photo${r.photos > 1 ? "s" : ""}` : "—"}
      </div>
      <div>
        {r.compliance == null ? (
          <span style={{ fontSize: 12, color: C.textTertiary }}>Pending</span>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ flex: 1, height: 5, borderRadius: 3, background: C.overlay7, overflow: "hidden", maxWidth: 110 }}>
              <div style={{ height: "100%", width: `${r.compliance}%`, background: color, transition: "width 0.4s" }} />
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color, minWidth: 32 }}>{r.compliance}%</span>
          </div>
        )}
      </div>
      <div style={{ textAlign: "right" }}>
        {r.captured ? (
          r.compliance < 75 ? (
            <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(255,92,92,0.15)", color: C.alert, fontWeight: 700, letterSpacing: "0.02em" }}>
              Flagged
            </span>
          ) : (
            <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(0,228,160,0.15)", color: C.success, fontWeight: 700, letterSpacing: "0.02em" }}>
              Passed
            </span>
          )
        ) : (
          <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(255,181,71,0.12)", color: C.warning, fontWeight: 700, letterSpacing: "0.02em" }}>
            Pending
          </span>
        )}
      </div>
    </div>
  );
}
