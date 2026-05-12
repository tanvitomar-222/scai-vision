import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import WizardFrame from "../components/WizardFrame";
import { C } from "../tokens";
import {
  OUTLETS,
  TEMPLATES,
  OUTLET_CHANNELS,
  OUTLET_ROUTES,
  OUTLET_TIERS,
  OUTLET_TERRITORIES,
  OUTLET_STATES,
  SALES_REPS,
} from "../data/seed";

// ─── Draft persistence ──────────────────────────────────────────────────────
function readDraft() {
  try { return JSON.parse(sessionStorage.getItem("scai-draft") || "{}"); }
  catch { return {}; }
}
function writeDraft(d) {
  try { sessionStorage.setItem("scai-draft", JSON.stringify(d)); } catch {}
}

// ─── Tier colours ───────────────────────────────────────────────────────────
const TIER_COLORS = {
  Gold:   "#F59E0B",
  Silver: "#9CA3AF",
  Bronze: "#B45309",
};

const CHANNEL_COLORS = {
  "Modern Trade":  { bg: "rgba(0,201,167,0.15)", text: "#00C9A7" },
  "General Trade": { bg: "rgba(10,132,255,0.15)", text: "#0A84FF" },
  "Convenience":   { bg: "rgba(164,139,250,0.15)", text: "#A78BFA" },
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export default function TargetOutlets() {
  const navigate = useNavigate();
  const initial  = readDraft();
  const tpl      = TEMPLATES.find((t) => t.id === initial.template);

  // ── Filter state ──────────────────────────────────────────────────────────
  const [channel, setChannel]       = useState("All");
  const [route, setRoute]           = useState("All");
  const [outletTier, setOutletTier] = useState("All");
  const [hasCooler, setHasCooler]   = useState(tpl?.id === "cooler_purity" ? "Yes" : "All");
  const [territory, setTerritory]   = useState("All");
  const [state, setState]           = useState("All");
  const [existingTasks, setExistingTasks] = useState("All");
  const [query, setQuery]           = useState("");

  // ── Selection state ───────────────────────────────────────────────────────
  const [selected, setSelected] = useState(new Set(initial.outletIds || []));
  const [viewMode, setViewMode] = useState("table");

  // ── Filtered outlets ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return OUTLETS.filter((o) => {
      if (channel !== "All" && o.channel !== channel) return false;
      if (route !== "All" && o.route !== route) return false;
      if (outletTier !== "All" && o.tier !== outletTier) return false;
      if (hasCooler === "Yes" && !o.hasCooler) return false;
      if (hasCooler === "No" && o.hasCooler) return false;
      if (territory !== "All" && o.territory !== territory) return false;
      if (state !== "All" && o.state !== state) return false;
      if (existingTasks === "None" && o.activeTasks > 0) return false;
      if (existingTasks === "Has tasks" && o.activeTasks === 0) return false;
      if (query) {
        const q = query.toLowerCase();
        if (!(`${o.name} ${o.code} ${o.address}`.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [channel, route, outletTier, hasCooler, territory, state, existingTasks, query]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((o) => selected.has(o.id));

  // ── Handlers ──────────────────────────────────────────────────────────────
  const toggle = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const selectAllFiltered = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      filtered.forEach((o) => next.add(o.id));
      return next;
    });
  };
  const deselectAll = () => setSelected(new Set());
  const resetFilters = () => {
    setChannel("All"); setRoute("All"); setOutletTier("All");
    setHasCooler("All"); setTerritory("All"); setState("All");
    setExistingTasks("All"); setQuery("");
  };

  const canContinue = selected.size > 0;
  const handleContinue = () => {
    writeDraft({ ...initial, outletIds: Array.from(selected) });
    navigate("/create-task/schedule");
  };

  // ── Compute summary stats ─────────────────────────────────────────────────
  const selectedOutlets = OUTLETS.filter((o) => selected.has(o.id));
  const byChannel = {};
  const byRoute   = {};
  const byTier    = { Gold: 0, Silver: 0, Bronze: 0 };
  selectedOutlets.forEach((o) => {
    byChannel[o.channel] = (byChannel[o.channel] || 0) + 1;
    byRoute[o.route]     = (byRoute[o.route] || 0) + 1;
    if (byTier[o.tier] !== undefined) byTier[o.tier]++;
  });

  // Sort by count desc
  const channelEntries = Object.entries(byChannel).sort((a, b) => b[1] - a[1]);
  const routeEntries   = Object.entries(byRoute).sort((a, b) => b[1] - a[1]).slice(0, 5);

  // Estimate reps
  const uniqueRoutes = new Set(selectedOutlets.map((o) => o.route));
  const repCount = Math.max(1, uniqueRoutes.size);
  const avgPerRep = selected.size > 0 ? (selected.size / repCount).toFixed(1) : 0;

  // AI filter hint (show if task is cooler-related and hasCooler is set)
  const isCoolerTask = tpl && (tpl.id === "availability" || tpl.id === "cooler_purity" || tpl.name.toLowerCase().includes("cooler"));
  const showAiHint = hasCooler === "Yes" && isCoolerTask;

  // ── Selection Summary Side Panel ──────────────────────────────────────────
  const sidePanel = (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 14,
        padding: "22px 20px",
        minHeight: 400,
      }}
    >
      <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, marginBottom: 16 }}>
        Selection summary
      </div>

      {/* Count */}
      <div style={{ marginBottom: 22 }}>
        <span style={{ fontSize: 40, fontWeight: 800, color: C.teal, letterSpacing: "-0.03em" }}>
          {selected.size}
        </span>
        <span style={{ fontSize: 15, color: C.textSecondary, marginLeft: 8 }}>
          outlets selected
        </span>
      </div>

      {/* By Channel */}
      {channelEntries.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: C.textTertiary, textTransform: "uppercase", marginBottom: 10 }}>
            By Channel
          </div>
          {channelEntries.map(([ch, count]) => (
            <div key={ch} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: C.textPrimary }}>{ch}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 80, height: 4, borderRadius: 2, background: C.overlay6, overflow: "hidden" }}>
                  <div style={{ width: `${(count / selected.size) * 100}%`, height: "100%", borderRadius: 2, background: C.teal }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, minWidth: 20, textAlign: "right" }}>{count}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* By Route */}
      {routeEntries.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: C.textTertiary, textTransform: "uppercase", marginBottom: 10 }}>
            By Route
          </div>
          {routeEntries.map(([rt, count]) => (
            <div key={rt} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: C.textPrimary }}>{rt}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 80, height: 4, borderRadius: 2, background: C.overlay6, overflow: "hidden" }}>
                  <div style={{ width: `${(count / selected.size) * 100}%`, height: "100%", borderRadius: 2, background: C.teal }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, minWidth: 20, textAlign: "right" }}>{count}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* By Tier */}
      {selected.size > 0 && (
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: C.textTertiary, textTransform: "uppercase", marginBottom: 10 }}>
            By Tier
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {Object.entries(byTier).filter(([, c]) => c > 0).map(([t, c]) => (
              <span
                key={t}
                style={{
                  padding: "5px 12px",
                  borderRadius: 20,
                  border: `1.5px solid ${TIER_COLORS[t]}`,
                  color: TIER_COLORS[t],
                  fontSize: 12.5,
                  fontWeight: 700,
                }}
              >
                {t}: {c}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Estimated Impact */}
      {selected.size > 0 && (
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: C.textTertiary, textTransform: "uppercase", marginBottom: 10 }}>
            Estimated Impact
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, marginBottom: 6 }}>
            ~{selected.size} additional tasks per audit cycle
          </div>
          <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.5 }}>
            Each rep gets ~{avgPerRep} extra tasks on average
          </div>
          <div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.5 }}>
            {repCount} reps will be assigned across selected outlets
          </div>
        </div>
      )}

      {selected.size === 0 && (
        <div style={{ fontSize: 13, color: C.textTertiary, marginTop: 8 }}>
          Select outlets to see a breakdown here.
        </div>
      )}
    </div>
  );

  // ── Task context header ───────────────────────────────────────────────────
  const taskHeader = tpl ? (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 18px",
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 12,
        marginBottom: 20,
        flexWrap: "wrap",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
          {initial.name || tpl.name}
        </span>
        <span
          style={{
            padding: "3px 10px",
            borderRadius: 6,
            background: `${tpl.accent}22`,
            color: tpl.accent,
            fontSize: 11.5,
            fontWeight: 700,
          }}
        >
          {tpl.name}
        </span>
        {initial.priority && (
          <span
            style={{
              padding: "3px 10px",
              borderRadius: 6,
              background: initial.priority === "high" ? "rgba(255,92,92,0.15)" : initial.priority === "medium" ? "rgba(255,181,71,0.15)" : C.overlay6,
              color: initial.priority === "high" ? C.alert : initial.priority === "medium" ? C.warning : C.textSecondary,
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            {initial.priority.charAt(0).toUpperCase() + initial.priority.slice(1)} priority
          </span>
        )}
      </div>
      <div style={{ fontSize: 12, color: C.textTertiary }}>
        {initial.detection && `Detection: ${initial.detection}`}
        {initial.threshold && ` · Threshold: ${initial.threshold}%`}
        {initial.photosPerOutlet && ` · ${initial.photosPerOutlet} photo per outlet`}
      </div>
    </div>
  ) : null;

  return (
    <WizardFrame
      step={3}
      title="Select target outlets"
      subtitle="Choose which outlets from your network should receive this Vision task. Use filters to narrow down."
      canContinue={canContinue}
      onContinue={handleContinue}
      sidePanel={sidePanel}
    >
      {/* Task context header */}
      {taskHeader}

      {/* ── Filter dropdowns — row 1 ─────────────────────────────────── */}
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 12,
          padding: "16px 18px",
          marginBottom: 14,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>
          <FilterDropdown label="Channel" value={channel} onChange={setChannel}
            options={["All channels", ...OUTLET_CHANNELS]} allValue="All" allLabel="All channels" />
          <FilterDropdown label="Route / Beat" value={route} onChange={setRoute}
            options={["All routes", ...OUTLET_ROUTES]} allValue="All" allLabel="All routes" />
          <FilterDropdown label="Outlet tier" value={outletTier} onChange={setOutletTier}
            options={["All tiers", ...OUTLET_TIERS]} allValue="All" allLabel="All tiers" />
          <div>
            <FilterDropdown label={<>Has cooler {showAiHint && <span style={{ color: C.teal, fontSize: 10 }}> ✦</span>}</>} value={hasCooler} onChange={setHasCooler}
              options={["All", "Yes", "No"]} allValue="All" allLabel="All" />
            {showAiHint && (
              <div style={{ fontSize: 10.5, color: C.teal, marginTop: 4, display: "flex", alignItems: "center", gap: 4 }}>
                <span>✦</span> AI filtered: only outlets with coolers
              </div>
            )}
          </div>
        </div>

        {/* ── Filter dropdowns — row 2 ─────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14 }}>
          <FilterDropdown label="Territory" value={territory} onChange={setTerritory}
            options={["All territories", ...OUTLET_TERRITORIES]} allValue="All" allLabel="All territories" />
          <FilterDropdown label="State" value={state} onChange={setState}
            options={["All states", ...OUTLET_STATES]} allValue="All" allLabel="All states" />
          <FilterDropdown label="Existing tasks" value={existingTasks} onChange={setExistingTasks}
            options={["All", "None", "Has tasks"]} allValue="All" allLabel="All" />
          <div>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>Search outlet</div>
            <div style={{ position: "relative" }}>
              <svg
                width="13" height="13" viewBox="0 0 16 16" fill="none"
                style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: C.textTertiary }}
              >
                <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search outlet name or code.."
                style={{
                  width: "100%",
                  padding: "9px 10px 9px 30px",
                  borderRadius: 8,
                  background: C.overlay3,
                  border: `1px solid ${C.cardBorder}`,
                  color: C.textPrimary,
                  fontSize: 13,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ── Count bar ────────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
          padding: "0 2px",
        }}
      >
        <div style={{ fontSize: 13, color: C.textSecondary, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ color: C.teal, fontWeight: 800, fontSize: 15 }}>{filtered.length}</span>
          outlets match your filters
          <span style={{ margin: "0 4px", color: C.textTertiary }}>|</span>
          <button onClick={selectAllFiltered} style={linkBtnStyle(C.teal)}>
            Select all {filtered.length}
          </button>
          <span style={{ color: C.textTertiary }}>·</span>
          <button onClick={deselectAll} style={linkBtnStyle(C.textSecondary)}>
            Deselect all
          </button>
        </div>
        <button onClick={resetFilters} style={linkBtnStyle(C.textSecondary)}>
          Reset all filters
        </button>
      </div>

      {/* ── View toggle ──────────────────────────────────────────────── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <ViewToggle icon="table" label="Table view" active={viewMode === "table"} onClick={() => setViewMode("table")} />
        <ViewToggle icon="map" label="Map view" active={viewMode === "map"} onClick={() => setViewMode("map")} />
      </div>

      {/* ── Outlet table ─────────────────────────────────────────────── */}
      {viewMode === "table" ? (
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.cardBorder}`,
            borderRadius: 12,
            overflow: "hidden",
            maxHeight: 520,
            overflowY: "auto",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "40px 2fr 1.1fr 1fr 0.7fr 0.7fr 0.8fr 0.6fr",
              gap: 10,
              padding: "10px 18px",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#FFFFFF",
              textTransform: "uppercase",
              borderBottom: `1px solid ${C.cardBorder}`,
              background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)",
              position: "sticky",
              top: 0,
              zIndex: 1,
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <Checkbox
                checked={allFilteredSelected && filtered.length > 0}
                onClick={(e) => { e.stopPropagation(); allFilteredSelected ? deselectAll() : selectAllFiltered(); }}
              />
            </div>
            <SortableHeader label="Outlet" />
            <SortableHeader label="Channel" />
            <SortableHeader label="Route" />
            <SortableHeader label="Tier" />
            <div>Has Cooler</div>
            <div>Active Tasks</div>
            <div>Status</div>
          </div>

          {/* Rows */}
          {filtered.length === 0 ? (
            <div style={{ padding: "36px 20px", textAlign: "center", color: C.textTertiary, fontSize: 13 }}>
              No outlets match those filters. Try clearing them.
            </div>
          ) : (
            filtered.map((o) => {
              const active = selected.has(o.id);
              const hasWarning = o.activeTasks > 0;
              const chColor = CHANNEL_COLORS[o.channel] || { bg: C.overlay6, text: C.textSecondary };
              return (
                <div
                  key={o.id}
                  onClick={() => toggle(o.id)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "40px 2fr 1.1fr 1fr 0.7fr 0.7fr 0.8fr 0.6fr",
                    gap: 10,
                    padding: "12px 18px",
                    alignItems: "center",
                    borderBottom: `1px solid ${C.cardBorder}`,
                    background: active ? "rgba(0,201,167,0.05)" : "transparent",
                    cursor: "pointer",
                    transition: "background 0.15s",
                  }}
                >
                  <Checkbox checked={active} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {o.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 2 }}>
                      {o.address}
                    </div>
                  </div>
                  <div>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: 6,
                        background: chColor.bg,
                        color: chColor.text,
                        fontSize: 11.5,
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {o.channel}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, color: C.textSecondary }}>{o.route}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: TIER_COLORS[o.tier], flexShrink: 0 }} />
                    <span style={{ fontSize: 12.5, color: C.textSecondary }}>{o.tier}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: o.hasCooler ? C.teal : C.textTertiary }}>
                    {o.hasCooler ? "Yes" : "No"}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 12.5, color: o.activeTasks > 0 ? C.warning : C.textTertiary }}>
                      {o.activeTasks} {o.activeTasks === 1 ? "task" : "tasks"}
                    </span>
                    {hasWarning && (
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M8 1.5L14.5 13H1.5L8 1.5z" fill="none" stroke="#FFB547" strokeWidth="1.2" strokeLinejoin="round" />
                        <path d="M8 6v3" stroke="#FFB547" strokeWidth="1.3" strokeLinecap="round" />
                        <circle cx="8" cy="11" r="0.6" fill="#FFB547" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 600,
                        color: o.status === "Active" ? C.teal : C.textTertiary,
                      }}
                    >
                      {o.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Map view placeholder */
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.cardBorder}`,
            borderRadius: 12,
            padding: "80px 20px",
            textAlign: "center",
            color: C.textTertiary,
            fontSize: 14,
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ marginBottom: 12, opacity: 0.4 }}>
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div>Map view coming soon</div>
          <div style={{ fontSize: 12, marginTop: 4, color: C.textTertiary }}>
            {selected.size} outlets selected across {uniqueRoutes.size} routes
          </div>
        </div>
      )}
    </WizardFrame>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// ─── Filter dropdown ────────────────────────────────────────────────────────
