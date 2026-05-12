import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import { TASKS, TEMPLATES, computeStats, BRAND } from "../data/seed";

// ─── Onboarding steps for "Go Live" section ──────────────────────────────────
const ONBOARDING_STEPS = [
  { id: "products", label: "Add Product Catalogue", status: "completed", path: "/data" },
  { id: "outlets",  label: "Add Outlets",           status: "completed", path: "/data" },
  { id: "task",     label: "Create First Task",     status: "completed", path: "/create" },
  { id: "live",     label: "Go Live",               status: "pending",   path: "/tasks" },
];

// ─── Status + template pill config ───────────────────────────────────────────
const STATUS = {
  live:      { label: "Live",       color: "#22C55E" },
  scheduled: { label: "Scheduled",  color: C.warning },
  draft:     { label: "Draft",      color: C.textTertiary },
  completed: { label: "Completed",  color: C.teal    },
  paused:    { label: "Paused",     color: "#FBBF24" },
};

function templateMeta(id) {
  return TEMPLATES.find((t) => t.id === id) || { name: id, accent: C.textSecondary };
}

// ─── Home = the default landing screen ───────────────────────────────────────
export default function Home() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [nextStepOpen, setNextStepOpen] = useState(true);

  const nextStep = ONBOARDING_STEPS.find(s => s.status === "pending");

  const stats = useMemo(() => computeStats(TASKS), []);

  const filtered = useMemo(() => {
    if (filter === "all") return TASKS;
    return TASKS.filter((t) => t.status === filter);
  }, [filter]);

  return (
    <>
    <AppShell
      activeItem="home"
      title={`Welcome back, Amy`}
      subtitle={`Here's what's happening with ${BRAND.name} today`}
      right={
        <button
          data-hint-id="hint-create-task"
          onClick={() => navigate("/create")}
          style={{
            padding: "9px 16px",
            borderRadius: 9,
            background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
            border: "none",
            color: "#001A14",
            fontSize: 13, fontWeight: 700,
            cursor: "pointer",
            boxShadow: `0 4px 12px rgba(0,201,167,0.25)`,
          }}
        >
          + Create Task
        </button>
      }
    >
      {/* ── Stat strip ────────────────────────────────────────────────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 14,
          marginBottom: 28,
        }}
      >
        <StatCard label="Live tasks"           value={stats.live}           sub="running across regions" accent={C.teal}    />
        <StatCard label="Outlets under audit"  value={stats.outlets.toLocaleString()} sub="total coverage"  accent="#0A84FF"   />
        <StatCard label="Avg compliance"       value={stats.avgCompl != null ? `${stats.avgCompl}%` : "—"} sub="last 7 days" accent="#22C55E"   />
        <StatCard label="Photos scanned today" value={stats.photosToday.toLocaleString()} sub="across all tasks" accent={C.warning} />
      </div>

      {/* ── Quick start templates ─────────────────────────────────────── */}
      <SectionHeader title="Quick start" subtitle="One-click templates to spin up a task" />
      <div
        data-hint-id="hint-quick-start"
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 32,
          overflowX: "auto",
          paddingBottom: 4,
        }}
      >
        {TEMPLATES.map((t) => (
          <TemplateCard key={t.id} template={t} onClick={() => navigate(`/create?template=${t.id}`)} />
        ))}
      </div>

      {/* ── Task list header with filter pills ────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.015em" }}>
            Your tasks
          </div>
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 2 }}>
            {TASKS.length} total · {TASKS.filter((t) => t.status === "live").length} live
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[
            { k: "all",       l: "All" },
            { k: "live",      l: "Live" },
            { k: "scheduled", l: "Scheduled" },
            { k: "draft",     l: "Drafts" },
          ].map((p) => (
            <button
              key={p.k}
              onClick={() => setFilter(p.k)}
              style={{
                padding: "7px 13px",
                borderRadius: 8,
                background: filter === p.k ? C.teal : "transparent",
                border: `1px solid ${filter === p.k ? C.teal : C.cardBorder}`,
                color: filter === p.k ? "#001A14" : C.textSecondary,
                fontSize: 12.5, fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              {p.l}
            </button>
          ))}
        </div>
      </div>

      {/* ── Task table ────────────────────────────────────────────────── */}
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2.4fr 1fr 1fr 1.3fr 1fr 0.6fr",
            gap: 16,
            padding: "12px 20px",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            borderBottom: `1px solid ${C.cardBorder}`,
            background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)",
          }}
        >
          <div>Task</div>
          <div>Template</div>
          <div>Status</div>
          <div>Progress</div>
          <div>Compliance</div>
          <div style={{ textAlign: "right" }}>Open</div>
        </div>

        {/* Rows */}
        {filtered.length === 0 ? (
          <EmptyRow onCreate={() => navigate("/create")} />
        ) : (
          filtered.map((task) => (
            <TaskRow key={task.id} task={task} onClick={() => navigate(`/task/${task.id}`)} />
          ))
        )}
      </div>
    </AppShell>

    {/* ── Next Step floating card (fixed bottom-right, outside AppShell) ── */}
    {nextStepOpen && nextStep && (
      <div style={{
        position: "fixed",
        bottom: 24, right: 24,
        width: 320,
        background: C.card,
        border: "1.5px solid rgba(0,201,167,0.6)",
        borderRadius: 16,
        zIndex: 1000,
        animation: "tealPulse 2.4s ease-in-out infinite",
      }}>
        {/* Close button */}
        <button
          onClick={() => setNextStepOpen(false)}
          style={{
            position: "absolute", top: 12, right: 12,
            width: 24, height: 24, borderRadius: 6,
            background: "transparent", border: "none",
            color: C.textTertiary, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, zIndex: 1,
          }}
        >
          x
        </button>

        <div style={{ padding: "16px 20px 20px" }}>
          {/* NEXT STEP label */}
          <div style={{
            fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em",
            color: C.teal, marginBottom: 10,
          }}>
            NEXT STEP
          </div>

          {/* Title */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: "rgba(0,201,167,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1l2 3h3l-2.5 2.5L11.5 10 8 7.5 4.5 10l1-3.5L3 4h3z" stroke={C.teal} strokeWidth="1.3" strokeLinejoin="round" fill="none" />
              </svg>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary }}>
              Deploy your first live task
            </span>
          </div>

          {/* Options */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
            <div
              onClick={() => navigate("/tasks")}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 14px", borderRadius: 10,
                border: `1px solid ${C.cardBorder}`,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = C.teal; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.cardBorder; }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke={C.teal} strokeWidth="1.3" />
                <path d="M5.5 8l2 2 3-3" stroke={C.teal} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>Review & Publish Tasks</div>
              </div>
              <span style={{
                marginLeft: "auto",
                fontSize: 10, fontWeight: 700, color: "#001A14",
                padding: "3px 8px", borderRadius: 8,
                background: C.teal,
              }}>
                Recommended
              </span>
            </div>

            <div
              onClick={() => navigate("/create")}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 14px", borderRadius: 10,
                border: `1px solid ${C.cardBorder}`,
                cursor: "pointer",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = C.teal; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.cardBorder; }}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke={C.textSecondary} strokeWidth="1.3" />
                <path d="M8 5v6M5 8h6" stroke={C.textSecondary} strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>Create another task first</div>
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={() => navigate("/tasks")}
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 10,
              background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
              border: "none",
              color: "#001A14",
              fontSize: 13.5, fontWeight: 700,
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              transition: "transform 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
          >
            Go Live
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    )}
    </>
  );
}

