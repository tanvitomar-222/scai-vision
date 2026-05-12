import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Onboarding steps ────────────────────────────────────────────────────────
const OB_STEPS = [
  { num: 1, label: "Products"       },
  { num: 2, label: "Assets"         },
  { num: 3, label: "Product images" },
];

// ─── Asset type definitions ───────────────────────────────────────────────────
const ASSET_TYPES = [
  { id: "cooler",      label: "Cooler / Fridge",          icon: "❄",  color: "#0A84FF" },
  { id: "display",     label: "Display Stand",             icon: "📦",  color: C.teal   },
  { id: "branding",    label: "Branding Unit",             icon: "🏷",  color: C.warning },
  { id: "shelf",       label: "Shelf / Gondola",           icon: "🗄",  color: "#A855F7" },
  { id: "posm",        label: "POSM / Banner",             icon: "🪧",  color: "#FF6B6B" },
  { id: "floor_stand", label: "Floor Stand",               icon: "🧍",  color: "#34D399" },
  { id: "wobblers",    label: "Wobblers / Shelf Talkers",  icon: "📋", color: "#F59E0B" },
  { id: "other",       label: "Other",                     icon: "⬛",  color: C.textTertiary },
];

const TYPE_MAP = Object.fromEntries(ASSET_TYPES.map(t => [t.id, t]));

const CONDITION_OPTIONS = [
  { val: "new",  label: "New",  color: C.success  },
  { val: "good", label: "Good", color: "#34D399"  },
  { val: "fair", label: "Fair", color: C.warning  },
  { val: "poor", label: "Poor", color: C.alert    },
];
const COND_MAP = Object.fromEntries(CONDITION_OPTIONS.map(c => [c.val, c]));

// ─── Demo outlets ──────────────────────────────────────────────────────────
const DEMO_OUTLETS = [
  { id: 1,  name: "Al Madina Supermarket",    zone: "North"   },
  { id: 2,  name: "City Centre Hypermarket",  zone: "Central" },
  { id: 3,  name: "Green Valley Grocery",     zone: "South"   },
  { id: 4,  name: "Sunrise Convenience",      zone: "East"    },
  { id: 5,  name: "Metro Cash & Carry",       zone: "West"    },
  { id: 6,  name: "Family Mart – Al Barsha",  zone: "Central" },
  { id: 7,  name: "Nesto Hypermarket",        zone: "North"   },
  { id: 8,  name: "Lulu Express – JVC",       zone: "Central" },
  { id: 9,  name: "Choithrams – Jumeirah",    zone: "South"   },
  { id: 10, name: "West Zone Superstore",     zone: "West"    },
];

// ─── Serial number generator ──────────────────────────────────────────────
const genSerial = (typeId) => {
  const p = { cooler:"CLR", display:"DSP", branding:"BRD", shelf:"SHF",
               posm:"PSM", floor_stand:"FLS", wobblers:"WBL", other:"AST" }[typeId] || "AST";
  return `${p}-25-${Math.random().toString(36).substring(2,8).toUpperCase()}`;
};

// ─── Seed asset groups ────────────────────────────────────────────────────
const INITIAL_GROUPS = [
  {
    id: 1,
    typeId: "cooler",
    name: "HCCB Branded Chest Cooler",
    brand: "Haier",
    model: "HCF-200L",
    notes: "Provided by HCCB; cooler must stay branded at all times",
    seasonal: null,
    deployments: [
      { id: 101, outletId: 1, outletName: "Al Madina Supermarket",   zone: "North",   serial: "CLR-25-A3F8X2", condition: "good", notes: "Installed at entrance, left side" },
      { id: 102, outletId: 2, outletName: "City Centre Hypermarket", zone: "Central", serial: "CLR-25-B7K1P9", condition: "new",  notes: "" },
      { id: 103, outletId: 4, outletName: "Sunrise Convenience",     zone: "East",    serial: "CLR-25-C2M4N7", condition: "fair", notes: "Minor dent on lid" },
      { id: 104, outletId: 6, outletName: "Family Mart – Al Barsha", zone: "Central", serial: "CLR-25-D9Q2V6", condition: "good", notes: "" },
      { id: 105, outletId: 7, outletName: "Nesto Hypermarket",       zone: "North",   serial: "CLR-25-E5R1W3", condition: "new",  notes: "Installed Q1 2025" },
    ],
  },
  {
    id: 2,
    typeId: "display",
    name: "4-Tier Display Stand",
    brand: "SCAI",
    model: "DS-400",
    notes: "",
    seasonal: null,
    deployments: [
      { id: 201, outletId: 3, outletName: "Green Valley Grocery",  zone: "South",   serial: "DSP-25-F1T6U8", condition: "new",  notes: "" },
      { id: 202, outletId: 5, outletName: "Metro Cash & Carry",    zone: "West",    serial: "DSP-25-G4P7Y2", condition: "good", notes: "Aisle 3, near beverages" },
      { id: 203, outletId: 9, outletName: "Choithrams – Jumeirah", zone: "South",   serial: "DSP-25-H8L3Z5", condition: "new",  notes: "" },
    ],
  },
  {
    id: 3,
    typeId: "posm",
    name: "Ramadan Season Banner Set",
    brand: "In-house",
    model: "–",
    notes: "3 banners per outlet — header, floor, and checkout",
    seasonal: { label: "Seasonal — expires Apr 15", color: "#F59E0B" },
    deployments: [
      { id: 301, outletId: 8, outletName: "Lulu Express – JVC",     zone: "Central", serial: "PSM-25-J2N9K1", condition: "new", notes: "Installed near checkout" },
      { id: 302, outletId: 10, outletName: "West Zone Superstore",   zone: "West",   serial: "PSM-25-K5M3P7", condition: "new", notes: "" },
    ],
  },
];

