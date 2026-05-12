import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { C, KEYFRAMES } from "../tokens";

// ─── Task type config ─────────────────────────────────────────────────────────
const TYPE_CFG = {
  cooler:      { label: "Cooler audit",   color: C.teal,    bg: "rgba(0,201,167,0.14)"     },
  shelf:       { label: "Shelf share",    color: "#0A84FF", bg: "rgba(10,132,255,0.14)"    },
  promo:       { label: "Promo verify",   color: "#34D399", bg: "rgba(52,211,153,0.14)"    },
  competitive: { label: "Competitive",    color: "#FF5C5C", bg: "rgba(255,92,92,0.14)"     },
  planogram:   { label: "Planogram",      color: C.warning, bg: "rgba(255,181,71,0.14)"    },
  custom:      { label: "Custom",         color: C.textSecondary, bg: "rgba(139,149,168,0.14)" },
};

const STATUS_CFG = {
  live:      { label: "Live",       dot: "#22C55E", text: "#22C55E"       },
  completed: { label: "Completed",  dot: C.teal,    text: C.teal          },
  scheduled: { label: "Scheduled",  dot: C.warning, text: C.warning       },
  paused:    { label: "Paused",     dot: "#FBBF24", text: "#FBBF24"       },
  draft:     { label: "Draft",      dot: C.textTertiary, text: C.textTertiary },
  archived:  { label: "Archived",   dot: "#4A5568", text: "#4A5568"       },
};

const PRIORITY_CFG = {
  critical: { label: "Critical", color: "#FF5C5C", bg: "rgba(255,92,92,0.15)"    },
  high:     { label: "High",     color: C.warning, bg: "rgba(255,181,71,0.15)"   },
  normal:   { label: "Normal",   color: C.textTertiary, bg: "rgba(139,149,168,0.12)" },
};

// ─── Seed data ────────────────────────────────────────────────────────────────
// Timeline range: Feb 15 – May 15 (89 days). Today = Mar 25 (day 38)
const R0 = new Date(2026, 1, 15); // Feb 15
const R1 = new Date(2026, 4, 15); // May 15
const TODAY = new Date(2026, 2, 25); // Mar 25

function d(y, m, day) { return new Date(y, m - 1, day); }

const TASKS_INIT = [
  { id:1,  name:"Cooler Purity Audit — NCR",        sub:"North Region · SFA",         type:"cooler",      region:"NCR",       outlets:342,  completion:94,  accuracy:96.2, violations:23, priority:"high",     status:"live",      created:"Mar 10", createdBy:"me",    start:d(2026,3,1),  end:d(2026,4,15) },
  { id:2,  name:"Shelf Share — MT South",            sub:"South MT · 8 routes",         type:"shelf",       region:"South",     outlets:187,  completion:88,  accuracy:89.1, violations:8,  priority:"normal",   status:"live",      created:"Feb 28", createdBy:"Priya", start:d(2026,2,20), end:d(2026,3,28) },
  { id:3,  name:"Diwali Promo Display",              sub:"Pan India · All zones",       type:"promo",       region:"Pan India", outlets:540,  completion:12,  accuracy:91.4, violations:2,  priority:"high",     status:"live",      created:"Mar 18", createdBy:"me",    start:d(2026,3,18), end:d(2026,4,5)  },
  { id:4,  name:"Cooler Audit — South",              sub:"Chennai + BLR",               type:"cooler",      region:"South",     outlets:127,  completion:67,  accuracy:93.8, violations:11, priority:"normal",   status:"live",      created:"Mar 5",  createdBy:"Amit",  start:d(2026,3,5),  end:d(2026,4,20) },
  { id:5,  name:"Shelf Share — GT West",             sub:"West GT · 6 routes",          type:"shelf",       region:"West",      outlets:312,  completion:45,  accuracy:84.6, violations:5,  priority:"normal",   status:"live",      created:"Mar 12", createdBy:"me",    start:d(2026,3,12), end:d(2026,4,10) },
  { id:6,  name:"Competitive Tracking — NCR",        sub:"West Region",                 type:"competitive", region:"NCR",       outlets:220,  completion:78,  accuracy:82.3, violations:0,  priority:"normal",   status:"live",      created:"Mar 15", createdBy:"Priya", start:d(2026,3,15), end:d(2026,4,15) },
  { id:7,  name:"Summer Cooler Surge",               sub:"All regions · Seasonal",      type:"cooler",      region:"Pan India", outlets:450,  completion:31,  accuracy:95.1, violations:7,  priority:"critical", status:"live",      created:"Mar 20", createdBy:"me",    start:d(2026,3,20), end:d(2026,5,10) },
  { id:8,  name:"Store Condition — MT North",        sub:"Quick audit",                 type:"custom",      region:"NCR",       outlets:89,   completion:100, accuracy:88.9, violations:0,  priority:"normal",   status:"completed", created:"Feb 1",  createdBy:"Amit",  start:d(2026,2,1),  end:d(2026,2,28) },
  { id:9,  name:"Planogram — General Trade",         sub:"West GT",                     type:"planogram",   region:"West",      outlets:890,  completion:null,accuracy:null, violations:null,priority:"high",    status:"scheduled", created:"Mar 22", createdBy:"me",    start:d(2026,4,1),  end:d(2026,4,30) },
  { id:10, name:"Q2 Shelf Share — National",         sub:"All regions",                 type:"shelf",       region:"Pan India", outlets:1200, completion:null,accuracy:null, violations:null,priority:"normal",  status:"scheduled", created:"Mar 23", createdBy:"Priya", start:d(2026,4,5),  end:d(2026,5,15) },
  { id:11, name:"Competitor Tracking — South",       sub:"Draft",                       type:"competitive", region:"South",     outlets:165,  completion:null,accuracy:null, violations:null,priority:"normal",  status:"draft",     created:"Mar 24", createdBy:"me",    start:d(2026,4,10), end:d(2026,5,5)  },
  { id:12, name:"Promo Display — Summer Campaign",   sub:"Draft",                       type:"promo",       region:"Pan India", outlets:null, completion:null,accuracy:null, violations:null,priority:"normal",  status:"draft",     created:"Mar 25", createdBy:"me",    start:d(2026,5,1),  end:d(2026,5,31) },
];

