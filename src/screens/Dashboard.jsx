import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import Sidebar   from "../components/Sidebar";
import { C, KEYFRAMES } from "../tokens";
import { comingSoon } from "../utils/comingSoon";

// ─── Data ─────────────────────────────────────────────────────────────────────
const TASKS = [
  { id: 1, name: "Cooler Purity Audit — NCR",      sub: "North Region · SFA",       type: "Cooler audit",  outlets: "342", progress: 94,  status: "Live",      statusColor: C.success  },
  { id: 2, name: "Shelf Share — MT South",          sub: "South MT · 8 routes",      type: "Shelf share",   outlets: "187", progress: 88,  status: "Live",      statusColor: C.success  },
  { id: 3, name: "Diwali Promo Display",            sub: "Pan India · All zones",    type: "Promo verify",  outlets: "540", progress: 12,  status: "Live",      statusColor: C.success  },
  { id: 4, name: "Planogram — General Trade",       sub: "West GT · 6 routes",       type: "Planogram",     outlets: "890", progress: null,status: "Scheduled", statusColor: C.warning  },
  { id: 5, name: "Competitor Tracking — West",      sub: "West Region · Comp",       type: "Competitive",   outlets: "220", progress: null,status: "Draft",     statusColor: C.textTertiary },
];

const AI_RECS = [
  {
    id: 1,
    title:  "New cooler audit — South region",
    body:   "127 outlets have branded coolers but no active audit task.",
    toastMsg: "Loading AI configuration: Cooler audit — South region...",
    prefill: {
      taskName:           "Cooler Purity Audit — South Region",
      priority:           "high",
      photosPerOutlet:    1,
      captureType:        "single",
      detectionMode:      "ours",
      minPurity:          95,
      minFacing:          8,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "640x480",
      selectedCategories: ["beverages"],
      bannerText:         "✦ AI has pre-filled this configuration based on your South region outlet data. 127 outlets with branded coolers detected. All fields are editable.",
    },
    navState: { selectedIntent: "cooler" },
  },
  {
    id: 2,
    title:  "Increase shelf tracking frequency",
    body:   "Weekly tracking shows 23% better accuracy than monthly.",
    toastMsg: "Loading AI configuration: Shelf share — weekly tracking...",
    prefill: {
      taskName:           "Weekly Shelf Share — MT South",
      priority:           "normal",
      photosPerOutlet:    2,
      captureType:        "multi",
      detectionMode:      "ours-competitors",
      minPurity:          80,
      minFacing:          6,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "1280x720",
      selectedCategories: ["beverages", "snacks"],
      bannerText:         "✦ AI recommends upgrading your existing monthly shelf tracking to weekly frequency. This configuration is optimised for 187 Modern Trade outlets.",
    },
    navState: { selectedIntent: "shelf" },
  },
  {
    id: 3,
    title:  "Track Pepsi's new launches",
    body:   "2 new Pepsi SKUs detected in 34 stores — set up competitive tracking.",
    toastMsg: "Loading AI configuration: Competitive tracking — NCR...",
    prefill: {
      taskName:           "Competitive Tracking — Pepsi New SKUs — NCR",
      priority:           "high",
      photosPerOutlet:    2,
      captureType:        "multi",
      detectionMode:      "everything",
      minPurity:          80,
      minFacing:          6,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "1280x720",
      selectedCategories: ["beverages"],
      bannerText:         "✦ AI detected 2 new Pepsi SKUs (Pepsi Black 330ml, 7Up Revive 500ml) in 34 stores this week. This task will track their shelf presence across NCR.",
    },
    navState: { selectedIntent: "competitive" },
  },
];