// ─── Stats computation ────────────────────────────────────────────────────
const computeStats = (groups) => {
  const allDeps = groups.flatMap(g => g.deployments.map(d => ({ ...d, typeId: g.typeId })));
  const totalDeployments = allDeps.length;
  const outletsWithAssets = new Set(allDeps.map(d => d.outletId)).size;
  const totalOutlets = DEMO_OUTLETS.length;

  const byType = {};
  ASSET_TYPES.forEach(t => { byType[t.id] = 0; });
  allDeps.forEach(d => { byType[d.typeId] = (byType[d.typeId] || 0) + 1; });

  const byCond = { new: 0, good: 0, fair: 0, poor: 0 };
  allDeps.forEach(d => { byCond[d.condition] = (byCond[d.condition] || 0) + 1; });

  const alerts = [];
  allDeps.filter(d => d.condition === "poor").forEach(d => {
    alerts.push({ type: "poor", text: `${d.outletName}: poor condition asset` });
  });
  groups.filter(g => g.seasonal).forEach(g => {
    alerts.push({ type: "seasonal", text: `${g.name}: ${g.seasonal.label}` });
  });

  return { totalDeployments, outletsWithAssets, totalOutlets, byType, byCond, alerts, allDeps };
};

// ─── Filter pills config ──────────────────────────────────────────────────
const FILTER_PILLS = [
  { id: "all",     label: "All"     },
  { id: "cooler",  label: "Cooler"  },
  { id: "display", label: "Display" },
  { id: "posm",    label: "POSM"    },
];

// ════════════════════════════════════════════════════════════════════════════
// ─── Sub-components ───────────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════