// ─── Tiny helpers ─────────────────────────────────────────────────────────────
function progressColor(v) {
  if (v === null) return C.textTertiary;
  if (v >= 100)  return C.success;
  if (v > 50)    return C.teal;
  if (v >= 20)   return C.warning;
  return C.alert;
}
function accuracyColor(v) {
  if (v === null) return C.textTertiary;
  if (v > 90) return C.teal;
  if (v >= 80) return C.textPrimary;
  return C.warning;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TypePill({ type }) {
  const cfg = TYPE_CFG[type] || TYPE_CFG.custom;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "3px 8px", borderRadius: 6,
      background: cfg.bg, color: cfg.color,
      fontSize: 11, fontWeight: 700, letterSpacing: "0.02em", whiteSpace: "nowrap",
    }}>{cfg.label}</span>
  );
}

function StatusPill({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.draft;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: cfg.dot, flexShrink: 0,
        boxShadow: status === "live" ? `0 0 0 2px ${cfg.dot}30` : "none" }} />
      <span style={{ fontSize: 12.5, fontWeight: 600, color: cfg.text }}>{cfg.label}</span>
    </span>
  );
}

function PriorityPill({ priority }) {
  const cfg = PRIORITY_CFG[priority] || PRIORITY_CFG.normal;
  return (
    <span style={{
      display: "inline-flex", padding: "2px 8px", borderRadius: 6,
      background: cfg.bg, color: cfg.color, fontSize: 11, fontWeight: 700,
    }}>{cfg.label}</span>
  );
}

