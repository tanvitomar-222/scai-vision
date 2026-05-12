import { useState, useMemo, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { C, KEYFRAMES } from "../tokens";

// ─── Template Data ─────────────────────────────────────────────────────────────
const TEMPLATES_DATA = [
  {
    id: 1,
    source: "SYSTEM",
    accentColor: C.teal,
    name: "Weekly Shelf Audit",
    type: "Shelf Audit",
    typeColor: "rgba(0,201,167,0.15)",
    typeText: C.teal,
    description: "Comprehensive weekly shelf audit covering facings, planogram compliance, and stock levels. Ideal for modern trade outlets.",
    stats: { tasks: 847, success: "94%", outlets: "All channels" },
    tags: ["Shelf", "Compliance", "FMCG"],
    featured: true,
  },
  {
    id: 2,
    source: "SYSTEM",
    accentColor: "#0A84FF",
    name: "Competitor Price Check",
    type: "Price Survey",
    typeColor: "rgba(10,132,255,0.15)",
    typeText: "#0A84FF",
    description: "Capture competitor SKU prices, promotions, and shelf positioning across all outlet types with photo verification.",
    stats: { tasks: 612, success: "91%", outlets: "Modern + Traditional" },
    tags: ["Pricing", "Competitive", "Survey"],
    featured: false,
  },
  {
    id: 3,
    source: "SYSTEM",
    accentColor: C.warning,
    name: "New Product Launch Check",
    type: "Launch Audit",
    typeColor: "rgba(255,181,71,0.15)",
    typeText: C.warning,
    description: "Verify new product availability, correct pricing, and display compliance within 48 hours of launch across priority outlets.",
    stats: { tasks: 293, success: "88%", outlets: "Priority tier" },
    tags: ["Launch", "Distribution", "Display"],
    featured: true,
  },
  {
    id: 4,
    source: "SYSTEM",
    accentColor: "#A855F7",
    name: "Cooler Compliance Audit",
    type: "Cold Chain",
    typeColor: "rgba(168,85,247,0.15)",
    typeText: "#A855F7",
    description: "Monitor cold chain compliance — cooler temperature, product placement, brand blocking, and POS material placement.",
    stats: { tasks: 418, success: "96%", outlets: "Outlets w/ cooler" },
    tags: ["Cold Chain", "Compliance", "Beverages"],
    featured: false,
  },
  {
    id: 5,
    source: "SYSTEM",
    accentColor: "#FF6B6B",
    name: "Promo Display Verification",
    type: "Promotion",
    typeColor: "rgba(255,107,107,0.15)",
    typeText: "#FF6B6B",
    description: "Confirm promotional displays are set up correctly, pricing matches planned promo, and all POS materials are in place.",
    stats: { tasks: 534, success: "89%", outlets: "Selected promo outlets" },
    tags: ["Promo", "Display", "POS"],
    featured: false,
  },
  {
    id: 6,
    source: "SYSTEM",
    accentColor: "#34D399",
    name: "Out-of-Stock Alert Template",
    type: "OOS Monitoring",
    typeColor: "rgba(52,211,153,0.15)",
    typeText: "#34D399",
    description: "Quick-fill OOS reporting template for sales reps. Captures SKU, quantity, shelf location, and replenishment estimate.",
    stats: { tasks: 1204, success: "99%", outlets: "All channels" },
    tags: ["OOS", "Replenishment", "Urgent"],
    featured: false,
  },
  {
    id: 7,
    source: "MY",
    accentColor: C.teal,
    name: "GT Monthly Check — North",
    type: "Custom Audit",
    typeColor: "rgba(0,201,167,0.15)",
    typeText: C.teal,
    description: "Custom monthly general trade audit for northern region. Includes local competitor SKUs and region-specific compliance checks.",
    stats: { tasks: 67, success: "92%", outlets: "North GT" },
    tags: ["GT", "Regional", "Monthly"],
    featured: false,
    lastEdited: "2 days ago",
  },
  {
    id: 8,
    source: "MY",
    accentColor: "#0A84FF",
    name: "Ramadan Display Audit",
    type: "Seasonal",
    typeColor: "rgba(10,132,255,0.15)",
    typeText: "#0A84FF",
    description: "Seasonal audit for Ramadan promotional displays, special pack availability, and POS compliance in key outlets.",
    stats: { tasks: 38, success: "97%", outlets: "Hypermarkets" },
    tags: ["Seasonal", "Display", "Ramadan"],
    featured: false,
    lastEdited: "5 days ago",
  },
  {
    id: 9,
    source: "MY",
    accentColor: C.warning,
    name: "New SKU Listing Tracker",
    type: "Distribution",
    typeColor: "rgba(255,181,71,0.15)",
    typeText: C.warning,
    description: "Track new SKU listing progress across key accounts — confirms availability, price tag, and correct shelf placement.",
    stats: { tasks: 14, success: "85%", outlets: "Key accounts" },
    tags: ["Distribution", "SKU", "Listing"],
    featured: false,
    lastEdited: "1 week ago",
  },
  {
    id: 10,
    source: "MY",
    accentColor: "#A855F7",
    name: "Outlet Health Score",
    type: "Health Check",
    typeColor: "rgba(168,85,247,0.15)",
    typeText: "#A855F7",
    description: "Composite outlet health check combining shelf share, freshness, POS quality, and rep visit frequency scores.",
    stats: { tasks: 22, success: "91%", outlets: "Top 200 outlets" },
    tags: ["Health", "Scoring", "Analytics"],
    featured: false,
    lastEdited: "3 days ago",
  },
  {
    id: 11,
    source: "SHARED",
    accentColor: "#FF6B6B",
    name: "Category Captain Audit",
    type: "Category Mgmt",
    typeColor: "rgba(255,107,107,0.15)",
    typeText: "#FF6B6B",
    description: "Shared by Sales Ops team. Evaluates category captaincy performance — shelf leadership, competition, and shopper flow.",
    stats: { tasks: 156, success: "90%", outlets: "Supermarkets" },
    tags: ["Category", "Leadership", "Shared"],
    featured: false,
    sharedBy: "Sales Ops",
  },
  {
    id: 12,
    source: "SHARED",
    accentColor: "#34D399",
    name: "Q4 Push Survey",
    type: "Seasonal Push",
    typeColor: "rgba(52,211,153,0.15)",
    typeText: "#34D399",
    description: "Q4 volume push survey shared by regional manager. Tracks in-store execution KPIs for year-end targets.",
    stats: { tasks: 88, success: "93%", outlets: "All A-tier" },
    tags: ["Q4", "Push", "KPI"],
    featured: false,
    sharedBy: "Regional Manager",
  },
];

const SOURCE_LABELS = {
  SYSTEM: "SYSTEM",
  MY: "MY TEMPLATE",
  SHARED: "SHARED",
};
const SOURCE_COLORS = {
  SYSTEM: { bg: "rgba(0,201,167,0.12)", text: C.teal },
  MY:     { bg: "rgba(10,132,255,0.12)", text: "#0A84FF" },
  SHARED: { bg: "rgba(255,181,71,0.12)", text: C.warning },
};

const AI_SUGGESTIONS = [
  { id: "s1", text: "Shelf compliance drop in North region", targetId: 1 },
  { id: "s2", text: "3 new competitor SKUs detected", targetId: 2 },
  { id: "s3", text: "Cooler temperature alerts in 12 outlets", targetId: 4 },
  { id: "s4", text: "Ramadan season starting in 3 weeks", targetId: 8 },
  { id: "s5", text: "OOS spikes in key GT accounts", targetId: 6 },
];

const SORT_OPTIONS = [
  { value: "popular", label: "Most Popular" },
  { value: "recent",  label: "Recently Updated" },
  { value: "name",    label: "Name A–Z" },
  { value: "success", label: "Highest Success Rate" },
];

// ─── GridIcon ─────────────────────────────────────────────────────────────────
function GridIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke={C.teal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/>
      <rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/>
      <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  );
}