// ─── Progress Stepper ────────────────────────────────────────────────────
function ProgressStepper({ currentStep, onSkip }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "22px 40px", borderBottom: `1px solid ${C.cardBorder}`,
      background: C.card, flexShrink: 0, position: "relative",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {OB_STEPS.map((step, i) => {
          const done   = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div key={step.num} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%",
                  background:  done ? C.teal : active ? "rgba(0,201,167,0.15)" : C.overlay5,
                  border:      done ? "none"  : active ? `2px solid ${C.teal}` : `2px solid ${C.cardBorder}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.25s",
                  boxShadow:   active ? "0 0 12px rgba(0,201,167,0.3)" : "none",
                }}>
                  {done ? (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2.5 6.5l3 3L10.5 3.5" stroke="#001A14" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, color: active ? C.teal : C.textTertiary }}>
                      {step.num}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: 11, fontWeight: active ? 700 : 500,
                  color: done ? C.textSecondary : active ? C.teal : C.textTertiary,
                  whiteSpace: "nowrap", transition: "color 0.25s",
                }}>{step.label}</span>
              </div>
              {i < OB_STEPS.length - 1 && (
                <div style={{
                  width: 60, height: 2, margin: "0 4px", marginBottom: 18,
                  background: done ? C.teal : C.cardBorder,
                  transition: "background 0.3s",
                }} />
              )}
            </div>
          );
        })}
      </div>
      <button
        onClick={onSkip}
        style={{
          position: "absolute", right: 28, top: "50%", transform: "translateY(-50%)",
          background: "transparent", border: "none", cursor: "pointer",
          color: C.textTertiary, fontSize: 12.5, fontWeight: 500,
        }}
        onMouseEnter={e => e.currentTarget.style.color = C.textSecondary}
        onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
      >
        Skip onboarding →
      </button>
    </div>
  );
}

// ─── Condition Pill ────────────────────────────────────────────────────────
function CondPill({ value }) {
  const c = COND_MAP[value] || { label: value, color: C.textTertiary };
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 20,
      fontSize: 10.5, fontWeight: 700, letterSpacing: "0.02em",
      background: `${c.color}1A`, color: c.color, border: `1px solid ${c.color}44`,
    }}>{c.label}</span>
  );
}

// ─── Deployment Row ────────────────────────────────────────────────────────
function DeploymentRow({ dep, onCondChange, onRemove }) {
  const [condOpen, setCondOpen] = useState(false);
  return (
    <tr>
      <td style={{ padding: "10px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{dep.outletName}</div>
        <div style={{ fontSize: 11, color: C.textTertiary }}>{dep.zone}</div>
      </td>
      <td style={{ padding: "10px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
        <span style={{ fontFamily: "monospace", fontSize: 11.5, color: C.textSecondary }}>{dep.serial}</span>
      </td>
      <td style={{ padding: "10px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <div onClick={() => setCondOpen(o => !o)} style={{ cursor: "pointer" }}>
            <CondPill value={dep.condition} />
          </div>
          {condOpen && (
            <div style={{
              position: "absolute", top: "calc(100% + 4px)", left: 0, zIndex: 10,
              background: C.surface, border: `1px solid ${C.cardBorder}`, borderRadius: 8,
              padding: 6, display: "flex", flexDirection: "column", gap: 2, minWidth: 90,
              boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
            }}>
              {CONDITION_OPTIONS.map(opt => (
                <div
                  key={opt.val}
                  onClick={() => { onCondChange(dep.id, opt.val); setCondOpen(false); }}
                  style={{
                    padding: "5px 10px", borderRadius: 6, cursor: "pointer", fontSize: 12,
                    color: dep.condition === opt.val ? opt.color : C.textSecondary,
                    background: dep.condition === opt.val ? `${opt.color}14` : "transparent",
                    fontWeight: dep.condition === opt.val ? 700 : 400,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = `${opt.color}14`}
                  onMouseLeave={e => e.currentTarget.style.background = dep.condition === opt.val ? `${opt.color}14` : "transparent"}
                >
                  {opt.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </td>
      <td style={{ padding: "10px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
        <span style={{ fontSize: 12, color: C.textTertiary }}>{dep.notes || "—"}</span>
      </td>
      <td style={{ padding: "10px 12px", borderBottom: `1px solid ${C.cardBorder}`, textAlign: "right" }}>
        <button
          onClick={() => onRemove(dep.id)}
          style={{
            background: "transparent", border: "none", cursor: "pointer",
            color: C.textTertiary, fontSize: 13, padding: "2px 6px", borderRadius: 4,
          }}
          onMouseEnter={e => e.currentTarget.style.color = C.alert}
          onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
          title="Remove deployment"
        >✕</button>
      </td>
    </tr>
  );
}

// ─── Quick-Add Deployment Form ─────────────────────────────────────────────
function QuickAddDeployment({ typeId, onAdd, onCancel }) {
  const [outletId, setOutletId] = useState("");
  const [condition, setCondition] = useState("new");
  const [notes, setNotes] = useState("");
  const serial = useMemo(() => genSerial(typeId), [typeId]);

  const usedIds = [];
  const outletOptions = DEMO_OUTLETS.filter(o => !usedIds.includes(o.id));

  const handleAdd = () => {
    if (!outletId) return;
    const outlet = DEMO_OUTLETS.find(o => o.id === Number(outletId));
    if (!outlet) return;
    onAdd({ outletId: outlet.id, outletName: outlet.name, zone: outlet.zone, serial, condition, notes });
  };

  const inputStyle = {
    background: C.overlay4, border: `1px solid ${C.cardBorder}`,
    borderRadius: 8, padding: "7px 10px", fontSize: 12.5, color: C.textPrimary,
    outline: "none", width: "100%", boxSizing: "border-box",
  };

  return (
    <div style={{
      margin: "12px 0 0", padding: "14px 16px", borderRadius: 10,
      border: `1px dashed ${C.teal}44`, background: "rgba(0,201,167,0.03)",
    }}>
      <div style={{ fontSize: 11.5, fontWeight: 700, color: C.teal, marginBottom: 10, letterSpacing: "0.04em" }}>
        ＋ NEW DEPLOYMENT
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, alignItems: "end" }}>
        {/* Outlet select */}
        <div>
          <div style={{ fontSize: 10.5, color: C.textTertiary, marginBottom: 4, fontWeight: 600 }}>Outlet *</div>
          <select value={outletId} onChange={e => setOutletId(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
            <option value="">Select outlet…</option>
            {outletOptions.map(o => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>
        {/* Serial (auto) */}
        <div>
          <div style={{ fontSize: 10.5, color: C.textTertiary, marginBottom: 4, fontWeight: 600 }}>Serial (auto)</div>
          <input value={serial} readOnly style={{ ...inputStyle, color: C.textTertiary, cursor: "default" }} />
        </div>
        {/* Condition */}
        <div>
          <div style={{ fontSize: 10.5, color: C.textTertiary, marginBottom: 4, fontWeight: 600 }}>Condition</div>
          <select value={condition} onChange={e => setCondition(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
            {CONDITION_OPTIONS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
          </select>
        </div>
        {/* Notes */}
        <div>
          <div style={{ fontSize: 10.5, color: C.textTertiary, marginBottom: 4, fontWeight: 600 }}>Notes</div>
          <input
            value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Optional…"
            style={inputStyle}
          />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, justifyContent: "flex-end" }}>
        <button onClick={onCancel} style={{
          background: "transparent", border: `1px solid ${C.cardBorder}`,
          borderRadius: 7, padding: "6px 14px", fontSize: 12, color: C.textTertiary, cursor: "pointer",
        }}>Cancel</button>
        <button onClick={handleAdd} style={{
          background: !outletId ? "rgba(0,201,167,0.15)" : C.teal,
          border: "none", borderRadius: 7, padding: "6px 16px",
          fontSize: 12, fontWeight: 700, color: !outletId ? C.teal : "#001A14",
          cursor: !outletId ? "not-allowed" : "pointer",
          opacity: !outletId ? 0.6 : 1,
        }}>Add deployment</button>
      </div>
    </div>
  );
}

// ─── Asset Group Card ─────────────────────────────────────────────────────
function AssetGroupCard({ group, isExpanded, onToggle, onCondChange, onRemoveDep, onAddDep }) {
  const typeInfo = TYPE_MAP[group.typeId] || ASSET_TYPES[7];
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  const handleAddDep = (depData) => {
    onAddDep(group.id, depData);
    setShowQuickAdd(false);
  };

  return (
    <div style={{
      borderRadius: 14, border: `1px solid ${isExpanded ? typeInfo.color + "55" : C.cardBorder}`,
      background: C.card, overflow: "hidden",
      transition: "border-color 0.25s, box-shadow 0.25s",
      boxShadow: isExpanded ? `0 0 0 1px ${typeInfo.color}22, 0 4px 24px rgba(0,0,0,0.2)` : "none",
    }}>
      {/* ── Card Header ── */}
      <div
        onClick={onToggle}
        style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "16px 20px", cursor: "pointer",
          background: isExpanded ? `${typeInfo.color}0A` : "transparent",
          transition: "background 0.2s",
          userSelect: "none",
        }}
        onMouseEnter={e => !isExpanded && (e.currentTarget.style.background = C.overlay3)}
        onMouseLeave={e => !isExpanded && (e.currentTarget.style.background = "transparent")}
      >
        {/* Icon badge */}
        <div style={{
          width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: 18, flexShrink: 0,
          background: `${typeInfo.color}1A`, border: `1px solid ${typeInfo.color}33`,
        }}>{typeInfo.icon}</div>

        {/* Name + meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{group.name}</span>
            {group.seasonal && (
              <span style={{
                fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                background: `${group.seasonal.color}1A`, color: group.seasonal.color,
                border: `1px solid ${group.seasonal.color}44`, letterSpacing: "0.03em",
              }}>{group.seasonal.label}</span>
            )}
          </div>
          <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
            <span style={{ fontSize: 11.5, color: C.textTertiary }}>
              <span style={{ color: typeInfo.color, fontWeight: 600 }}>{typeInfo.label}</span>
            </span>
            {group.brand && group.brand !== "–" && (
              <span style={{ fontSize: 11.5, color: C.textTertiary }}>{group.brand} · {group.model}</span>
            )}
          </div>
        </div>

        {/* Deployment count badge */}
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center", gap: 2, flexShrink: 0,
        }}>
          <div style={{
            fontSize: 22, fontWeight: 800, color: typeInfo.color,
            lineHeight: 1, fontVariantNumeric: "tabular-nums",
          }}>{group.deployments.length}</div>
          <div style={{ fontSize: 10, color: C.textTertiary, fontWeight: 600, letterSpacing: "0.03em" }}>
            OUTLETS
          </div>
        </div>

        {/* Chevron */}
        <div style={{
          fontSize: 16, color: C.textTertiary, flexShrink: 0,
          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s",
        }}>▾</div>
      </div>

      {/* ── Expanded Content ── */}
      {isExpanded && (
        <div style={{ padding: "0 20px 20px" }}>
          {/* Notes */}
          {group.notes && (
            <div style={{
              fontSize: 12, color: C.textTertiary, padding: "10px 12px", borderRadius: 8,
              background: C.overlay3, marginBottom: 12,
              borderLeft: `3px solid ${typeInfo.color}44`,
            }}>
              📌 {group.notes}
            </div>
          )}

          {/* Deployments table */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Outlet", "Serial Number", "Condition", "Notes", ""].map((h, i) => (
                    <th key={i} style={{
                      padding: "8px 12px", textAlign: i === 4 ? "right" : "left",
                      fontSize: 10.5, fontWeight: 700, color: C.textTertiary,
                      letterSpacing: "0.05em", textTransform: "uppercase",
                      borderBottom: `1px solid ${C.cardBorder}`,
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {group.deployments.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{
                      padding: "24px", textAlign: "center",
                      color: C.textTertiary, fontSize: 13,
                    }}>No deployments yet — add one below</td>
                  </tr>
                )}
                {group.deployments.map(dep => (
                  <DeploymentRow
                    key={dep.id}
                    dep={dep}
                    onCondChange={onCondChange}
                    onRemove={(depId) => onRemoveDep(group.id, depId)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Quick-add toggle */}
          {showQuickAdd ? (
            <QuickAddDeployment
              typeId={group.typeId}
              onAdd={handleAddDep}
              onCancel={() => setShowQuickAdd(false)}
            />
          ) : (
            <button
              onClick={() => setShowQuickAdd(true)}
              style={{
                marginTop: 12, background: "transparent",
                border: `1px dashed ${C.cardBorder}`, borderRadius: 8,
                padding: "8px 16px", fontSize: 12.5, color: C.textTertiary,
                cursor: "pointer", width: "100%", textAlign: "center",
                transition: "all 0.15s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = typeInfo.color + "66";
                e.currentTarget.style.color = typeInfo.color;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = C.cardBorder;
                e.currentTarget.style.color = C.textTertiary;
              }}
            >
              ＋ Add deployment to a new outlet
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Add Asset Type Card (inline edit mode) ───────────────────────────────
function AddAssetTypeCard({ onSave, onCancel }) {
  const [typeId, setTypeId] = useState("cooler");
  const [name, setName]     = useState("");
  const [brand, setBrand]   = useState("");
  const [model, setModel]   = useState("");
  const [notes, setNotes]   = useState("");
  const [addFirstDep, setAddFirstDep] = useState(false);
  const [outletId, setOutletId] = useState("");
  const [condition, setCondition] = useState("new");
  const [depNotes, setDepNotes] = useState("");

  const typeInfo = TYPE_MAP[typeId];
  const isValid = name.trim().length > 0;

  const handleSave = () => {
    if (!isValid) return;
    const newGroup = {
      id: Date.now(), typeId, name: name.trim(), brand: brand.trim() || "–",
      model: model.trim() || "–", notes: notes.trim(), seasonal: null,
      deployments: [],
    };
    if (addFirstDep && outletId) {
      const outlet = DEMO_OUTLETS.find(o => o.id === Number(outletId));
      if (outlet) {
        newGroup.deployments.push({
          id: Date.now() + 1, outletId: outlet.id, outletName: outlet.name,
          zone: outlet.zone, serial: genSerial(typeId), condition, notes: depNotes,
        });
      }
    }
    onSave(newGroup);
  };

  const inputStyle = {
    background: C.overlay4, border: `1px solid ${C.cardBorder}`,
    borderRadius: 8, padding: "8px 12px", fontSize: 13, color: C.textPrimary,
    outline: "none", width: "100%", boxSizing: "border-box",
  };
  const labelStyle = { fontSize: 11, fontWeight: 700, color: C.textTertiary,
    letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 5, display: "block" };

  return (
    <div style={{
      borderRadius: 14, border: `2px dashed ${typeInfo.color}55`,
      background: `${typeInfo.color}05`, padding: "20px",
    }}>
      <div style={{
        fontSize: 11.5, fontWeight: 700, color: typeInfo.color,
        letterSpacing: "0.05em", marginBottom: 16,
      }}>＋ NEW ASSET TYPE</div>

      {/* Icon type picker */}
      <div style={{ marginBottom: 16 }}>
        <span style={labelStyle}>Asset Category</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {ASSET_TYPES.map(t => (
            <div
              key={t.id}
              onClick={() => setTypeId(t.id)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "6px 10px", borderRadius: 8, cursor: "pointer",
                border: `1px solid ${typeId === t.id ? t.color : C.cardBorder}`,
                background: typeId === t.id ? `${t.color}14` : C.overlay2,
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 14 }}>{t.icon}</span>
              <span style={{
                fontSize: 11.5, fontWeight: typeId === t.id ? 700 : 400,
                color: typeId === t.id ? t.color : C.textSecondary,
              }}>{t.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Fields grid */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
        <div>
          <span style={labelStyle}>Asset Name *</span>
          <input value={name} onChange={e => setName(e.target.value)}
            placeholder="e.g. Branded Chest Cooler 200L" style={inputStyle} />
        </div>
        <div>
          <span style={labelStyle}>Brand</span>
          <input value={brand} onChange={e => setBrand(e.target.value)}
            placeholder="e.g. Haier" style={inputStyle} />
        </div>
        <div>
          <span style={labelStyle}>Model</span>
          <input value={model} onChange={e => setModel(e.target.value)}
            placeholder="e.g. HCF-200" style={inputStyle} />
        </div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <span style={labelStyle}>Notes</span>
        <input value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="Any notes about this asset type…" style={inputStyle} />
      </div>

      {/* Optional first deployment */}
      <div style={{
        padding: "12px 14px", borderRadius: 10, border: `1px solid ${C.cardBorder}`,
        background: C.overlay2, marginBottom: 16,
      }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
          <input
            type="checkbox" checked={addFirstDep}
            onChange={e => setAddFirstDep(e.target.checked)}
            style={{ accentColor: C.teal }}
          />
          <span style={{ fontSize: 12.5, color: C.textSecondary, fontWeight: 600 }}>
            Add first deployment now
          </span>
        </label>
        {addFirstDep && (
          <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div>
              <span style={labelStyle}>Outlet</span>
              <select value={outletId} onChange={e => setOutletId(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                <option value="">Select outlet…</option>
                {DEMO_OUTLETS.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <span style={labelStyle}>Condition</span>
              <select value={condition} onChange={e => setCondition(e.target.value)} style={{ ...inputStyle, cursor: "pointer" }}>
                {CONDITION_OPTIONS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <span style={labelStyle}>Notes</span>
              <input value={depNotes} onChange={e => setDepNotes(e.target.value)}
                placeholder="Optional…" style={inputStyle} />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button onClick={onCancel} style={{
          background: "transparent", border: `1px solid ${C.cardBorder}`,
          borderRadius: 8, padding: "8px 16px", fontSize: 12.5, color: C.textTertiary, cursor: "pointer",
        }}>Cancel</button>
        <button
          onClick={handleSave}
          disabled={!isValid}
          style={{
            background: isValid ? C.teal : "rgba(0,201,167,0.15)",
            border: "none", borderRadius: 8, padding: "8px 20px",
            fontSize: 12.5, fontWeight: 700, color: isValid ? "#001A14" : C.teal,
            cursor: isValid ? "pointer" : "not-allowed", opacity: isValid ? 1 : 0.65,
          }}
        >Save asset type</button>
      </div>
    </div>
  );
}

// ─── Right Column Dashboard ────────────────────────────────────────────────
function RightDashboard({ stats, groups }) {
  const topTypes = ASSET_TYPES
    .map(t => ({ ...t, count: stats.byType[t.id] || 0 }))
    .filter(t => t.count > 0)
    .sort((a, b) => b.count - a.count);

  const coveragePct = stats.totalOutlets > 0
    ? Math.round((stats.outletsWithAssets / stats.totalOutlets) * 100) : 0;

  return (
    <div style={{
      position: "sticky", top: 20, display: "flex", flexDirection: "column", gap: 14,
    }}>
      {/* Summary card */}
      <div style={{
        borderRadius: 14, border: `1px solid ${C.cardBorder}`,
        background: C.card, padding: "18px 20px",
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.textTertiary,
          letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>
          Summary
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Total Deployments", value: stats.totalDeployments, color: C.teal },
            { label: "Asset Types",        value: groups.length,           color: "#A855F7" },
            { label: "Outlets Covered",    value: stats.outletsWithAssets, color: "#0A84FF" },
            { label: "Total Outlets",      value: stats.totalOutlets,      color: C.textTertiary },
          ].map(item => (
            <div key={item.label} style={{
              padding: "12px", borderRadius: 10,
              background: C.overlay3, border: `1px solid ${C.cardBorder}`,
              textAlign: "center",
            }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: item.color, lineHeight: 1.1 }}>
                {item.value}
              </div>
              <div style={{ fontSize: 10, color: C.textTertiary, marginTop: 3, fontWeight: 600, lineHeight: 1.3 }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* By type */}
      {topTypes.length > 0 && (
        <div style={{
          borderRadius: 14, border: `1px solid ${C.cardBorder}`,
          background: C.card, padding: "18px 20px",
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.textTertiary,
            letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>
            By Asset Type
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {topTypes.map(t => (
              <div key={t.id}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: C.textSecondary }}>
                    {t.icon} {t.label}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: t.color }}>{t.count}</span>
                </div>
                <div style={{
                  height: 5, borderRadius: 999, background: C.overlay7, overflow: "hidden",
                }}>
                  <div style={{
                    height: "100%",
                    width: `${Math.round((t.count / stats.totalDeployments) * 100)}%`,
                    background: t.color, borderRadius: 999, transition: "width 0.4s ease",
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Condition breakdown */}
      <div style={{
        borderRadius: 14, border: `1px solid ${C.cardBorder}`,
        background: C.card, padding: "18px 20px",
      }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: C.textTertiary,
          letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 14 }}>
          Condition Breakdown
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {CONDITION_OPTIONS.map(opt => (
            <div key={opt.val} style={{
              padding: "10px", borderRadius: 10, textAlign: "center",
              background: `${opt.color}0D`, border: `1px solid ${opt.color}33`,
            }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: opt.color }}>
                {stats.byCond[opt.val] || 0}
              </div>
              <div style={{ fontSize: 10.5, color: opt.color, fontWeight: 700, marginTop: 2 }}>
                {opt.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coverage progress */}
      <div style={{
        borderRadius: 14, border: `1px solid ${C.cardBorder}`,
        background: C.card, padding: "18px 20px",
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.textTertiary,
            letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Outlet Coverage
          </div>
          <span style={{ fontSize: 15, fontWeight: 800, color: C.teal }}>{coveragePct}%</span>
        </div>
        <div style={{
          height: 8, borderRadius: 999, background: C.overlay7, overflow: "hidden",
        }}>
          <div style={{
            height: "100%", width: `${coveragePct}%`,
            background: `linear-gradient(90deg, ${C.teal}, #00E5C3)`,
            borderRadius: 999, transition: "width 0.5s ease",
          }} />
        </div>
        <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 8 }}>
          {stats.outletsWithAssets} of {stats.totalOutlets} outlets have assets
        </div>
      </div>

      {/* Alerts */}
      {stats.alerts.length > 0 && (
        <div style={{
          borderRadius: 14, border: `1px solid rgba(255,107,107,0.3)`,
          background: "rgba(255,107,107,0.05)", padding: "16px 18px",
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#FF6B6B",
            letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10 }}>
            ⚠ Alerts ({stats.alerts.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {stats.alerts.map((alert, i) => (
              <div key={i} style={{
                fontSize: 12, color: C.textSecondary, padding: "8px 10px",
                borderRadius: 8, background: "rgba(255,107,107,0.07)",
                borderLeft: `3px solid ${alert.type === "poor" ? "#FF6B6B" : "#F59E0B"}`,
              }}>
                {alert.text}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Bulk Upload Panel ────────────────────────────────────────────────────
function BulkUploadPanel({ visible, onClose, onImport }) {
  const [uploadState, setUploadState] = useState("idle"); // "idle" | "success"
  const [isDragging,  setIsDragging]  = useState(false);

  // Reset to idle a beat after the panel slides shut
  useEffect(() => {
    if (!visible) {
      const t = setTimeout(() => setUploadState("idle"), 350);
      return () => clearTimeout(t);
    }
  }, [visible]);

  const handleSimulate = () => setUploadState("success");
  const handleImport   = () => { onImport(); onClose(); };

  const pillStyle = (hi) => ({
    display: "inline-block", padding: "3px 9px", borderRadius: 20,
    fontSize: 11, fontWeight: 700,
    background: hi ? "rgba(0,201,167,0.12)" : C.overlay6,
    color:      hi ? C.teal               : C.textTertiary,
    border:     `1px solid ${hi ? "rgba(0,201,167,0.3)" : C.cardBorder}`,
  });

  const linkBtn = {
    color: C.teal, fontSize: 12.5, fontWeight: 600, cursor: "pointer",
    background: "none", border: "none", padding: 0,
  };

  return (
    <div style={{
      overflow: "hidden",
      maxHeight: visible ? 700 : 0,
      opacity:      visible ? 1 : 0,
      marginBottom: visible ? 20 : 0,
      transition: "max-height 0.3s ease, opacity 0.3s ease, margin-bottom 0.3s ease",
    }}>
      <div style={{
        borderRadius: 16, background: "#111827",
        border: `1px solid ${C.cardBorder}`,
        borderTop: `2px solid ${C.teal}`,
      }}>

        {/* ── Panel header ── */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 22px",
          borderBottom: "1px solid var(--c-overlay-6)",
        }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary }}>
            Bulk upload assets
          </span>
          <button
            onClick={onClose}
            style={{
              background: "transparent", border: "none", cursor: "pointer",
              color: C.textTertiary, fontSize: 18, lineHeight: 1,
              padding: "2px 8px", borderRadius: 6,
            }}
            onMouseEnter={e => e.currentTarget.style.color = C.textPrimary}
            onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
          >✕</button>
        </div>

        {/* ── Panel body ── */}
        <div style={{ padding: "20px 22px", display: "flex", gap: 28 }}>

          {/* LEFT 55%: drop zone */}
          <div style={{ flex: "0 0 55%" }}>
            {uploadState === "idle" ? (
              <div
                onDragOver={e  => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={e      => { e.preventDefault(); setIsDragging(false); handleSimulate(); }}
                onClick={() => {/* real app: open file picker */}}
                style={{
                  height: 150, borderRadius: 12, cursor: "pointer",
                  border: `2px dashed ${isDragging ? C.teal : "rgba(0,201,167,0.35)"}`,
                  background: isDragging ? "rgba(0,201,167,0.07)" : C.overlay2,
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", gap: 5,
                  transition: "all 0.2s ease",
                }}
              >
                {/* Cloud-upload icon */}
                <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                  <path d="M18 23V13M18 13L13 18M18 13L23 18"
                    stroke={C.teal} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M10 27C6.68 27 4 24.32 4 21s2.68-6 6-6c.4 0 .8.04 1.18.12C12.28 12.34 14.96 10 18 10c4.42 0 8 3.58 8 8 2.76 0 5 2.24 5 5s-2.24 5-5 5H10z"
                    stroke={C.teal} strokeWidth="1.9" strokeLinejoin="round"/>
                </svg>
                <span style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
                  Drag and drop your Excel file here
                </span>
                <span style={{ fontSize: 13, color: C.teal, fontWeight: 600 }}>
                  or click to browse
                </span>
                <span style={{ fontSize: 11, color: C.textTertiary, marginTop: 2 }}>
                  .xlsx, .csv · Max 10MB
                </span>
              </div>
            ) : (
              /* Success state */
              <div style={{
                height: 150, borderRadius: 12,
                border: "2px solid rgba(52,211,153,0.45)",
                background: "rgba(52,211,153,0.05)",
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", gap: 6,
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: "50%",
                  background: "rgba(52,211,153,0.15)", border: "2px solid #34D399",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20, color: "#34D399",
                }}>✓</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
                  assets_bulk.xlsx
                </div>
                <div style={{ fontSize: 12.5, color: "#34D399", fontWeight: 600 }}>
                  3 asset types and 10 deployments imported · 0 errors
                </div>
                <div style={{ fontSize: 12, color: C.teal, textAlign: "center", lineHeight: 1.5 }}>
                  HCCB Chest Cooler (5 units) · 4-Tier Display Stand (3 units) · Ramadan Banner Set (2 units)
                </div>
              </div>
            )}

            {/* Links + action row */}
            <div style={{
              display: "flex", alignItems: "center", gap: 16,
              marginTop: 12, flexWrap: "wrap",
            }}>
              <button style={linkBtn}>Download template ↓</button>
              <button style={linkBtn}>View sample file</button>
              <button style={linkBtn}>Read guide</button>
              <div style={{ flex: 1 }} />
              {uploadState === "idle" ? (
                <button
                  onClick={handleSimulate}
                  style={{
                    background: C.overlay6, border: `1px solid ${C.cardBorder}`,
                    borderRadius: 7, padding: "5px 13px",
                    fontSize: 11.5, fontWeight: 600, color: C.textTertiary, cursor: "pointer",
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = C.textSecondary}
                  onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
                >Simulate upload</button>
              ) : (
                <button
                  onClick={handleImport}
                  style={{
                    background: C.teal, border: "none", borderRadius: 8,
                    padding: "8px 18px", fontSize: 12.5, fontWeight: 700,
                    color: "#001A14", cursor: "pointer",
                  }}
                >Close and view imported data ↓</button>
              )}
            </div>
          </div>

          {/* RIGHT 45%: template structure */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, marginBottom: 10 }}>
              Template structure
            </div>
            <div style={{ fontSize: 13, color: C.textTertiary, marginBottom: 12 }}>
              Your Excel should have 2 sheets:
            </div>

            {/* Sheet 1 */}
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.textSecondary, marginBottom: 6 }}>
                Sheet 1: Asset types
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {[
                  { label: "Asset name *", hi: true  },
                  { label: "Type *",       hi: true  },
                  { label: "Brand",        hi: false },
                  { label: "Model",        hi: false },
                ].map(p => <span key={p.label} style={pillStyle(p.hi)}>{p.label}</span>)}
              </div>
            </div>

            {/* Sheet 2 */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.textSecondary, marginBottom: 6 }}>
                Sheet 2: Deployments
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {[
                  { label: "Serial number *",  hi: true  },
                  { label: "Outlet code *",    hi: true  },
                  { label: "Asset type ref *", hi: true  },
                  { label: "Location",         hi: false },
                  { label: "Condition",        hi: false },
                ].map(p => <span key={p.label} style={pillStyle(p.hi)}>{p.label}</span>)}
              </div>
            </div>

            {/* Tip */}
            <div style={{
              padding: "10px 12px", borderRadius: 8,
              background: C.overlay3, border: `1px solid ${C.cardBorder}`,
              fontSize: 11.5, color: C.textTertiary, lineHeight: 1.55,
            }}>
              💡 Starred fields (*) are required. Outlet codes must match your registered outlets.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ─── Main Screen ──────────────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════════
export default function AssetOnboarding() {
  const navigate = useNavigate();

  const [groups, setGroups]         = useState(INITIAL_GROUPS);
  const [expandedId, setExpandedId]   = useState(1); // first card open by default
  const [filterType, setFilterType]   = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddCard, setShowAddCard] = useState(false);
  const [showBulkPanel, setShowBulkPanel] = useState(false);

  // Called when user clicks "Close and view imported data ↓"
  const handleBulkImport = useCallback(() => {
    // Reset groups to the canonical import counts (matches seed data)
    setGroups(INITIAL_GROUPS);
    setExpandedId(1);
  }, []);

  const stats = useMemo(() => computeStats(groups), [groups]);

  // ── Filtering ──────────────────────────────────────────────────────────
  const filteredGroups = useMemo(() => {
    return groups.filter(g => {
      const matchFilter = filterType === "all" || g.typeId === filterType;
      const matchSearch = searchQuery.trim() === "" ||
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.brand.toLowerCase().includes(searchQuery.toLowerCase());
      return matchFilter && matchSearch;
    });
  }, [groups, filterType, searchQuery]);

  // ── Handlers ──────────────────────────────────────────────────────────
  const handleToggle = useCallback((id) => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  const handleCondChange = useCallback((depId, newCond) => {
    setGroups(prev => prev.map(g => ({
      ...g,
      deployments: g.deployments.map(d => d.id === depId ? { ...d, condition: newCond } : d),
    })));
  }, []);

  const handleRemoveDep = useCallback((groupId, depId) => {
    setGroups(prev => prev.map(g =>
      g.id === groupId
        ? { ...g, deployments: g.deployments.filter(d => d.id !== depId) }
        : g
    ));
  }, []);

  const handleAddDep = useCallback((groupId, depData) => {
    setGroups(prev => prev.map(g =>
      g.id === groupId
        ? { ...g, deployments: [...g.deployments, { id: Date.now(), ...depData }] }
        : g
    ));
  }, []);

  const handleSaveNewGroup = useCallback((newGroup) => {
    setGroups(prev => [...prev, newGroup]);
    setShowAddCard(false);
    setExpandedId(newGroup.id);
  }, []);

  const totalDeps = stats.totalDeployments;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.background, overflow: "hidden" }}>
      <AppNavBar active="my-tasks" />

      {/* Progress stepper */}
      <ProgressStepper currentStep={2} onSkip={() => navigate("/onboarding/product-images")} />

      {/* Scrollable main area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px 120px" }}>
        {/* Page header */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: C.textPrimary }}>
            Register your assets
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: 13.5, color: C.textTertiary, maxWidth: 560 }}>
            An <strong style={{ color: C.textSecondary }}>asset type</strong> (e.g. Branded Chest Cooler 200L) can be deployed across many outlets — each deployment has its own serial number and condition.
          </p>
        </div>

        {/* Controls row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          {/* Filter pills */}
          <div style={{ display: "flex", gap: 6 }}>
            {FILTER_PILLS.map(pill => (
              <button
                key={pill.id}
                onClick={() => setFilterType(pill.id)}
                style={{
                  padding: "6px 14px", borderRadius: 20, fontSize: 12.5, fontWeight: 600,
                  cursor: "pointer", border: "none", transition: "all 0.15s",
                  background: filterType === pill.id ? C.teal : C.overlay5,
                  color: filterType === pill.id ? "#001A14" : C.textTertiary,
                }}
              >{pill.label}</button>
            ))}
          </div>

          {/* Search */}
          <div style={{ position: "relative", flex: 1, minWidth: 160, maxWidth: 260 }}>
            <span style={{
              position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)",
              fontSize: 13, color: C.textTertiary, pointerEvents: "none",
            }}>🔍</span>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search asset types…"
              style={{
                paddingLeft: 32, paddingRight: 10, paddingTop: 7, paddingBottom: 7,
                background: C.overlay4, border: `1px solid ${C.cardBorder}`,
                borderRadius: 20, fontSize: 12.5, color: C.textPrimary, outline: "none", width: "100%",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 8 }}>
            {/* Bulk upload — outlined secondary */}
            <button
              onClick={() => setShowBulkPanel(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 16px", borderRadius: 9, fontSize: 13, fontWeight: 700,
                background: showBulkPanel ? "rgba(0,201,167,0.1)" : "transparent",
                border: `1.5px solid ${showBulkPanel ? C.teal : "rgba(0,201,167,0.5)"}`,
                color: C.teal, cursor: "pointer", transition: "all 0.15s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "rgba(0,201,167,0.1)";
                e.currentTarget.style.borderColor = C.teal;
              }}
              onMouseLeave={e => {
                if (!showBulkPanel) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "rgba(0,201,167,0.5)";
                }
              }}
            >
              <span style={{ fontSize: 14 }}>↑</span> Bulk upload
            </button>

            {/* Add asset type — filled primary */}
            {!showAddCard && (
              <button
                onClick={() => setShowAddCard(true)}
                style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "8px 16px", borderRadius: 9, fontSize: 13, fontWeight: 700,
                  background: C.teal, border: "none", color: "#001A14", cursor: "pointer",
                }}
              >
                <span style={{ fontSize: 16 }}>＋</span> Add asset type
              </button>
            )}
          </div>
        </div>

        {/* Bulk upload panel — slides down between controls and cards */}
        <BulkUploadPanel
          visible={showBulkPanel}
          onClose={() => setShowBulkPanel(false)}
          onImport={handleBulkImport}
        />

        {/* Two-column layout */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20, alignItems: "start" }}>
          {/* ── Left: Asset cards ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Add asset type card (inline) */}
            {showAddCard && (
              <AddAssetTypeCard
                onSave={handleSaveNewGroup}
                onCancel={() => setShowAddCard(false)}
              />
            )}

            {/* Asset group cards */}
            {filteredGroups.length === 0 && !showAddCard && (
              <div style={{
                textAlign: "center", padding: "48px 24px",
                border: `1px dashed ${C.cardBorder}`, borderRadius: 14, color: C.textTertiary,
              }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>📦</div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>No asset types found</div>
                <div style={{ fontSize: 12.5 }}>Try a different filter or add a new asset type</div>
              </div>
            )}
            {filteredGroups.map(group => (
              <AssetGroupCard
                key={group.id}
                group={group}
                isExpanded={expandedId === group.id}
                onToggle={() => handleToggle(group.id)}
                onCondChange={handleCondChange}
                onRemoveDep={handleRemoveDep}
                onAddDep={handleAddDep}
              />
            ))}
          </div>

          {/* ── Right: Dashboard ── */}
          <RightDashboard stats={stats} groups={groups} />
        </div>
      </div>

      {/* ── Bottom Nav ── */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 50,
        background: C.surface, borderTop: `1px solid ${C.cardBorder}`,
        padding: "14px 32px", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <button
          onClick={() => navigate("/onboarding/products")}
          style={{
            background: "transparent", border: `1px solid ${C.cardBorder}`,
            borderRadius: 9, padding: "10px 20px", fontSize: 13.5, fontWeight: 600,
            color: C.textSecondary, cursor: "pointer",
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = C.textSecondary}
          onMouseLeave={e => e.currentTarget.style.borderColor = C.cardBorder}
        >← Back</button>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* Asset count pill */}
          <div style={{
            padding: "8px 16px", borderRadius: 20, fontSize: 13, fontWeight: 700,
            background: "rgba(0,201,167,0.1)", border: `1px solid rgba(0,201,167,0.3)`,
            color: C.teal,
          }}>
            {totalDeps} asset{totalDeps !== 1 ? "s" : ""} registered
          </div>

          <button
            onClick={() => navigate("/onboarding/product-images")}
            style={{
              background: "transparent", border: "none", padding: "10px 20px",
              fontSize: 13.5, fontWeight: 600, color: C.textTertiary, cursor: "pointer",
            }}
          >Skip for now</button>

          <button
            onClick={() => navigate("/onboarding/product-images")}
            style={{
              background: C.teal, border: "none", borderRadius: 9,
              padding: "10px 24px", fontSize: 13.5, fontWeight: 700,
              color: "#001A14", cursor: "pointer",
            }}
          >Continue →</button>
        </div>
      </div>
    </div>
  );
}