function FilterDropdown({ label, value, onChange, options, allValue, allLabel }) {
  return (
    <div>
      <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
        {label}
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          padding: "9px 10px",
          borderRadius: 8,
          background: C.overlay3,
          border: `1px solid ${C.cardBorder}`,
          color: C.textPrimary,
          fontSize: 13,
          outline: "none",
          cursor: "pointer",
          appearance: "none",
          WebkitAppearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236B7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 10px center",
          boxSizing: "border-box",
        }}
      >
        <option value={allValue} style={{ background: "#1a1f2e" }}>{allLabel}</option>
        {options.filter((o) => o !== allLabel && o !== allValue).map((o) => (
          <option key={o} value={o} style={{ background: "#1a1f2e" }}>{o}</option>
        ))}
      </select>
    </div>
  );
}

// ─── View toggle button ─────────────────────────────────────────────────────
function ViewToggle({ icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 16px",
        borderRadius: 8,
        background: active ? "#00C9A7" : "transparent",
        border: `1px solid ${active ? C.teal : C.cardBorder}`,
        color: active ? "#001A14" : C.textSecondary,
        fontSize: 13,
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.12s",
      }}
    >
      {icon === "table" ? (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.3" />
          <path d="M1 5.5h14M1 10.5h14M6 1v14" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path d="M8 1C5 1 3 4 3 7c0 4 5 8 5 8s5-4 5-8c0-3-2-6-5-6z" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="8" cy="7" r="2" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      )}
      {label}
    </button>
  );
}

// ─── Sortable header (visual only for now) ──────────────────────────────────
function SortableHeader({ label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3, cursor: "pointer" }}>
      {label}
      <svg width="8" height="10" viewBox="0 0 8 10" fill="none" style={{ opacity: 0.4 }}>
        <path d="M4 1l3 3H1l3-3z" fill="currentColor" />
        <path d="M4 9L1 6h6L4 9z" fill="currentColor" />
      </svg>
    </div>
  );
}

// ─── Checkbox ───────────────────────────────────────────────────────────────
function Checkbox({ checked, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        width: 20, height: 20, borderRadius: 6,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: checked ? C.teal : "transparent",
        border: `1.5px solid ${checked ? C.teal : C.cardBorder}`,
        flexShrink: 0,
        transition: "all 0.15s",
        cursor: "pointer",
      }}
    >
      {checked && (
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
          <path d="M3 8l3.5 3.5L13 5" stroke="#001A14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

// ─── Link-style button ──────────────────────────────────────────────────────
function linkBtnStyle(color) {
  return {
    padding: 0,
    border: "none",
    background: "none",
    color,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
  };
}