// ─── Stat card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent }) {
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
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: accent, opacity: 0.85,
      }} />
      <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textTertiary, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: C.textPrimary, marginTop: 6, letterSpacing: "-0.02em" }}>
        {value}
      </div>
      <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 3 }}>{sub}</div>
    </div>
  );
}

// ─── Template quick-start card ───────────────────────────────────────────────
function TemplateCard({ template, onClick }) {
  const isAi = template.group === "ai";
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: "left",
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 14,
        padding: "14px 14px 12px",
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        transition: "all 0.18s",
        minWidth: 155,
        flex: "0 0 auto",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = template.accent;
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = `0 10px 22px rgba(0,0,0,0.22)`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = C.cardBorder;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div
        style={{
          position: "absolute", top: -30, right: -30,
          width: 80, height: 80, borderRadius: "50%",
          background: template.accent, opacity: 0.10, filter: "blur(20px)",
        }}
      />
      <div style={{ display: "flex", gap: 5, marginBottom: 8 }}>
        <span
          style={{
            display: "inline-flex",
            padding: "2px 7px", borderRadius: 999,
            background: `${template.accent}22`, color: template.accent,
            fontSize: 10, fontWeight: 700, letterSpacing: "0.04em",
            border: `1px solid ${template.accent}40`,
          }}
        >
          {isAi ? "AI" : template.avgSetup}
        </span>
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em" }}>
        {template.name}
      </div>
      <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 3, lineHeight: 1.4 }}>
        {template.tagline}
      </div>
    </button>
  );
}

// ─── Section header ──────────────────────────────────────────────────────────
function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.015em" }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 2 }}>{subtitle}</div>
    </div>
  );
}