function MiniBar({ value }) {
  if (value === null) return <span style={{ color: C.textTertiary, fontSize: 13 }}>—</span>;
  const color = progressColor(value);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
      <div style={{ width: 60, height: 5, borderRadius: 3, background: C.overlay8, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${value}%`, background: color, borderRadius: 3, transition: "width 0.3s" }} />
      </div>
      <span style={{ fontSize: 12.5, fontWeight: 600, color, minWidth: 32 }}>{value}%</span>
    </div>
  );
}

function Toast({ msg, type = "success", onClear }) {
  const color = type === "error" ? C.alert : type === "warn" ? C.warning : type === "info" ? "#0A84FF" : C.success;
  if (!msg) return null;
  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
      background: C.card, border: `1px solid ${color}40`,
      borderRadius: 10, padding: "10px 20px",
      display: "flex", alignItems: "center", gap: 9,
      boxShadow: "0 8px 28px rgba(0,0,0,0.45)",
      animation: "fadeInUp 0.22s ease both", zIndex: 600, whiteSpace: "nowrap",
    }}>
      <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: C.textPrimary }}>{msg}</span>
    </div>
  );
}

function StatCard({ value, valueColor, label, sub, subColor }) {
  return (
    <div style={{
      flex: 1, background: C.card, border: `1px solid ${C.cardBorder}`,
      borderRadius: 12, padding: "14px 16px",
    }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: valueColor || C.textPrimary,
        letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 12.5, color: C.textSecondary, fontWeight: 500, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 11, color: subColor || C.textTertiary }}>{sub}</div>
    </div>
  );
}

// ─── OVERFLOW MENU ─────────────────────────────────────────────────────────────
function OverflowMenu({ task, onClose, onPause, onResume, onDelete, onNavigate, menuRef }) {
  const s = task.status;
  return (
    <div ref={menuRef} style={{
      position: "absolute", right: 0, top: "100%", zIndex: 200,
      background: C.card, border: `1px solid ${C.cardBorder}`,
      borderRadius: 8, padding: "4px 0", minWidth: 180,
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      animation: "scaleIn 0.12s ease both",
    }}>
      {[
        { icon: "👁", label: "View details", action: () => { onNavigate(task); onClose(); } },
        { icon: "✏️", label: "Edit task",     action: onClose },
        { icon: "⧉",  label: "Duplicate task", action: onClose },
        { sep: true },
        s === "live"      ? { icon: "⏸", label: "Pause task",       action: () => { onPause(task.id); onClose(); }, color: C.warning } : null,
        s === "paused"    ? { icon: "▶", label: "Resume task",       action: () => { onResume(task.id); onClose(); }, color: C.teal } : null,
        s === "scheduled" ? { icon: "🚀", label: "Publish now",      action: onClose, color: C.teal } : null,
        s === "draft"     ? { icon: "✏️", label: "Continue editing", action: onClose, color: C.teal } : null,
        s === "draft"     ? { icon: "🗑", label: "Delete draft",     action: () => { onDelete(task.id); onClose(); }, color: C.alert } : null,
        { sep: true },
        s === "completed" ? { icon: "📦", label: "Archive task",     action: onClose, color: C.textTertiary } : null,
        { icon: "🗑", label: "Delete task", action: () => { onDelete(task.id); onClose(); }, color: C.alert },
      ].filter(Boolean).map((item, i) => {
        if (item.sep) return <div key={i} style={{ height: 1, background: C.cardBorder, margin: "4px 0" }} />;
        return (
          <div key={i} onClick={item.action}
            style={{
              padding: "8px 14px", cursor: "pointer",
              fontSize: 13, color: item.color || C.textPrimary,
              display: "flex", alignItems: "center", gap: 8,
              transition: "background 0.12s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = C.overlay4}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <span style={{ fontSize: 12, width: 16, textAlign: "center" }}>{item.icon}</span>
            {item.label}
          </div>
        );
      })}
    </div>
  );
}

// ─── INLINE DELETE CONFIRM ─────────────────────────────────────────────────────
function DeleteConfirmRow({ task, onCancel, onConfirm, colCount }) {
  return (
    <tr>
      <td colSpan={colCount} style={{ padding: 0 }}>
        <div style={{
          margin: "0 0 4px", padding: "12px 16px",
          background: "rgba(255,92,92,0.06)",
          borderLeft: `3px solid ${C.alert}`,
          borderBottom: `1px solid ${C.cardBorder}`,
          animation: "slideDown 0.2s ease both",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.alert, marginBottom: 4 }}>
              ⚠ Delete "{task.name}"?
            </div>
            <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.5 }}>
              This will remove the task from all {task.outlets ? task.outlets.toLocaleString() : "assigned"} outlets.
              Historical detection results will be preserved in analytics.
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button onClick={onCancel} style={{
              padding: "6px 14px", background: "transparent",
              border: `1px solid ${C.cardBorder}`, borderRadius: 6,
              color: C.textSecondary, fontSize: 12, cursor: "pointer",
            }}>Cancel</button>
            <button onClick={onConfirm} style={{
              padding: "6px 14px", background: C.alert,
              border: "none", borderRadius: 6,
              color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
            }}>Delete permanently</button>
          </div>
        </div>
      </td>
    </tr>
  );
}

// ─── TABLE VIEW ────────────────────────────────────────────────────────────────
function TableView({ tasks, selectedIds, onToggleSelect, onToggleSelectAll,
  onPause, onResume, onDelete, onNavigate, sortCol, sortDir, onSort }) {

  const [openMenuId, setOpenMenuId] = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [hoverRow,   setHoverRow]   = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    function handler(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpenMenuId(null);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const allChecked = tasks.length > 0 && tasks.every(t => selectedIds.has(t.id));
  const someChecked = tasks.some(t => selectedIds.has(t.id));

  function SortTH({ col, label, width }) {
    const active = sortCol === col;
    return (
      <th onClick={() => onSort(col)} style={{
        padding: "10px 12px", textAlign: "left", cursor: "pointer",
        fontSize: 10.5, fontWeight: 800, color: active ? C.teal : "#FFFFFF",
        letterSpacing: "0.07em", textTransform: "uppercase", userSelect: "none",
        borderBottom: `1px solid ${C.cardBorder}`,
        whiteSpace: "nowrap", width,
      }}>
        {label}
        <span style={{ marginLeft: 4, opacity: active ? 1 : 0.3 }}>
          {active ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
        </span>
      </th>
    );
  }

  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`,
      borderRadius: 12, overflow: "hidden",
    }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)" }}>
            <th style={{ padding: "10px 12px", width: 36, borderBottom: `1px solid ${C.cardBorder}` }}>
              <input type="checkbox" checked={allChecked} ref={el => { if (el) el.indeterminate = someChecked && !allChecked; }}
                onChange={() => onToggleSelectAll(tasks)}
                style={{ cursor: "pointer", accentColor: C.teal, width: 14, height: 14 }}
              />
            </th>
            <SortTH col="name"       label="Task name"        width={220} />
            <SortTH col="type"       label="Type"             width={110} />
            <SortTH col="region"     label="Region"           width={90}  />
            <SortTH col="outlets"    label="Outlets"          width={70}  />
            <SortTH col="completion" label="Completion"       width={140} />
            <SortTH col="accuracy"   label="Detection acc."   width={110} />
            <SortTH col="violations" label="Violations"       width={80}  />
            <SortTH col="priority"   label="Priority"         width={90}  />
            <SortTH col="status"     label="Status"           width={110} />
            <SortTH col="created"    label="Created"          width={80}  />
            <th style={{ padding: "10px 12px", fontSize: 10.5, fontWeight: 800,
              color: "#FFFFFF", letterSpacing: "0.07em", textTransform: "uppercase",
              borderBottom: `1px solid ${C.cardBorder}`, width: 70 }}>
              ACTIONS
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => {
            const isChecked  = selectedIds.has(task.id);
            const isHov      = hoverRow === task.id;
            const isComplete = task.status === "completed";
            const isCritical = task.priority === "critical";
            const isDeleting = deleteId === task.id;

            return (
              <>
                <tr
                  key={task.id}
                  onMouseEnter={() => setHoverRow(task.id)}
                  onMouseLeave={() => setHoverRow(null)}
                  style={{
                    background: isChecked
                      ? "rgba(0,201,167,0.05)"
                      : isHov
                        ? "rgba(0,201,167,0.03)"
                        : "transparent",
                    borderLeft: isCritical ? `3px solid rgba(255,92,92,0.5)` : "3px solid transparent",
                    opacity: isComplete ? 0.8 : 1,
                    transition: "background 0.12s",
                    cursor: "pointer",
                    borderBottom: isDeleting ? "none" : `1px solid ${C.cardBorder}`,
                  }}
                >
                  {/* Checkbox */}
                  <td style={{ padding: "12px 12px" }} onClick={e => e.stopPropagation()}>
                    <input type="checkbox" checked={isChecked}
                      onChange={() => onToggleSelect(task.id)}
                      style={{ cursor: "pointer", accentColor: C.teal, width: 14, height: 14 }}
                    />
                  </td>

                  {/* Name */}
                  <td style={{ padding: "12px 12px" }} onClick={() => onNavigate(task)}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, marginBottom: 2 }}>{task.name}</div>
                    <div style={{ fontSize: 11, color: C.textTertiary }}>{task.sub}</div>
                  </td>

                  {/* Type */}
                  <td style={{ padding: "12px 12px" }} onClick={() => onNavigate(task)}>
                    <TypePill type={task.type} />
                  </td>

                  {/* Region */}
                  <td style={{ padding: "12px 12px", fontSize: 13, color: C.textSecondary }} onClick={() => onNavigate(task)}>
                    {task.region}
                  </td>

                  {/* Outlets */}
                  <td style={{ padding: "12px 12px", fontSize: 13, color: C.textPrimary, fontWeight: 600 }} onClick={() => onNavigate(task)}>
                    {task.outlets ? task.outlets.toLocaleString() : "—"}
                  </td>

                  {/* Completion */}
                  <td style={{ padding: "12px 12px" }} onClick={() => onNavigate(task)}>
                    <MiniBar value={task.completion} />
                  </td>

                  {/* Accuracy */}
                  <td style={{ padding: "12px 12px", fontSize: 13, fontWeight: 600,
                    color: accuracyColor(task.accuracy) }} onClick={() => onNavigate(task)}>
                    {task.accuracy !== null ? `${task.accuracy}%` : "—"}
                  </td>

                  {/* Violations */}
                  <td style={{ padding: "12px 12px", fontSize: 13, fontWeight: 700,
                    color: task.violations === null ? C.textTertiary : task.violations === 0 ? C.success : task.violations >= 10 ? C.alert : C.warning }}
                    onClick={() => onNavigate(task)}>
                    {task.violations !== null ? task.violations : "—"}
                  </td>

                  {/* Priority */}
                  <td style={{ padding: "12px 12px" }} onClick={() => onNavigate(task)}>
                    <PriorityPill priority={task.priority} />
                  </td>

                  {/* Status */}
                  <td style={{ padding: "12px 12px" }} onClick={() => onNavigate(task)}>
                    <StatusPill status={task.status} />
                  </td>

                  {/* Created */}
                  <td style={{ padding: "12px 12px", fontSize: 12, color: C.textTertiary }} onClick={() => onNavigate(task)}>
                    {task.created}
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "12px 12px" }} onClick={e => e.stopPropagation()}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, position: "relative" }}>
                      {/* Eye */}
                      <button onClick={() => onNavigate(task)} style={{
                        width: 28, height: 28, borderRadius: 6, border: "none",
                        background: "rgba(0,201,167,0.1)", color: C.teal, cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                        </svg>
                      </button>

                      {/* Three-dot */}
                      <div style={{ position: "relative" }}>
                        <button onClick={() => setOpenMenuId(openMenuId === task.id ? null : task.id)} style={{
                          width: 28, height: 28, borderRadius: 6, border: `1px solid ${C.cardBorder}`,
                          background: "transparent", color: C.textSecondary, cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                            <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
                          </svg>
                        </button>
                        {openMenuId === task.id && (
                          <OverflowMenu
                            task={task} menuRef={menuRef}
                            onClose={() => setOpenMenuId(null)}
                            onPause={onPause} onResume={onResume}
                            onDelete={id => setDeleteId(id)}
                            onNavigate={onNavigate}
                          />
                        )}
                      </div>
                    </div>
                  </td>
                </tr>

                {/* Inline delete confirm */}
                {isDeleting && (
                  <DeleteConfirmRow
                    key={`del-${task.id}`}
                    task={task}
                    colCount={12}
                    onCancel={() => setDeleteId(null)}
                    onConfirm={() => { onDelete(task.id); setDeleteId(null); }}
                  />
                )}
              </>
            );
          })}
        </tbody>
      </table>

      {/* Pagination footer */}
      <div style={{
        padding: "12px 16px", borderTop: `1px solid ${C.cardBorder}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{ fontSize: 13, color: C.textTertiary }}>
          Showing 1–{tasks.length} of {tasks.length} tasks
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          {[1].map(p => (
            <button key={p} style={{
              width: 30, height: 30, borderRadius: 6,
              border: `1px solid ${C.teal}`,
              background: "rgba(0,201,167,0.1)",
              color: C.teal, fontSize: 12.5, fontWeight: 700, cursor: "pointer",
            }}>{p}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── CARD VIEW ─────────────────────────────────────────────────────────────────
function CardView({ tasks, onNavigate }) {
  const [hov, setHov] = useState(null);

  return (
    <div style={{
      display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16,
    }}>
      {tasks.map(task => {
        const typeCfg    = TYPE_CFG[task.type] || TYPE_CFG.custom;
        const isComplete = task.status === "completed";
        const isCritical = task.priority === "critical";
        const isHov      = hov === task.id;

        return (
          <div key={task.id}
            onMouseEnter={() => setHov(task.id)}
            onMouseLeave={() => setHov(null)}
            onClick={() => onNavigate(task)}
            style={{
              background: C.card, border: `1px solid ${isHov ? typeCfg.color + "60" : C.cardBorder}`,
              borderRadius: 14, overflow: "hidden", cursor: "pointer",
              opacity: isComplete ? 0.85 : 1,
              transform: isHov ? "translateY(-2px)" : "none",
              boxShadow: isHov ? `0 8px 24px rgba(0,0,0,0.3)` : "none",
              transition: "all 0.18s ease",
            }}
          >
            {/* Accent top bar */}
            <div style={{
              height: 4, background: typeCfg.color,
              animation: isCritical ? "criticalPulse 2s ease-in-out infinite" : "none",
            }} />

            <div style={{ padding: "14px 16px" }}>
              {/* Top row: status + priority */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <StatusPill status={task.status} />
                {(task.priority === "critical" || task.priority === "high") && (
                  <PriorityPill priority={task.priority} />
                )}
              </div>

              {/* Task name */}
              <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary,
                marginBottom: 4, lineHeight: 1.3 }}>{task.name}</div>

              {/* Region + outlets */}
              <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 10 }}>
                {task.region}{task.outlets ? ` · ${task.outlets.toLocaleString()} outlets` : ""}
              </div>

              {/* Type pill */}
              <div style={{ marginBottom: 12 }}>
                <TypePill type={task.type} />
              </div>

              {/* Metrics */}
              {(task.completion !== null || task.accuracy !== null) && (
                <div style={{
                  display: "flex", gap: 10, marginBottom: 10,
                  padding: "10px 12px", background: C.bg,
                  borderRadius: 8, border: `1px solid ${C.cardBorder}`,
                }}>
                  {task.completion !== null && (
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10.5, color: C.textTertiary, marginBottom: 4, fontWeight: 600 }}>COMPLETION</div>
                      <MiniBar value={task.completion} />
                    </div>
                  )}
                  {task.accuracy !== null && (
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10.5, color: C.textTertiary, marginBottom: 4, fontWeight: 600 }}>ACCURACY</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: accuracyColor(task.accuracy) }}>
                        {task.accuracy}%
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Violations */}
              {task.violations !== null && task.violations > 0 && (
                <div style={{ fontSize: 12, color: C.warning, fontWeight: 600, marginBottom: 8 }}>
                  ⚠ {task.violations} violations
                </div>
              )}

              {/* Footer */}
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                paddingTop: 10, borderTop: `1px solid ${C.cardBorder}`,
                marginTop: 4,
              }}>
                <span style={{ fontSize: 11, color: C.textTertiary }}>Created {task.created}</span>
                <span style={{ fontSize: 12.5, color: C.teal, fontWeight: 600 }}>
                  View details →
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── TIMELINE VIEW ─────────────────────────────────────────────────────────────
function TimelineView({ tasks }) {
  const totalMs = R1 - R0;

  function pct(date) {
    return Math.max(0, Math.min(100, ((date - R0) / totalMs) * 100));
  }

  // Today line position
  const todayPct = pct(TODAY);

  // Month labels across the top: Feb, Mar, Apr, May
  const months = [
    { label: "Feb", date: new Date(2026, 1, 1) },
    { label: "Mar", date: new Date(2026, 2, 1) },
    { label: "Apr", date: new Date(2026, 3, 1) },
    { label: "May", date: new Date(2026, 4, 1) },
  ];

  const [tooltip, setTooltip] = useState(null);

  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`,
      borderRadius: 12, overflow: "hidden",
    }}>
      {/* Header row */}
      <div style={{ display: "flex", borderBottom: `1px solid ${C.cardBorder}`, background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)" }}>
        {/* Name column header */}
        <div style={{
          width: 260, flexShrink: 0,
          padding: "10px 16px", fontSize: 10.5, fontWeight: 800,
          color: "#FFFFFF", letterSpacing: "0.07em", textTransform: "uppercase",
          borderRight: `1px solid ${C.cardBorder}`,
        }}>Task name</div>

        {/* Timeline header */}
        <div style={{ flex: 1, position: "relative", height: 38, overflow: "hidden" }}>
          {months.map(m => {
            const left = pct(m.date);
            if (left < 0 || left > 100) return null;
            return (
              <div key={m.label} style={{
                position: "absolute", left: `${left}%`,
                top: 0, bottom: 0,
                display: "flex", alignItems: "center",
                paddingLeft: 8,
              }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: C.textTertiary, letterSpacing: "0.05em" }}>
                  {m.label}
                </span>
                <div style={{
                  position: "absolute", left: 0, top: 0, bottom: 0,
                  width: 1, background: C.cardBorder,
                }} />
              </div>
            );
          })}

          {/* Today marker */}
          <div style={{
            position: "absolute", left: `${todayPct}%`,
            top: 0, bottom: 0, width: 1,
            background: C.alert, opacity: 0.7,
          }} />
          <div style={{
            position: "absolute", left: `${todayPct}%`,
            top: 4, transform: "translateX(-50%)",
            background: C.alert, color: "#fff",
            fontSize: 9, fontWeight: 800, padding: "1px 5px",
            borderRadius: 4, whiteSpace: "nowrap",
          }}>TODAY</div>
        </div>
      </div>

      {/* Task rows */}
      {tasks.map((task, i) => {
        const typeCfg = TYPE_CFG[task.type] || TYPE_CFG.custom;
        const barLeft  = pct(task.start);
        const barRight = pct(task.end);
        const barWidth = barRight - barLeft;
        const completedWidth = task.completion !== null ? barWidth * (task.completion / 100) : 0;

        const isDraft     = task.status === "draft";
        const isScheduled = task.status === "scheduled";
        const isCompleted = task.status === "completed";

        return (
          <div key={task.id} style={{
            display: "flex",
            borderBottom: i < tasks.length - 1 ? `1px solid ${C.cardBorder}` : "none",
            minHeight: 44,
          }}>
            {/* Name column */}
            <div style={{
              width: 260, flexShrink: 0,
              padding: "0 16px",
              borderRight: `1px solid ${C.cardBorder}`,
              display: "flex", flexDirection: "column", justifyContent: "center",
            }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {task.name}
              </div>
              <div style={{ fontSize: 10.5, color: C.textTertiary, marginTop: 1 }}>
                {task.region}
              </div>
            </div>

            {/* Bar area */}
            <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center" }}>
              {/* Month grid lines */}
              {months.map(m => {
                const left = pct(m.date);
                if (left <= 0 || left >= 100) return null;
                return <div key={m.label} style={{
                  position: "absolute", left: `${left}%`,
                  top: 0, bottom: 0, width: 1,
                  background: C.cardBorder, opacity: 0.5,
                }} />;
              })}

              {/* Today line */}
              <div style={{
                position: "absolute", left: `${todayPct}%`,
                top: 0, bottom: 0, width: 1,
                background: C.alert, opacity: 0.3,
              }} />

              {/* Task bar */}
              {barWidth > 0 && (
                <div
                  onMouseEnter={e => setTooltip({ task, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setTooltip(null)}
                  style={{
                    position: "absolute",
                    left: `${barLeft}%`,
                    width: `${Math.max(barWidth, 0.5)}%`,
                    height: 22, borderRadius: 4,
                    background: isDraft || isScheduled
                      ? "transparent"
                      : `${typeCfg.color}22`,
                    border: isDraft
                      ? `2px dotted ${typeCfg.color}60`
                      : isScheduled
                        ? `2px dashed ${typeCfg.color}80`
                        : `1px solid ${typeCfg.color}40`,
                    overflow: "hidden",
                    cursor: "pointer",
                    transition: "filter 0.15s",
                  }}
                  onMouseMove={e => setTooltip({ task, x: e.clientX, y: e.clientY })}
                >
                  {/* Completed fill */}
                  {!isDraft && !isScheduled && completedWidth > 0 && (
                    <div style={{
                      position: "absolute", left: 0, top: 0, bottom: 0,
                      width: `${(task.completion / 100) * 100}%`,
                      background: isCompleted ? `${C.success}40` : `${typeCfg.color}50`,
                      borderRadius: 4,
                    }} />
                  )}

                  {/* Live pulsing dot at today */}
                  {task.status === "live" && todayPct > barLeft && todayPct < barRight && (
                    <div style={{
                      position: "absolute",
                      left: `${((todayPct - barLeft) / barWidth) * 100}%`,
                      top: "50%", transform: "translate(-50%, -50%)",
                      width: 8, height: 8, borderRadius: "50%",
                      background: typeCfg.color,
                      boxShadow: `0 0 0 3px ${typeCfg.color}40`,
                      animation: "livePulse 1.8s ease-in-out infinite",
                    }} />
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Tooltip */}
      {tooltip && (
        <div style={{
          position: "fixed",
          left: tooltip.x + 12, top: tooltip.y - 80,
          background: C.navBg, border: `1px solid ${C.cardBorder}`,
          borderRadius: 8, padding: "10px 14px",
          pointerEvents: "none", zIndex: 400,
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          animation: "scaleIn 0.12s ease both",
          minWidth: 200,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, marginBottom: 4 }}>
            {tooltip.task.name}
          </div>
          <div style={{ fontSize: 11.5, color: C.textSecondary, marginBottom: 2 }}>
            {tooltip.task.start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} →{" "}
            {tooltip.task.end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </div>
          {tooltip.task.completion !== null && (
            <div style={{ fontSize: 11.5, color: C.teal }}>
              {tooltip.task.completion}% complete · {tooltip.task.outlets?.toLocaleString()} outlets
            </div>
          )}
          <StatusPill status={tooltip.task.status} />
        </div>
      )}
    </div>
  );
}

// ─── FILTER BAR ────────────────────────────────────────────────────────────────
function FilterBar({ filters, onFilter, resultCount, totalCount }) {
  const [searchVal, setSearchVal] = useState(filters.search || "");
  const searchRef = useRef(null);
  const timerRef  = useRef(null);

  function handleSearch(v) {
    setSearchVal(v);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onFilter("search", v), 220);
  }

  function FDrop({ field, label, options }) {
    const active = filters[field] && filters[field] !== "all";
    return (
      <select
        value={filters[field] || "all"}
        onChange={e => onFilter(field, e.target.value)}
        style={{
          padding: "7px 30px 7px 10px",
          background: active ? "rgba(0,201,167,0.08)" : C.inputBg,
          border: `1px solid ${active ? C.teal : C.cardBorder}`,
          borderRadius: 7, color: active ? C.teal : C.textSecondary,
          fontSize: 12.5, cursor: "pointer", outline: "none",
          appearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='9' height='5'%3E%3Cpath d='M0 0l4.5 5L9 0z' fill='%234A6584'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat", backgroundPosition: "right 10px center",
          fontFamily: "inherit",
        }}
      >
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    );
  }

  // Active pills
  const PILL_LABELS = {
    status:    { field: "status",    prefix: "Status" },
    type:      { field: "type",      prefix: "Type" },
    region:    { field: "region",    prefix: "Region" },
    priority:  { field: "priority",  prefix: "Priority" },
    createdBy: { field: "createdBy", prefix: "Created by" },
  };
  const activePills = Object.entries(PILL_LABELS)
    .filter(([key]) => filters[key] && filters[key] !== "all")
    .map(([key, cfg]) => ({ key, label: `${cfg.prefix}: ${filters[key]}` }));
  if (filters.search) activePills.push({ key: "search", label: `"${filters.search}"` });

  function resetAll() {
    ["status","type","region","priority","createdBy","search"].forEach(k => onFilter(k, k === "search" ? "" : "all"));
    setSearchVal("");
  }

  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`,
      borderRadius: 12, overflow: "hidden", marginBottom: 16,
    }}>
      {/* Row 1 */}
      <div style={{
        padding: "14px 16px", display: "flex", alignItems: "center",
        gap: 10, flexWrap: "wrap",
        borderBottom: activePills.length > 0 ? `1px solid ${C.cardBorder}` : "none",
      }}>
        {/* Search */}
        <div style={{ position: "relative", flex: "0 0 340px" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.textTertiary}
            strokeWidth="2" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}>
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            ref={searchRef} value={searchVal}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search tasks by name, region, or type…"
            style={{
              width: "100%", padding: "8px 12px 8px 32px",
              background: C.inputBg, border: `1px solid ${C.cardBorder}`,
              borderRadius: 7, color: C.textPrimary, fontSize: 13, outline: "none",
              fontFamily: "inherit",
            }}
          />
        </div>

        {/* Dropdowns */}
        <FDrop field="status" label="Status" options={[
          { value: "all", label: "Status: All" },
          { value: "live", label: "Live" }, { value: "scheduled", label: "Scheduled" },
          { value: "paused", label: "Paused" }, { value: "draft", label: "Draft" },
          { value: "completed", label: "Completed" }, { value: "archived", label: "Archived" },
        ]} />
        <FDrop field="type" label="Task type" options={[
          { value: "all", label: "Task type: All" },
          { value: "cooler", label: "Cooler audit" }, { value: "shelf", label: "Shelf share" },
          { value: "planogram", label: "Planogram" }, { value: "promo", label: "Promo verify" },
          { value: "competitive", label: "Competitive" }, { value: "custom", label: "Custom" },
        ]} />
        <FDrop field="region" label="Region" options={[
          { value: "all", label: "Region: All" },
          { value: "NCR", label: "NCR" }, { value: "South", label: "South" },
          { value: "West", label: "West" }, { value: "East", label: "East" },
          { value: "Pan India", label: "Pan India" },
        ]} />
        <FDrop field="priority" label="Priority" options={[
          { value: "all", label: "Priority: All" },
          { value: "critical", label: "Critical" }, { value: "high", label: "High" },
          { value: "normal", label: "Normal" },
        ]} />
        <FDrop field="createdBy" label="Created by" options={[
          { value: "all", label: "Created by: All" },
          { value: "me", label: "Me" }, { value: "Priya", label: "Priya Verma" },
          { value: "Amit", label: "Amit Sharma" },
        ]} />
      </div>

      {/* Row 2 — pills + count */}
      {(activePills.length > 0 || true) && (
        <div style={{
          padding: "10px 16px", display: "flex", alignItems: "center",
          justifyContent: "space-between", flexWrap: "wrap", gap: 8,
        }}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            {activePills.map(pill => (
              <span key={pill.key} style={{
                display: "inline-flex", alignItems: "center", gap: 5,
                padding: "3px 8px 3px 10px",
                background: "rgba(0,201,167,0.1)", border: `1px solid rgba(0,201,167,0.25)`,
                borderRadius: 20, color: C.teal, fontSize: 11.5, fontWeight: 600,
              }}>
                {pill.label}
                <span onClick={() => {
                  if (pill.key === "search") { onFilter("search", ""); setSearchVal(""); }
                  else onFilter(pill.key, "all");
                }} style={{ cursor: "pointer", fontSize: 12, opacity: 0.7 }}>✕</span>
              </span>
            ))}
            {activePills.length > 0 && (
              <button onClick={resetAll} style={{
                background: "none", border: "none", color: C.textTertiary,
                fontSize: 12, cursor: "pointer", padding: "2px 4px",
              }}>Reset all</button>
            )}
          </div>
          <span style={{ fontSize: 12.5, color: C.textTertiary, whiteSpace: "nowrap" }}>
            Showing {resultCount} of {totalCount} tasks
          </span>
        </div>
      )}
    </div>
  );
}

// ─── BULK ACTION BAR ──────────────────────────────────────────────────────────
function BulkBar({ count, onPauseAll, onResumeAll, onDeleteAll, onDeselect }) {
  if (count === 0) return null;
  return (
    <div style={{
      background: "rgba(0,201,167,0.07)",
      border: `1px solid rgba(0,201,167,0.2)`,
      borderRadius: 10, padding: "10px 16px",
      display: "flex", alignItems: "center", gap: 12,
      marginBottom: 12, animation: "slideDown 0.2s ease both",
      flexWrap: "wrap",
    }}>
      <span style={{ fontSize: 13.5, fontWeight: 700, color: C.textPrimary }}>
        {count} task{count !== 1 ? "s" : ""} selected
      </span>
      <div style={{ display: "flex", gap: 8, flex: 1, flexWrap: "wrap" }}>
        {[
          { label: "Pause selected",  onClick: onPauseAll,  color: C.warning },
          { label: "Resume selected", onClick: onResumeAll, color: C.teal    },
          { label: "Delete selected", onClick: onDeleteAll, color: C.alert   },
          { label: "Export selected", onClick: () => {},    color: C.textSecondary },
        ].map(btn => (
          <button key={btn.label} onClick={btn.onClick} style={{
            padding: "5px 12px", background: "transparent",
            border: `1px solid ${btn.color}50`, borderRadius: 6,
            color: btn.color, fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>{btn.label}</button>
        ))}
      </div>
      <button onClick={onDeselect} style={{
        background: "none", border: "none", color: C.textTertiary,
        fontSize: 12, cursor: "pointer",
      }}>Deselect all</button>
    </div>
  );
}

// ─── MAIN SCREEN ──────────────────────────────────────────────────────────────
export default function MyTasks() {
  const navigate = useNavigate();

  const [tasks,      setTasks]      = useState(TASKS_INIT);
  const [view,       setView]       = useState("table");
  const [selected,   setSelected]   = useState(new Set());
  const [filters,    setFilters]    = useState({ status:"all", type:"all", region:"all", priority:"all", createdBy:"all", search:"" });
  const [sortCol,    setSortCol]    = useState("created");
  const [sortDir,    setSortDir]    = useState("desc");
  const [toast,      setToast]      = useState(null);
  const [toastType,  setToastType]  = useState("success");

  function showToast(msg, type = "success") {
    setToast(msg); setToastType(type);
    setTimeout(() => setToast(null), 3200);
  }

  // ── Filter + sort ────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...tasks];
    const { status, type, region, priority, createdBy, search } = filters;
    if (status    !== "all") result = result.filter(t => t.status   === status);
    if (type      !== "all") result = result.filter(t => t.type     === type);
    if (region    !== "all") result = result.filter(t => t.region   === region);
    if (priority  !== "all") result = result.filter(t => t.priority === priority);
    if (createdBy !== "all") {
      if (createdBy === "me") result = result.filter(t => t.createdBy === "me");
      else result = result.filter(t => t.createdBy.toLowerCase().includes(createdBy.toLowerCase()));
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q) ||
        TYPE_CFG[t.type]?.label.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      let va = a[sortCol], vb = b[sortCol];
      if (sortCol === "created") { va = a.id; vb = b.id; } // proxy: id order
      if (va === null || va === undefined) va = -Infinity;
      if (vb === null || vb === undefined) vb = -Infinity;
      if (typeof va === "string") va = va.toLowerCase();
      if (typeof vb === "string") vb = vb.toLowerCase();
      return sortDir === "asc" ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });

    return result;
  }, [tasks, filters, sortCol, sortDir]);

  function onFilter(field, value) {
    setFilters(prev => ({ ...prev, [field]: value }));
  }

  function onSort(col) {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  }

  // ── Task actions ─────────────────────────────────────────────────────────
  function pauseTask(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: "paused" } : t));
    showToast("Task paused. Reps will no longer see this task at outlets.", "warn");
  }
  function resumeTask(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: "live" } : t));
    showToast("Task resumed successfully.", "success");
  }
  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id));
    setSelected(prev => { const n = new Set(prev); n.delete(id); return n; });
    showToast("Task deleted.", "error");
  }
  function navigateToTask(task) {
    navigate(`/task/${task.id}`);
  }

  // ── Selection ────────────────────────────────────────────────────────────
  function toggleSelect(id) {
    setSelected(prev => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }
  function toggleSelectAll(taskList) {
    const allSelected = taskList.every(t => selected.has(t.id));
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(taskList.map(t => t.id)));
  }

  // ── Bulk actions ─────────────────────────────────────────────────────────
  function pauseSelected() {
    setTasks(prev => prev.map(t => selected.has(t.id) && t.status === "live" ? { ...t, status: "paused" } : t));
    showToast(`${selected.size} tasks paused.`, "warn");
    setSelected(new Set());
  }
  function resumeSelected() {
    setTasks(prev => prev.map(t => selected.has(t.id) && t.status === "paused" ? { ...t, status: "live" } : t));
    showToast(`${selected.size} tasks resumed.`, "success");
    setSelected(new Set());
  }
  function deleteSelected() {
    setTasks(prev => prev.filter(t => !selected.has(t.id)));
    showToast(`${selected.size} tasks deleted.`, "error");
    setSelected(new Set());
  }

  // ── Stats (computed from ALL tasks) ──────────────────────────────────────
  const liveCount      = tasks.filter(t => t.status === "live").length;
  const scheduledCount = tasks.filter(t => t.status === "scheduled").length;
  const draftCount     = tasks.filter(t => t.status === "draft").length;
  const totalOutlets   = tasks.reduce((s, t) => s + (t.outlets || 0), 0);
  const withAccuracy   = tasks.filter(t => t.accuracy !== null);
  const avgAccuracy    = withAccuracy.length ? (withAccuracy.reduce((s, t) => s + t.accuracy, 0) / withAccuracy.length).toFixed(1) : "—";
  const withCompletion = tasks.filter(t => t.completion !== null);
  const avgCompletion  = withCompletion.length ? (withCompletion.reduce((s, t) => s + t.completion, 0) / withCompletion.length).toFixed(1) : "—";
  const totalViolations = tasks.reduce((s, t) => s + (t.violations || 0), 0);
  const criticalViol    = tasks.filter(t => t.violations && t.violations >= 10).length;

  const VIEWS = [
    { key: "table",    label: "Table",    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg> },
    { key: "card",     label: "Card",     icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg> },
    { key: "timeline", label: "Timeline", icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  ];

  return (
    <div style={{
      display: "flex", height: "100vh",
      background: C.bg,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      overflow: "hidden",
    }}>
      <style>{KEYFRAMES + `
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity:0; transform:scale(0.94); }
          to   { opacity:1; transform:scale(1); }
        }
        @keyframes livePulse {
          0%,100% { box-shadow: 0 0 0 3px rgba(0,201,167,0.4); }
          50%      { box-shadow: 0 0 0 6px rgba(0,201,167,0.1); }
        }
        @keyframes criticalPulse {
          0%,100% { opacity: 1; }
          50%      { opacity: 0.6; }
        }
        @keyframes fadeInUp {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>

      <Sidebar activeItem="my-tasks" />

      {/* ── Right panel ─────────────────────────────────────────────────── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>

        {/* Breadcrumb bar */}
        <div style={{
          flexShrink: 0, padding: "14px 28px",
          borderBottom: `1px solid ${C.cardBorder}`,
          background: C.card,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <span style={{ fontSize: 13, color: C.textTertiary, fontWeight: 500 }}>Workspace</span>
          <span style={{ fontSize: 13, color: C.textTertiary }}>/</span>
          <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 600 }}>Tasks</span>
        </div>

        {/* ── Scrollable content ───────────────────────────────────────── */}
        <div style={{ flex:1, overflowY:"auto", padding:"24px 28px" }}>

          {/* Header */}
          <div style={{
            display: "flex", alignItems: "flex-start",
            justifyContent: "space-between", marginBottom: 20,
          }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 800, color: C.textPrimary,
                letterSpacing: "-0.03em", margin: 0, marginBottom: 5 }}>Tasks</h1>
              <p style={{ fontSize: 15, color: C.textSecondary, margin: 0 }}>
                Manage all your Vision tasks across outlets and regions.
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, flexShrink: 0, marginTop: 4 }}>
              <button
                onClick={() => navigate("/create")}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  background: C.teal, color: "#001A14",
                  border: "none", borderRadius: 9,
                  padding: "10px 20px", fontSize: 13.5, fontWeight: 700,
                  cursor: "pointer", fontFamily: "inherit", letterSpacing: "-0.01em",
                  transition: "all 0.2s ease", whiteSpace: "nowrap",
                  boxShadow: "0 4px 18px rgba(0,201,167,0.3)",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#00E4B8"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 24px rgba(0,201,167,0.4)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.teal; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 18px rgba(0,201,167,0.3)"; }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1l1.3 3.9L12.2 6 8.3 7.3 7 11.2l-1.3-3.9L1.8 6l3.9-1.3L7 1z"
                    stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" fill="currentColor" fillOpacity="0.3" />
                </svg>
                Create Vision Task with AI
                <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.06em", opacity: 0.7 }}>✦ AI</span>
              </button>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <StatCard
              value={tasks.length}       valueColor={C.teal}
              label="Total tasks"
              sub={`${liveCount} live · ${scheduledCount} scheduled · ${draftCount} draft`}
            />
            <StatCard
              value={totalOutlets.toLocaleString()}
              label="Outlets covered"
              sub="across 14 routes"
            />
            <StatCard
              value={`${avgCompletion}%`}  valueColor={C.teal}
              label="Avg completion"
              sub="↑ 4.2% vs last week" subColor={C.success}
            />
            <StatCard
              value={`${avgAccuracy}%`}
              label="Avg detection accuracy"
              sub="34K images this month"
            />
            <StatCard
              value={totalViolations}  valueColor={C.warning}
              label="Open violations"
              sub={`${criticalViol} critical`} subColor={C.alert}
            />
          </div>

          {/* Filter bar */}
          <FilterBar
            filters={filters}
            onFilter={onFilter}
            resultCount={filtered.length}
            totalCount={tasks.length}
          />

          {/* View toggle + bulk bar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div style={{ flex: 1 }}>
              <BulkBar
                count={selected.size}
                onPauseAll={pauseSelected}
                onResumeAll={resumeSelected}
                onDeleteAll={deleteSelected}
                onDeselect={() => setSelected(new Set())}
              />
            </div>
            <div style={{ display: "flex", gap: 4, flexShrink: 0, marginLeft: 12 }}>
              {VIEWS.map(v => (
                <button key={v.key} onClick={() => setView(v.key)}
                  title={`${v.label} view`}
                  style={{
                    display: "flex", alignItems: "center", gap: 5,
                    padding: "6px 11px",
                    background: view === v.key ? "#00C9A7" : "transparent",
                    border: `1px solid ${view === v.key ? C.teal : C.cardBorder}`,
                    borderRadius: 7,
                    color: view === v.key ? "#001A14" : C.textTertiary,
                    cursor: "pointer", fontSize: 12, fontWeight: 600,
                    transition: "all 0.15s",
                  }}
                >
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content views */}
          {view === "table" && (
            <TableView
              tasks={filtered}
              selectedIds={selected}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
              onPause={pauseTask}
              onResume={resumeTask}
              onDelete={deleteTask}
              onNavigate={navigateToTask}
              sortCol={sortCol}
              sortDir={sortDir}
              onSort={onSort}
            />
          )}

          {view === "card" && (
            <CardView
              tasks={filtered}
              onNavigate={navigateToTask}
            />
          )}

          {view === "timeline" && (
            <TimelineView tasks={filtered} />
          )}

        </div>
      </div>

      <Toast msg={toast} type={toastType} />
    </div>
  );
}