// Pill color map
const PILL_COLORS = {
  "Cooler audit": { bg: "rgba(0,201,167,0.1)",   color: C.teal,    border: "rgba(0,201,167,0.25)"  },
  "Shelf share":  { bg: "rgba(10,132,255,0.1)",  color: C.blue,    border: "rgba(10,132,255,0.25)" },
  "Promo verify": { bg: "rgba(255,181,71,0.1)",  color: C.warning, border: "rgba(255,181,71,0.25)" },
  "Planogram":    { bg: "rgba(139,149,168,0.1)", color: C.textSecondary, border: C.subtleBorder    },
  "Competitive":  { bg: "rgba(255,92,92,0.1)",   color: C.alert,   border: "rgba(255,92,92,0.25)"  },
};

// ─── CSS ─────────────────────────────────────────────────────────────────────
const SCREEN_CSS = `
  ${KEYFRAMES}

  .metric-card {
    flex: 1; background: ${C.card}; border: 1px solid ${C.cardBorder};
    border-radius: 12px; padding: 20px 22px;
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    cursor: default;
  }
  .metric-card:hover {
    transform: translateY(-2px);
    border-color: ${C.subtleBorder};
    box-shadow: 0 8px 24px rgba(0,0,0,0.35);
  }

  .task-row {
    display: grid;
    grid-template-columns: 1fr 120px 72px 140px 100px 36px;
    align-items: center;
    gap: 12px;
    padding: 13px 16px;
    border-radius: 10px;
    cursor: pointer;
    transition: background 0.15s ease;
    position: relative;
  }
  .task-row:hover { background: var(--c-overlay-3b); }
  .task-row:hover .row-menu { opacity: 1; }
  .row-menu { opacity: 0; transition: opacity 0.15s ease; }

  .section-card {
    background: ${C.card};
    border: 1px solid ${C.cardBorder};
    border-radius: 14px;
    overflow: hidden;
  }

  .ai-card {
    background: #0D1525;
    border: 1px solid ${C.cardBorder};
    border-radius: 14px;
    overflow: hidden;
  }

  .rec-row {
    padding: 16px 18px;
    transition: background 0.15s ease;
  }
  .rec-row:hover { background: var(--c-overlay-2); }

  .btn-apply {
    background: rgba(0,201,167,0.12); color: ${C.teal};
    border: 1px solid rgba(0,201,167,0.25); border-radius: 8px;
    padding: 5px 13px; font-size: 12px; font-weight: 700;
    cursor: pointer; font-family: inherit;
    transition: all 0.18s ease; white-space: nowrap;
  }
  .btn-apply:hover { background: rgba(0,201,167,0.2); border-color: ${C.teal}; transform: translateY(-1px); }

  .btn-dismiss {
    background: none; color: ${C.textTertiary};
    border: 1px solid ${C.subtleBorder}; border-radius: 8px;
    padding: 5px 13px; font-size: 12px; font-weight: 600;
    cursor: pointer; font-family: inherit;
    transition: all 0.18s ease; white-space: nowrap;
  }
  .btn-dismiss:hover { color: ${C.textSecondary}; border-color: ${C.textSecondary}; }

  .btn-new-task {
    display: inline-flex; align-items: center; gap: 7px;
    background: transparent; color: ${C.textSecondary};
    border: 1.5px solid ${C.subtleBorder}; border-radius: 9px;
    padding: 9px 18px; font-size: 13.5px; font-weight: 600;
    cursor: pointer; font-family: inherit;
    transition: all 0.18s ease; white-space: nowrap;
  }
  .btn-new-task:hover { border-color: ${C.textSecondary}; color: ${C.textPrimary}; background: var(--c-overlay-4); }

  .btn-create-ai {
    display: inline-flex; align-items: center; gap: 8px;
    background: ${C.teal}; color: #001A14;
    border: none; border-radius: 9px;
    padding: 10px 20px; font-size: 13.5px; font-weight: 700;
    cursor: pointer; font-family: inherit; letter-spacing: -0.01em;
    transition: all 0.2s ease; white-space: nowrap;
    box-shadow: 0 4px 18px rgba(0,201,167,0.3);
  }
  .btn-create-ai:hover {
    background: #00E4B8;
    transform: translateY(-1px);
    box-shadow: 0 8px 28px rgba(0,201,167,0.45);
  }
  .btn-create-ai:active { transform: translateY(0); }

  @keyframes toastIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes toastOut {
    from { opacity: 1; transform: translateY(0); }
    to   { opacity: 0; transform: translateY(8px); }
  }
  @keyframes recFade {
    from { opacity: 1; max-height: 200px; }
    to   { opacity: 0; max-height: 0; padding: 0; }
  }
  @keyframes recRestore {
    from { opacity: 0; max-height: 0; }
    to   { opacity: 1; max-height: 200px; }
  }
  .rec-dismissing {
    overflow: hidden;
    animation: recFade 0.35s ease forwards;
    pointer-events: none;
  }
  .rec-visible {
    overflow: hidden;
    max-height: 200px;
    opacity: 1;
    transition: opacity 0.2s ease, max-height 0.35s ease;
  }
  @keyframes barGrow {
    from { width: 0%; }
    to   { width: var(--target-w); }
  }
`;