// ─── TemplateCard ─────────────────────────────────────────────────────────────
function TemplateCard({
  tpl, isHighlighted, onUse, onDuplicate, onPreview,
  previewOpen, openMenuId, setOpenMenuId,
}) {
  const [hovered, setHovered] = useState(false);
  const menuRef = useRef(null);
  const isMenuOpen = openMenuId === tpl.id;

  const srcStyle = SOURCE_COLORS[tpl.source] || SOURCE_COLORS.SYSTEM;

  const menuItems = tpl.source === "SYSTEM"
    ? ["Preview", "Duplicate", "Use template"]
    : tpl.source === "MY"
    ? ["Preview", "Edit", "Duplicate", "Delete"]
    : ["Preview", "Duplicate", "Use template"];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: C.card,
        borderRadius: 14,
        border: `1px solid ${isHighlighted ? C.teal : hovered ? "rgba(0,201,167,0.35)" : C.cardBorder}`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        transition: "border-color 0.2s, box-shadow 0.2s, transform 0.2s",
        boxShadow: isHighlighted
          ? `0 0 0 2px ${C.teal}, 0 0 28px rgba(0,201,167,0.25)`
          : hovered
            ? "0 4px 24px rgba(0,0,0,0.35)"
            : "none",
        transform: hovered ? "translateY(-1px)" : "none",
        position: "relative",
        animation: isHighlighted ? "highlightPulse 1.2s ease-out" : "none",
      }}
    >
      {/* Accent bar */}
      <div style={{ height: 3, background: tpl.accentColor, flexShrink: 0 }} />

      {/* Card body */}
      <div style={{ padding: "14px 16px 0", flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>

        {/* Top row: badge + overflow */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{
            background: srcStyle.bg,
            color: srcStyle.text,
            fontSize: 9.5,
            fontWeight: 800,
            letterSpacing: "0.06em",
            padding: "3px 8px",
            borderRadius: 5,
            textTransform: "uppercase",
          }}>
            {SOURCE_LABELS[tpl.source]}
          </div>

          {/* 3-dot menu */}
          <div style={{ position: "relative" }} ref={menuRef}>
            <button
              onClick={(e) => { e.stopPropagation(); setOpenMenuId(isMenuOpen ? null : tpl.id); }}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "4px 6px",
                borderRadius: 6,
                color: C.textTertiary,
                display: "flex",
                alignItems: "center",
                transition: "background 0.15s, color 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.background = C.overlay7; e.currentTarget.style.color = C.textPrimary; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = C.textTertiary; }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/>
              </svg>
            </button>
            {isMenuOpen && (
              <div style={{
                position: "absolute",
                top: "calc(100% + 4px)",
                right: 0,
                background: "#1C2A3A",
                border: `1px solid ${C.cardBorder}`,
                borderRadius: 10,
                minWidth: 150,
                boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
                zIndex: 100,
                overflow: "hidden",
                animation: "scaleIn 0.15s ease",
              }}>
                {menuItems.map((item) => (
                  <div
                    key={item}
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId(null);
                      if (item === "Use template") onUse(tpl);
                      else if (item === "Preview") onPreview(tpl.id);
                      else if (item === "Duplicate") onDuplicate(tpl);
                    }}
                    style={{
                      padding: "9px 14px",
                      fontSize: 13,
                      color: item === "Delete" ? C.alert : C.textPrimary,
                      cursor: "pointer",
                      transition: "background 0.12s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = C.overlay6}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    {item}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Name + type */}
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em", marginBottom: 5 }}>
            {tpl.name}
          </div>
          <span style={{
            background: tpl.typeColor,
            color: tpl.typeText,
            fontSize: 10.5,
            fontWeight: 700,
            padding: "2px 8px",
            borderRadius: 5,
            letterSpacing: "0.02em",
          }}>
            {tpl.type}
          </span>
        </div>

        {/* Description */}
        <div style={{
          fontSize: 12.5,
          color: C.textSecondary,
          lineHeight: 1.55,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {tpl.description}
        </div>

        {/* Stats */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <StatChip icon="tasks" label={`${tpl.stats.tasks.toLocaleString()} tasks run`} />
          <StatChip icon="check" label={`${tpl.stats.success} success`} color={C.success} />
          <StatChip icon="outlets" label={tpl.stats.outlets} />
        </div>

        {/* Footer meta (shared by / last edited) */}
        {(tpl.sharedBy || tpl.lastEdited) && (
          <div style={{ fontSize: 11, color: C.textTertiary, marginTop: -2 }}>
            {tpl.sharedBy ? `Shared by ${tpl.sharedBy}` : `Edited ${tpl.lastEdited}`}
          </div>
        )}
      </div>

      {/* Inline preview expansion */}
      <div style={{
        maxHeight: previewOpen ? 220 : 0,
        overflow: "hidden",
        transition: "max-height 0.32s cubic-bezier(.22,1,.36,1)",
      }}>
        <TemplatePreview tpl={tpl} />
      </div>

      {/* Action buttons */}
      <div style={{
        display: "flex",
        gap: 8,
        padding: "12px 16px",
        borderTop: `1px solid ${C.cardBorder}`,
        marginTop: 12,
        background: "rgba(0,0,0,0.08)",
      }}>
        <button
          onClick={() => onPreview(tpl.id)}
          style={{
            flex: 1,
            padding: "7px 0",
            background: "transparent",
            border: `1px solid ${C.cardBorder}`,
            borderRadius: 8,
            color: C.textSecondary,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = C.teal; e.currentTarget.style.color = C.teal; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = C.cardBorder; e.currentTarget.style.color = C.textSecondary; }}
        >
          {previewOpen ? "Close" : "Preview"}
        </button>
        <button
          onClick={() => onDuplicate(tpl)}
          style={{
            flex: 1,
            padding: "7px 0",
            background: "transparent",
            border: `1px solid ${C.cardBorder}`,
            borderRadius: 8,
            color: C.textSecondary,
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = C.overlay20; e.currentTarget.style.color = C.textPrimary; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = C.cardBorder; e.currentTarget.style.color = C.textSecondary; }}
        >
          Duplicate
        </button>
        <button
          onClick={() => onUse(tpl)}
          style={{
            flex: 1.4,
            padding: "7px 0",
            background: C.teal,
            border: "none",
            borderRadius: 8,
            color: "#000",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            transition: "opacity 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          Use template
        </button>
      </div>
    </div>
  );
}

// ─── StatChip ─────────────────────────────────────────────────────────────────
function StatChip({ label, color }) {
  return (
    <span style={{
      fontSize: 11,
      color: color || C.textTertiary,
      display: "flex",
      alignItems: "center",
      gap: 4,
    }}>
      <span style={{
        width: 4, height: 4, borderRadius: "50%",
        background: color || C.textTertiary,
        display: "inline-block", flexShrink: 0,
      }} />
      {label}
    </span>
  );
}

// ─── TemplatePreview ──────────────────────────────────────────────────────────
function TemplatePreview({ tpl }) {
  const PREVIEW_CONFIG = {
    1: [
      { field: "Frequency",        value: "Weekly — Mondays" },
      { field: "Checks",           value: "Facings, Planogram, Stock" },
      { field: "Photo required",   value: "Yes — shelf + full aisle" },
      { field: "Est. time/outlet", value: "12–18 minutes" },
    ],
    2: [
      { field: "Survey type",      value: "Price capture + promo scan" },
      { field: "Competitor SKUs",  value: "Up to 20 per category" },
      { field: "Photo required",   value: "Yes — price tag + shelf" },
      { field: "Est. time/outlet", value: "8–12 minutes" },
    ],
    default: [
      { field: "Type",             value: tpl.type },
      { field: "Total outlets",    value: tpl.stats.outlets },
      { field: "Success rate",     value: tpl.stats.success },
      { field: "Tasks completed",  value: tpl.stats.tasks.toLocaleString() },
    ],
  };

  const rows = PREVIEW_CONFIG[tpl.id] || PREVIEW_CONFIG.default;

  return (
    <div style={{
      margin: "0 16px 12px",
      background: "rgba(0,0,0,0.2)",
      borderRadius: 10,
      padding: "12px 14px",
      border: `1px solid ${C.cardBorder}`,
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.teal, letterSpacing: "0.05em", marginBottom: 10 }}>
        TEMPLATE PREVIEW
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {rows.map((r) => (
          <div key={r.field} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, color: C.textTertiary }}>{r.field}</span>
            <span style={{ fontSize: 12, color: C.textPrimary, fontWeight: 600 }}>{r.value}</span>
          </div>
        ))}
      </div>
      {tpl.tags && (
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginTop: 10 }}>
          {tpl.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 10,
              color: C.textTertiary,
              background: C.overlay4,
              border: `1px solid ${C.subtleBorder}`,
              padding: "2px 7px",
              borderRadius: 5,
            }}>
              #{tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── DuplicateModal ────────────────────────────────────────────────────────────
function DuplicateModal({ tpl, onClose, onConfirm }) {
  const [name, setName] = useState(`Copy of ${tpl.name}`);
  const [dest, setDest] = useState("my");

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.65)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 200,
      animation: "fadeIn 0.18s ease",
    }}>
      <div style={{
        background: C.card,
        borderRadius: 16,
        border: `1px solid ${C.cardBorder}`,
        padding: "28px 28px 24px",
        width: 400,
        boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        animation: "scaleIn 0.2s cubic-bezier(.22,1,.36,1)",
      }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
              Duplicate Template
            </div>
            <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 3 }}>
              Create your own editable copy
            </div>
          </div>
          <button onClick={onClose} style={{
            background: "transparent", border: "none", cursor: "pointer",
            color: C.textTertiary, padding: 4, borderRadius: 6,
            transition: "color 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.color = C.textPrimary}
          onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        {/* Name input */}
        <label style={{ display: "block", marginBottom: 14 }}>
          <div style={{ fontSize: 12, color: C.textTertiary, fontWeight: 600, marginBottom: 6 }}>
            Template name
          </div>
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            style={{
              width: "100%",
              background: C.overlay4,
              border: `1px solid ${C.cardBorder}`,
              borderRadius: 9,
              color: C.textPrimary,
              fontSize: 13.5,
              padding: "10px 12px",
              outline: "none",
              boxSizing: "border-box",
              transition: "border-color 0.15s",
            }}
            onFocus={e => e.target.style.borderColor = C.teal}
            onBlur={e => e.target.style.borderColor = C.cardBorder}
          />
        </label>

        {/* Save to */}
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 12, color: C.textTertiary, fontWeight: 600, marginBottom: 8 }}>
            Save to
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {[
              { val: "my",   label: "My Templates", sub: "Private to you" },
              { val: "team", label: "Shared Templates", sub: "Visible to your team" },
            ].map(opt => (
              <div
                key={opt.val}
                onClick={() => setDest(opt.val)}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px",
                  borderRadius: 9,
                  border: `1px solid ${dest === opt.val ? C.teal : C.cardBorder}`,
                  background: dest === opt.val ? "rgba(0,201,167,0.06)" : "transparent",
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                <div style={{
                  width: 16, height: 16, borderRadius: "50%",
                  border: `2px solid ${dest === opt.val ? C.teal : C.subtleBorder}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0, transition: "border-color 0.15s",
                }}>
                  {dest === opt.val && <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.teal }} />}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{opt.label}</div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>{opt.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "10px 0", background: "transparent",
            border: `1px solid ${C.cardBorder}`, borderRadius: 9,
            color: C.textSecondary, fontSize: 13.5, fontWeight: 600,
            cursor: "pointer", transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = C.overlay20; e.currentTarget.style.color = C.textPrimary; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = C.cardBorder; e.currentTarget.style.color = C.textSecondary; }}>
            Cancel
          </button>
          <button onClick={() => { if (name.trim()) onConfirm(name.trim(), dest); }} style={{
            flex: 1.5, padding: "10px 0", background: C.teal,
            border: "none", borderRadius: 9,
            color: "#000", fontSize: 13.5, fontWeight: 700,
            cursor: "pointer", transition: "opacity 0.15s",
            opacity: name.trim() ? 1 : 0.5,
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = name.trim() ? "0.85" : "0.5"}
          onMouseLeave={e => e.currentTarget.style.opacity = name.trim() ? "1" : "0.5"}>
            Duplicate
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
function EmptyState({ query, onCreateTemplate }) {
  return (
    <div style={{
      gridColumn: "1 / -1",
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: "64px 24px",
      animation: "fadeInUp 0.4s ease both",
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: "rgba(0,201,167,0.06)",
        border: `1px solid rgba(0,201,167,0.15)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 16,
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
          stroke={C.teal} strokeWidth="1.5" strokeLinecap="round">
          <path d="M9 13h6M9 17h3M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/>
          <path d="M14 3v6h6"/>
        </svg>
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, marginBottom: 6 }}>
        {query ? "No templates match your search" : "No templates here yet"}
      </div>
      <div style={{ fontSize: 13, color: C.textTertiary, textAlign: "center", maxWidth: 320, lineHeight: 1.55, marginBottom: 20 }}>
        {query
          ? `Try a different search term, or browse all templates.`
          : `You haven't created any templates yet. Start from scratch or duplicate a system template.`}
      </div>
      <button
        onClick={onCreateTemplate}
        style={{
          padding: "9px 20px",
          background: "rgba(0,201,167,0.1)",
          border: `1px solid rgba(0,201,167,0.3)`,
          borderRadius: 9,
          color: C.teal,
          fontSize: 13,
          fontWeight: 700,
          cursor: "pointer",
          transition: "all 0.15s",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,201,167,0.18)"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,201,167,0.1)"; }}
      >
        + Create template
      </button>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24,
      display: "flex", flexDirection: "column", gap: 8,
      zIndex: 300,
    }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: "#1C2A3A",
          border: `1px solid ${t.type === "success" ? "rgba(0,201,167,0.35)" : C.cardBorder}`,
          borderRadius: 10,
          padding: "11px 16px",
          display: "flex", alignItems: "center", gap: 10,
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
          animation: "fadeInUp 0.25s ease both",
          minWidth: 240, maxWidth: 320,
        }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
            background: t.type === "success" ? C.success : C.warning,
          }} />
          <span style={{ fontSize: 13, color: C.textPrimary, flex: 1 }}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function TemplatesLibrary() {
  const navigate = useNavigate();

  // ── State ──────────────────────────────────────────────────────────────────
  const [search, setSearch]               = useState("");
  const [activeTab, setActiveTab]         = useState("all");
  const [sortBy, setSortBy]               = useState("popular");
  const [sortOpen, setSortOpen]           = useState(false);
  const [previewIds, setPreviewIds]       = useState(new Set());
  const [openMenuId, setOpenMenuId]       = useState(null);
  const [duplicateTarget, setDuplicateTarget] = useState(null);
  const [highlightId, setHighlightId]     = useState(null);
  const [toasts, setToasts]               = useState([]);
  const toastIdRef                        = useRef(0);
  const cardRefs                          = useRef({});

  // ── Toast helper ──────────────────────────────────────────────────────────
  const addToast = useCallback((message, type = "success") => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  // ── Derived data ──────────────────────────────────────────────────────────
  const filteredByTab = useMemo(() => {
    if (activeTab === "all")    return TEMPLATES_DATA;
    if (activeTab === "system") return TEMPLATES_DATA.filter(t => t.source === "SYSTEM");
    if (activeTab === "my")     return TEMPLATES_DATA.filter(t => t.source === "MY");
    if (activeTab === "shared") return TEMPLATES_DATA.filter(t => t.source === "SHARED");
    return TEMPLATES_DATA;
  }, [activeTab]);

  const filteredBySearch = useMemo(() => {
    if (!search.trim()) return filteredByTab;
    const q = search.toLowerCase();
    return filteredByTab.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.type.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.tags?.some(tag => tag.toLowerCase().includes(q))
    );
  }, [filteredByTab, search]);

  const sorted = useMemo(() => {
    const arr = [...filteredBySearch];
    if (sortBy === "name")    return arr.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === "success") return arr.sort((a, b) => parseInt(b.stats.success) - parseInt(a.stats.success));
    if (sortBy === "recent")  return arr.sort((a, b) => (a.lastEdited ? -1 : 1));
    return arr; // popular — original order
  }, [filteredBySearch, sortBy]);

  // ── Tab counts ─────────────────────────────────────────────────────────────
  const TABS = [
    { key: "all",    label: "All",            count: TEMPLATES_DATA.length },
    { key: "system", label: "System",         count: TEMPLATES_DATA.filter(t => t.source === "SYSTEM").length },
    { key: "my",     label: "My Templates",   count: TEMPLATES_DATA.filter(t => t.source === "MY").length },
    { key: "shared", label: "Shared",         count: TEMPLATES_DATA.filter(t => t.source === "SHARED").length },
  ];

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleUse = useCallback((tpl) => {
    navigate("/create", { state: { fromTemplate: tpl.name } });
    addToast(`Using "${tpl.name}"`, "success");
  }, [navigate, addToast]);

  const handleDuplicate = useCallback((tpl) => {
    setOpenMenuId(null);
    setDuplicateTarget(tpl);
  }, []);

  const handleDuplicateConfirm = useCallback((newName) => {
    setDuplicateTarget(null);
    addToast(`"${newName}" added to My Templates`, "success");
  }, [addToast]);

  const handlePreview = useCallback((id) => {
    setPreviewIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSuggestionClick = useCallback((targetId) => {
    // Switch to the correct tab
    const tpl = TEMPLATES_DATA.find(t => t.id === targetId);
    if (!tpl) return;
    if (tpl.source === "MY") setActiveTab("my");
    else if (tpl.source === "SHARED") setActiveTab("shared");
    else setActiveTab("system");
    setSearch("");

    // Highlight and scroll
    setHighlightId(targetId);
    setTimeout(() => {
      const el = cardRefs.current[targetId];
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
    setTimeout(() => setHighlightId(null), 2800);
  }, []);

  // Close menus on outside click
  const handleContainerClick = useCallback(() => {
    setOpenMenuId(null);
    setSortOpen(false);
  }, []);

  return (
    <div
      onClick={handleContainerClick}
      style={{
        display: "flex",
        height: "100vh",
        background: C.bg,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        overflow: "hidden",
      }}
    >
      <style>{KEYFRAMES + `
        @keyframes highlightPulse {
          0%   { box-shadow: 0 0 0 0 rgba(0,201,167,0); }
          30%  { box-shadow: 0 0 0 4px rgba(0,201,167,0.4), 0 0 40px rgba(0,201,167,0.2); }
          100% { box-shadow: 0 0 0 2px ${C.teal}, 0 0 28px rgba(0,201,167,0.25); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.94); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <Sidebar activeItem="templates" />

      {/* ── Main Content ────────────────────────────────────────────────────── */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}>

        {/* ── Breadcrumb bar ──────────────────────────────────────────────── */}
        <div style={{
          flexShrink:   0,
          padding:      "14px 28px",
          borderBottom: `1px solid ${C.cardBorder}`,
          background:   C.card,
          display:      "flex",
          alignItems:   "center",
          gap:          6,
        }}>
          <span style={{ fontSize: 13, color: C.textTertiary, fontWeight: 500 }}>Workspace</span>
          <span style={{ fontSize: 13, color: C.textTertiary }}>/</span>
          <span style={{ fontSize: 13, color: C.textPrimary,  fontWeight: 600 }}>Templates</span>
        </div>

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div style={{
          padding: "22px 28px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <GridIcon />
            <span style={{
              fontSize: 22,
              fontWeight: 800,
              color: C.textPrimary,
              letterSpacing: "-0.03em",
            }}>
              Templates
            </span>
          </div>

          <button
            onClick={() => addToast("Template builder coming soon!", "info")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "9px 16px",
              background: "transparent",
              border: `1px solid ${C.cardBorder}`,
              borderRadius: 10,
              color: C.textPrimary,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.teal; e.currentTarget.style.color = C.teal; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.cardBorder; e.currentTarget.style.color = C.textPrimary; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Create template
          </button>
        </div>

        {/* ── Search + Filter + Sort ──────────────────────────────────────── */}
        <div style={{
          padding: "16px 28px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
          flexWrap: "wrap",
        }}>
          {/* Search */}
          <div style={{ position: "relative", width: 380 }}>
            <div style={{
              position: "absolute", left: 11, top: "50%",
              transform: "translateY(-50%)", pointerEvents: "none",
              color: C.textTertiary,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
            <input
              placeholder="Search templates..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%",
                background: C.card,
                border: `1px solid ${C.cardBorder}`,
                borderRadius: 10,
                color: C.textPrimary,
                fontSize: 13.5,
                padding: "9px 12px 9px 34px",
                outline: "none",
                boxSizing: "border-box",
                transition: "border-color 0.15s",
              }}
              onFocus={e => e.target.style.borderColor = C.teal}
              onBlur={e => e.target.style.borderColor = C.cardBorder}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{
                  position: "absolute", right: 10, top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent", border: "none",
                  color: C.textTertiary, cursor: "pointer", padding: 2,
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            )}
          </div>

          {/* Filter tabs */}
          <div style={{ display: "flex", gap: 4 }}>
            {TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 9,
                  border: `1px solid ${activeTab === tab.key ? C.teal : C.cardBorder}`,
                  background: activeTab === tab.key ? "rgba(0,201,167,0.1)" : "transparent",
                  color: activeTab === tab.key ? C.teal : C.textSecondary,
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.15s",
                  display: "flex", alignItems: "center", gap: 6,
                }}
              >
                {tab.label}
                <span style={{
                  background: activeTab === tab.key ? "rgba(0,201,167,0.2)" : C.overlay6,
                  color: activeTab === tab.key ? C.teal : C.textTertiary,
                  fontSize: 10.5, fontWeight: 700,
                  padding: "1px 6px", borderRadius: 5,
                }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Sort dropdown */}
          <div style={{ position: "relative" }} onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setSortOpen(!sortOpen)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 12px",
                background: C.card,
                border: `1px solid ${sortOpen ? C.teal : C.cardBorder}`,
                borderRadius: 9,
                color: C.textPrimary,
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                transition: "all 0.15s",
                whiteSpace: "nowrap",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 6h18M7 12h10M11 18h2"/>
              </svg>
              {SORT_OPTIONS.find(s => s.value === sortBy)?.label}
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
                style={{ transition: "transform 0.15s", transform: sortOpen ? "rotate(180deg)" : "none" }}>
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>
            {sortOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 5px)", right: 0,
                background: "#1C2A3A",
                border: `1px solid ${C.cardBorder}`,
                borderRadius: 10,
                minWidth: 180,
                boxShadow: "0 8px 32px rgba(0,0,0,0.45)",
                zIndex: 100,
                overflow: "hidden",
                animation: "scaleIn 0.15s ease",
              }}>
                {SORT_OPTIONS.map(opt => (
                  <div
                    key={opt.value}
                    onClick={() => { setSortBy(opt.value); setSortOpen(false); }}
                    style={{
                      padding: "9px 14px",
                      fontSize: 13,
                      color: sortBy === opt.value ? C.teal : C.textPrimary,
                      cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      transition: "background 0.12s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = C.overlay6}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    {opt.label}
                    {sortBy === opt.value && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                        stroke={C.teal} strokeWidth="2.5" strokeLinecap="round">
                        <path d="M20 6L9 17l-5-5"/>
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Cards grid (scrollable) ──────────────────────────────────────── */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "4px 28px 0",
        }}>

          {/* Result count */}
          <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 14 }}>
            {sorted.length === 0
              ? ""
              : `${sorted.length} template${sorted.length !== 1 ? "s" : ""}${search ? ` matching "${search}"` : ""}`
            }
          </div>

          {sorted.length === 0 ? (
            <EmptyState
              query={search}
              onCreateTemplate={() => addToast("Template builder coming soon!", "info")}
            />
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 16,
              paddingBottom: 24,
            }}>
              {sorted.map(tpl => (
                <div key={tpl.id} ref={el => cardRefs.current[tpl.id] = el}>
                  <TemplateCard
                    tpl={tpl}
                    isHighlighted={highlightId === tpl.id}
                    onUse={handleUse}
                    onDuplicate={handleDuplicate}
                    onPreview={handlePreview}
                    previewOpen={previewIds.has(tpl.id)}
                    openMenuId={openMenuId}
                    setOpenMenuId={setOpenMenuId}
                  />
                </div>
              ))}
            </div>
          )}

          {/* ── AI Suggestion Pills ─────────────────────────────────────── */}
          <div style={{
            paddingBottom: 28,
            marginTop: sorted.length === 0 ? 0 : 8,
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}>
              <div style={{
                width: 7, height: 7, borderRadius: "50%",
                background: C.teal,
                animation: "pulseDot 2s ease-in-out infinite",
              }} />
              <span style={{ fontSize: 11.5, fontWeight: 700, color: C.teal, letterSpacing: "0.04em" }}>
                AI INSIGHTS
              </span>
              <div style={{ flex: 1, height: 1, background: C.cardBorder, opacity: 0.5 }} />
            </div>
            <div style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
            }}>
              {AI_SUGGESTIONS.map(s => (
                <button
                  key={s.id}
                  onClick={() => handleSuggestionClick(s.targetId)}
                  style={{
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "7px 13px",
                    background: "rgba(0,201,167,0.07)",
                    border: "1px solid rgba(0,201,167,0.2)",
                    borderRadius: 20,
                    color: C.textSecondary,
                    fontSize: 12.5,
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(0,201,167,0.14)";
                    e.currentTarget.style.borderColor = "rgba(0,201,167,0.4)";
                    e.currentTarget.style.color = C.textPrimary;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(0,201,167,0.07)";
                    e.currentTarget.style.borderColor = "rgba(0,201,167,0.2)";
                    e.currentTarget.style.color = C.textSecondary;
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1l1.5 4.5L14 7l-4.5 1.5L8 13l-1.5-4.5L2 7l4.5-1.5L8 1z"
                      stroke={C.teal} strokeWidth="1.4" strokeLinejoin="round" />
                  </svg>
                  {s.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals & Overlays ─────────────────────────────────────────────── */}
      {duplicateTarget && (
        <DuplicateModal
          tpl={duplicateTarget}
          onClose={() => setDuplicateTarget(null)}
          onConfirm={handleDuplicateConfirm}
        />
      )}

      <Toast toasts={toasts} />
    </div>
  );
}