// ─── Task table row ──────────────────────────────────────────────────────────
function TaskRow({ task, onClick }) {
  const t = templateMeta(task.template);
  const s = STATUS[task.status] || STATUS.draft;
  return (
    <div
      onClick={onClick}
      style={{
        display: "grid",
        gridTemplateColumns: "2.4fr 1fr 1fr 1.3fr 1fr 0.6fr",
        gap: 16,
        padding: "14px 20px",
        alignItems: "center",
        borderBottom: `1px solid ${C.cardBorder}`,
        cursor: "pointer",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = C.overlay3)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: C.textPrimary, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {task.name}
        </div>
        <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 2 }}>
          Created {task.createdAt} · by {task.createdBy} · {task.outlets != null ? `${task.outlets} outlets` : "No outlets yet"}
        </div>
      </div>

      <div>
        <span
          style={{
            display: "inline-flex",
            padding: "3px 9px",
            borderRadius: 6,
            background: `${t.accent}22`,
            color: t.accent,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.02em",
          }}
        >
          {t.name}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span
          style={{
            width: 7, height: 7, borderRadius: "50%",
            background: s.color,
            boxShadow: task.status === "live" ? `0 0 0 3px ${s.color}25` : "none",
          }}
        />
        <span style={{ fontSize: 12.5, fontWeight: 600, color: s.color }}>{s.label}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <div style={{ flex: 1, height: 5, borderRadius: 3, background: C.overlay7, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${task.progress}%`, background: C.teal, transition: "width 0.4s" }} />
        </div>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: C.textSecondary, minWidth: 30 }}>{task.progress}%</span>
      </div>

      <div style={{ fontSize: 13, fontWeight: 700, color: task.compliance != null ? (task.compliance >= 85 ? C.teal : C.warning) : C.textTertiary }}>
        {task.compliance != null ? `${task.compliance}%` : "—"}
      </div>

      <div style={{ textAlign: "right", color: C.textSecondary }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

function EmptyRow({ onCreate }) {
  return (
    <div style={{ padding: "36px 20px", textAlign: "center" }}>
      <div style={{ fontSize: 13.5, fontWeight: 600, color: C.textPrimary }}>No tasks here yet</div>
      <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 4 }}>Pick a filter or create a new task.</div>
      <button
        onClick={onCreate}
        style={{
          marginTop: 14,
          padding: "9px 16px",
          borderRadius: 9,
          background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
          border: "none",
          color: "#001A14",
          fontSize: 12.5, fontWeight: 700,
          cursor: "pointer",
        }}
      >
        Create a task
      </button>
    </div>
  );
}

// ─── Go Live section with stepper + Next Step card ──────────────────────────
function GoLiveSection({ navigate }) {
  const nextStep = ONBOARDING_STEPS.find(s => s.status === "pending");
  const allDone = !nextStep;

  if (allDone) return null;

  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.cardBorder}`,
      borderRadius: 14,
      padding: "20px 24px",
      marginBottom: 28,
    }}>
      {/* Section title */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.textPrimary }}>
          Go
        </span>
        <span style={{
          width: 7, height: 7, borderRadius: "50%", background: "#22C55E",
          boxShadow: "0 0 0 3px rgba(34,197,94,0.2)",
        }} />
        <span style={{ fontSize: 17, fontWeight: 700, color: "#22C55E" }}>Live</span>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.textPrimary }}>
          with SCAI Vision
        </span>
      </div>

      {/* Horizontal stepper */}
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {ONBOARDING_STEPS.map((step, i) => (
          <div key={step.id} style={{ display: "flex", alignItems: "center" }}>
            <div
              onClick={() => navigate(step.path)}
              style={{
                display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6,
                cursor: "pointer",
              }}
            >
              {/* Badge */}
              {step.status === "completed" ? (
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "4px 10px", borderRadius: 12,
                  background: "rgba(0,228,160,0.12)",
                  border: "1px solid rgba(0,228,160,0.25)",
                }}>
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="6" fill="#00E4A0" />
                    <path d="M5.5 8l2 2 3.5-3.5" stroke="#001A14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: "#00E4A0" }}>Completed</span>
                </span>
              ) : (
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "4px 10px", borderRadius: 12,
                  background: "rgba(255,181,71,0.12)",
                  border: "1px solid rgba(255,181,71,0.25)",
                }}>
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="5.5" stroke={C.warning} strokeWidth="1.3" />
                    <path d="M8 5v3.5M8 10.5v.5" stroke={C.warning} strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                  <span style={{ fontSize: 10.5, fontWeight: 700, color: C.warning }}>Pending</span>
                </span>
              )}
              {/* Label */}
              <span style={{
                fontSize: 12.5, fontWeight: 600,
                color: step.status === "completed" ? C.textSecondary : C.textPrimary,
              }}>
                {step.label}
              </span>
            </div>

            {/* Connector */}
            {i < ONBOARDING_STEPS.length - 1 && (
              <div style={{
                width: 56, height: 1.5,
                background: ONBOARDING_STEPS[i + 1].status === "completed"
                  ? "rgba(0,228,160,0.4)" : C.cardBorder,
                margin: "0 16px",
                marginBottom: 20,
              }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