// ─── Sub-components ───────────────────────────────────────────────────────────

function MetricCard({ value, label, sub, valueColor = C.textPrimary, trend, delay = 0 }) {
  return (
    <div className="metric-card fade-up" style={{ animationDelay: `${delay}s` }}>
      <div style={{ fontSize: 32, fontWeight: 800, color: valueColor, letterSpacing: "-0.04em", lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ color: C.textSecondary, fontSize: 13, fontWeight: 500, marginTop: 8, letterSpacing: "-0.01em" }}>
        {label}
      </div>
      {trend && (
        <div style={{
          color: trend.positive ? C.success : C.textTertiary,
          fontSize: 11.5, fontWeight: 600, marginTop: 5,
          display: "flex", alignItems: "center", gap: 3,
        }}>
          {trend.positive && "↑ "}{trend.text}
        </div>
      )}
      {sub && !trend && (
        <div style={{ color: C.textTertiary, fontSize: 11.5, fontWeight: 500, marginTop: 5 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function ProgressBar({ pct, color = C.teal, animated = true }) {
  if (pct === null) return <span style={{ color: C.textTertiary, fontSize: 13 }}>—</span>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        flex: 1, height: 5, background: C.cardBorder, borderRadius: 3, overflow: "hidden",
      }}>
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            background: color,
            borderRadius: 3,
            transition: "width 0.8s cubic-bezier(.22,1,.36,1)",
          }}
        />
      </div>
      <span style={{ color: C.textSecondary, fontSize: 11.5, fontWeight: 600, minWidth: 30 }}>
        {pct}%
      </span>
    </div>
  );
}

function StatusBadge({ status, color }) {
  const isLive = status === "Live";
  const isScheduled = status === "Scheduled";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%", background: color,
        display: "inline-block", flexShrink: 0,
        animation: isLive ? "pulseDot 1.8s ease-in-out infinite" : "none",
      }} />
      <span style={{ color: color, fontSize: 12.5, fontWeight: 600 }}>
        {status}
      </span>
    </div>
  );
}

function TypePill({ type }) {
  const style = PILL_COLORS[type] || { bg: C.overlay5, color: C.textSecondary, border: C.subtleBorder };
  return (
    <span style={{
      background: style.bg, color: style.color,
      border: `1px solid ${style.border}`,
      borderRadius: 20, padding: "4px 10px",
      fontSize: 11.5, fontWeight: 600, whiteSpace: "nowrap", letterSpacing: "-0.01em",
    }}>
      {type}
    </span>
  );
}

function ThreeDotMenu({ onOpen }) {
  return (
    <button
      className="row-menu"
      onClick={(e) => { e.stopPropagation(); onOpen && onOpen(); }}
      style={{
        background: "none", border: "none", cursor: "pointer",
        color: C.textTertiary, padding: "4px 6px", borderRadius: 6,
        transition: "all 0.15s", display: "flex", alignItems: "center",
        fontFamily: "inherit",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = C.overlay7; e.currentTarget.style.color = C.textSecondary; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = C.textTertiary; }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <circle cx="8" cy="3"  r="1.3" />
        <circle cx="8" cy="8"  r="1.3" />
        <circle cx="8" cy="13" r="1.3" />
      </svg>
    </button>
  );
}

function ActivityBar({ label, value, subtext, pct, color = C.teal }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ color: C.textSecondary, fontSize: 12.5, fontWeight: 500 }}>{label}</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{ color, fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em" }}>{value}</span>
          <span style={{ color: C.textTertiary, fontSize: 11.5 }}>{subtext}</span>
        </div>
      </div>
      <div style={{ height: 6, background: C.cardBorder, borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`, background: color,
          borderRadius: 3, transition: "width 1s cubic-bezier(.22,1,.36,1)",
        }} />
      </div>
    </div>
  );
}

// ─── Toast system ────────────────────────────────────────────────────────────
function Toast({ message, action, onDone }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 2800);
    const t2 = setTimeout(() => onDone(), 3300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const hasAction = !!action;

  return (
    <div style={{
      position:     "relative",
      background:   C.card,
      border:       `1px solid ${hasAction ? C.subtleBorder : "rgba(0,228,160,0.3)"}`,
      borderRadius: 12,
      padding:      "14px 18px",
      display:      "flex",
      alignItems:   "center",
      gap:          12,
      boxShadow:    "0 12px 40px rgba(0,0,0,0.5)",
      minWidth:     280,
      maxWidth:     420,
      animation:    leaving ? "toastOut 0.4s ease forwards" : "toastIn 0.35s cubic-bezier(.22,1,.36,1) both",
    }}>
      {!hasAction && (
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: "rgba(0,228,160,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <svg width="16" height="13" viewBox="0 0 16 13" fill="none">
            <path d="M1.5 6.5L6 11L14.5 1.5" stroke={C.success} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
      <div style={{ flex: 1 }}>
        {!hasAction && (
          <div style={{ color: C.textPrimary, fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
            AI Task
          </div>
        )}
        <div style={{ color: C.textSecondary, fontSize: 12 }}>{message}</div>
      </div>
      {hasAction && (
        <button
          onClick={() => { action.onClick(); onDone(); }}
          style={{
            background: "none", border: `1px solid ${C.teal}`,
            borderRadius: 7, padding: "4px 12px",
            fontSize: 12, fontWeight: 700, color: C.teal,
            cursor: "pointer", fontFamily: "inherit", flexShrink: 0,
          }}
        >{action.label}</button>
      )}
    </div>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function Dashboard() {
  const navigate = useNavigate();

  // Toast stack — each entry: { id, msg, action?: { label, onClick } }
  const [toasts,      setToasts     ] = useState([]);
  // Fully hidden recs (never rendered)
  const [dismissed,   setDismissed  ] = useState(new Set());
  // Recs currently playing the fade-out animation
  const [dismissing,  setDismissing ] = useState(new Set());
  const toastId  = useRef(0);
  const timerMap = useRef({}); // recId → setTimeout handle for commit-dismiss

  function pushToast(msg, action) {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, msg, action }]);
  }

  // Start fade-out, then fully dismiss after 350ms; show undo toast
  function dismissRec(recId) {
    // start animation
    setDismissing((s) => new Set([...s, recId]));
    // commit after animation
    const timer = setTimeout(() => {
      setDismissed((s)  => new Set([...s, recId]));
      setDismissing((s) => { const n = new Set(s); n.delete(recId); return n; });
      delete timerMap.current[recId];
    }, 380);
    timerMap.current[recId] = timer;
    // undo toast
    pushToast("Suggestion dismissed.", {
      label: "Undo",
      onClick: () => undoDismiss(recId),
    });
  }

  function undoDismiss(recId) {
    // cancel pending commit if still running
    if (timerMap.current[recId]) {
      clearTimeout(timerMap.current[recId]);
      delete timerMap.current[recId];
    }
    setDismissing((s) => { const n = new Set(s); n.delete(recId); return n; });
    setDismissed((s)  => { const n = new Set(s); n.delete(recId); return n; });
  }

  // Show 1s loading toast, then navigate to ConfigureVisionTask with pre-fill state
  function applyRec(rec) {
    pushToast(rec.toastMsg);
    setTimeout(() => {
      navigate("/create-task/configure", {
        state: {
          ...rec.navState,
          aiSuggestionApplied: rec.title,
          prefilledConfig: rec.prefill,
        },
      });
    }, 1000);
  }

  return (
    <>
      <style>{SCREEN_CSS}</style>

      <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: C.bg, overflow: "hidden" }}>

        {/* Nav */}
        <AppNavBar activePage="dashboard" />

        {/* Body: sidebar + content */}
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

          <Sidebar activeItem="dashboard" />

          {/* ── Main content ─────────────────────────────────────────────── */}
          <main style={{ flex: 1, overflowY: "auto", padding: "28px 28px 40px", display: "flex", flexDirection: "column", gap: 22 }}>

            {/* ── Greeting row ───────────────────────────────────────────── */}
            <div className="fade-up" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <h1 style={{ color: C.textPrimary, fontWeight: 800, fontSize: 22, letterSpacing: "-0.03em" }}>
                  Good morning, Rahul 👋
                </h1>
                <p style={{ color: C.textSecondary, fontSize: 13.5, marginTop: 5, fontWeight: 400 }}>
                  SFA · HCCB Territory · Last login 2 hours ago
                </p>
              </div>

              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button className="btn-create-ai" onClick={() => navigate("/create")}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1l1.3 3.9L12.2 6 8.3 7.3 7 11.2l-1.3-3.9L1.8 6l3.9-1.3L7 1z"
                      stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" fill="currentColor" fillOpacity="0.3" />
                  </svg>
                  Create Vision Task with AI
                  <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.06em", opacity: 0.7 }}>✦ AI</span>
                </button>
              </div>
            </div>

            {/* ── Metric cards ───────────────────────────────────────────── */}
            <div className="fade-up" style={{ display: "flex", gap: 16, animationDelay: "0.08s" }}>
              <MetricCard
                value="12" label="Active tasks"
                trend={{ positive: true, text: "+3 this week" }}
                delay={0.1}
              />
              <MetricCard
                value="1,247" label="Outlets covered"
                sub="across 8 routes"
                delay={0.15}
              />
              <MetricCard
                value="92.4%" label="Completion rate"
                valueColor={C.teal}
                trend={{ positive: true, text: "4.2% vs last week" }}
                delay={0.2}
              />
              <MetricCard
                value="87.3%" label="Detection accuracy"
                sub="34K images processed"
                delay={0.25}
              />
            </div>

            {/* ── Two column body ──────────────────────────────────────────── */}
            <div style={{ display: "flex", gap: 20, flex: 1 }}>

              {/* ── LEFT: Recent tasks ─────────────────────────────────────── */}
              <div className="fade-up section-card" style={{ flex: "0 0 58%", animationDelay: "0.2s" }}>

                {/* Header */}
                <div style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "18px 20px 14px",
                  borderBottom: `1px solid ${C.cardBorder}`,
                }}>
                  <span style={{ color: C.textPrimary, fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>
                    Recent tasks
                  </span>
                  <button
                    onClick={() => navigate("/my-tasks")}
                    style={{
                      background: "none", border: "none", color: C.teal, fontSize: 13,
                      fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                      transition: "opacity 0.15s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                  >
                    View all →
                  </button>
                </div>

                {/* Column headers */}
                <div style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 120px 72px 140px 100px 36px",
                  gap: 12, padding: "10px 16px",
                  borderBottom: `1px solid ${C.cardBorder}`,
                }}>
                  {["TASK", "TYPE", "OUTLETS", "PROGRESS", "STATUS", ""].map((h, i) => (
                    <span key={i} style={{ color: C.textTertiary, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      {h}
                    </span>
                  ))}
                </div>

                {/* Task rows */}
                <div>
                  {TASKS.map((task, i) => (
                    <div key={task.id}>
                      <div
                        className="task-row"
                        onClick={() => task.id === 1 ? navigate(`/task/${task.id}`) : comingSoon("Task detail")}
                        style={{ animationDelay: `${0.25 + i * 0.05}s` }}
                      >
                        {/* Name + sub */}
                        <div>
                          <div style={{ color: C.textPrimary, fontWeight: 600, fontSize: 13.5, letterSpacing: "-0.01em", marginBottom: 3, lineHeight: 1.2 }}>
                            {task.name}
                          </div>
                          <div style={{ color: C.textTertiary, fontSize: 11.5, fontWeight: 500 }}>
                            {task.sub}
                          </div>
                        </div>

                        {/* Type pill */}
                        <TypePill type={task.type} />

                        {/* Outlets */}
                        <span style={{ color: C.textSecondary, fontSize: 13, fontWeight: 600 }}>
                          {task.outlets}
                        </span>

                        {/* Progress bar */}
                        <ProgressBar
                          pct={task.progress}
                          color={task.progress !== null && task.progress < 30 ? C.warning : C.teal}
                        />

                        {/* Status */}
                        <StatusBadge status={task.status} color={task.statusColor} />

                        {/* Three-dot */}
                        <ThreeDotMenu />
                      </div>

                      {i < TASKS.length - 1 && (
                        <div style={{ height: 1, background: C.cardBorder, margin: "0 16px", opacity: 0.5 }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ── RIGHT: Activity + AI Recommendations ───────────────────── */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>

                {/* Today's Activity */}
                <div className="fade-up section-card" style={{ animationDelay: "0.25s" }}>

                  {/* Header */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "16px 18px 14px",
                    borderBottom: `1px solid ${C.cardBorder}`,
                  }}>
                    <span style={{ color: C.textPrimary, fontWeight: 700, fontSize: 14, letterSpacing: "-0.02em" }}>
                      Today's Activity
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6,
                      background: "rgba(0,228,160,0.1)", border: "1px solid rgba(0,228,160,0.2)",
                      borderRadius: 20, padding: "2px 8px",
                    }}>
                      <span style={{
                        width: 6, height: 6, borderRadius: "50%", background: C.success,
                        display: "inline-block", animation: "pulseDot 1.8s ease-in-out infinite",
                      }} />
                      <span style={{ color: C.success, fontSize: 10.5, fontWeight: 700, letterSpacing: "0.04em" }}>
                        LIVE
                      </span>
                    </div>
                  </div>

                  <div style={{ padding: "18px 18px 8px" }}>
                    <ActivityBar
                      label="Images submitted"
                      value="2,341"
                      subtext="of 3,160 daily target"
                      pct={74}
                      color={C.teal}
                    />
                    <ActivityBar
                      label="Tasks completed"
                      value="8/12"
                      subtext="4 remaining today"
                      pct={67}
                      color={C.blue}
                    />
                    <ActivityBar
                      label="Alerts flagged"
                      value="14"
                      subtext="3 require immediate action"
                      pct={44}
                      color={C.warning}
                    />
                  </div>
                </div>

                {/* AI Recommendations */}
                <div className="fade-up ai-card" style={{ animationDelay: "0.32s", flex: 1 }}>

                  {/* Header */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: 8,
                    padding: "16px 18px 14px",
                    borderBottom: `1px solid ${C.cardBorder}`,
                  }}>
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                      <path d="M7.5 1l1.2 3.6L12.3 6l-3.6 1.2L7.5 11l-1.2-3.8L2.7 6l3.6-1.4L7.5 1z"
                        fill={C.teal} fillOpacity="0.8" stroke={C.teal} strokeWidth="0.8" strokeLinejoin="round" />
                    </svg>
                    <span style={{ color: C.teal, fontWeight: 700, fontSize: 14, letterSpacing: "-0.01em" }}>
                      AI recommendations
                    </span>
                  </div>

                  {/* Recommendation rows */}
                  {(() => {
                    const visibleRecs = AI_RECS.filter(r => !dismissed.has(r.id));
                    if (visibleRecs.length === 0) {
                      // Empty state
                      return (
                        <div style={{
                          padding: "36px 18px", textAlign: "center",
                          display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
                        }}>
                          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                            <path d="M14 2l2.2 6.6L23 10l-6.8 2.2L14 19l-2.2-6.8L5 10l6.8-2.4L14 2z"
                              stroke={C.textTertiary} strokeWidth="1.4" strokeLinejoin="round"
                              fill={C.textTertiary} fillOpacity="0.2"/>
                          </svg>
                          <span style={{ fontSize: 13, color: C.textTertiary, lineHeight: 1.6, maxWidth: 220 }}>
                            No new recommendations right now. Check back in a few hours or visit Explore for more.
                          </span>
                          <button
                            onClick={() => navigate("/explore")}
                            style={{
                              background: "none", border: "none", color: C.teal,
                              fontSize: 13, fontWeight: 600, cursor: "pointer",
                              fontFamily: "inherit",
                            }}
                          >Go to Explore →</button>
                        </div>
                      );
                    }

                    return visibleRecs.map((rec, i) => {
                      const isDismissing = dismissing.has(rec.id);
                      return (
                        <div key={rec.id} className={isDismissing ? "rec-dismissing" : "rec-visible"}>
                          <div className="rec-row">
                            <div style={{ color: C.textPrimary, fontWeight: 600, fontSize: 13.5, marginBottom: 4, letterSpacing: "-0.01em" }}>
                              {rec.title}
                            </div>
                            <div style={{ color: C.textSecondary, fontSize: 12.5, lineHeight: 1.5, marginBottom: 12 }}>
                              {rec.body}
                            </div>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button
                                className="btn-apply"
                                onClick={() => applyRec(rec)}
                              >
                                Apply →
                              </button>
                              <button
                                className="btn-dismiss"
                                onClick={() => dismissRec(rec.id)}
                              >
                                Dismiss
                              </button>
                            </div>
                          </div>
                          {i < visibleRecs.length - 1 && (
                            <div style={{ height: 1, background: C.cardBorder, opacity: 0.5 }} />
                          )}
                        </div>
                      );
                    });
                  })()}

                  {/* Footer link */}
                  <div style={{ padding: "14px 18px", textAlign: "center", borderTop: `1px solid ${C.cardBorder}` }}>
                    <button
                      onClick={() => navigate("/explore")}
                      style={{
                        background: "none", border: "none", color: C.teal,
                        fontSize: 13, fontWeight: 600, cursor: "pointer",
                        fontFamily: "inherit", transition: "opacity 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
                      onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                    >
                      Explore all suggestions →
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </main>
        </div>
      </div>

      {/* ── Toast layer — stacked bottom-right ────────────────────────────── */}
      <div style={{ position: "fixed", bottom: 32, right: 32, zIndex: 1000, display: "flex", flexDirection: "column-reverse", gap: 10 }}>
        {toasts.map((t) => (
          <Toast
            key={t.id}
            message={t.msg}
            action={t.action}
            onDone={() => setToasts((ts) => ts.filter((x) => x.id !== t.id))}
          />
        ))}
      </div>
    </>
  );
}
