import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import { OUTLETS } from "../data/seed";

const REGIONS = ["NCR", "South", "West", "East"];
const TIERS   = ["Platinum", "Gold", "Silver", "Bronze"];

const TIER_COLORS = {
  Platinum: "#E5E7EB",
  Gold:     "#F59E0B",
  Silver:   "#9CA3AF",
  Bronze:   "#B45309",
};

export default function OutletsList() {
  const navigate = useNavigate();
  const [query, setQuery]   = useState("");
  const [region, setRegion] = useState("All");
  const [tier, setTier]     = useState("All");

  const filtered = useMemo(() => {
    return OUTLETS.filter((o) => {
      if (region !== "All" && o.region !== region) return false;
      if (tier !== "All" && o.tier !== tier) return false;
      if (query) {
        const q = query.toLowerCase();
        if (!(`${o.name} ${o.code} ${o.city}`.toLowerCase().includes(q))) return false;
      }
      return true;
    });
  }, [query, region, tier]);

  return (
    <AppShell
      activeItem="outlets"
      title="Outlets"
      subtitle={`${OUTLETS.length} outlets on your roster`}
      right={
        <button
          onClick={() => alert("Bulk import and edit arrives in Day 15.")}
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
          + Import CSV
        </button>
      }
    >
      {/* ── Filter bar ───────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          flexWrap: "wrap",
          marginBottom: 14,
        }}
      >
        <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 340 }}>
          <svg
            width="14" height="14" viewBox="0 0 16 16" fill="none"
            style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.textTertiary }}
          >
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, code, city..."
            style={{
              width: "100%",
              padding: "10px 12px 10px 34px",
              borderRadius: 10,
              background: C.overlay3,
              border: `1px solid ${C.cardBorder}`,
              color: C.textPrimary,
              fontSize: 13,
              outline: "none",
            }}
          />
        </div>
        <Chips label="Region" options={["All", ...REGIONS]} value={region} onChange={setRegion} />
        <Chips label="Tier"   options={["All", ...TIERS]}   value={tier}   onChange={setTier}   />
        <div style={{ marginLeft: "auto", fontSize: 12.5, color: C.textTertiary }}>
          {filtered.length} shown
        </div>
      </div>

      {/* ── Outlet table ─────────────────────────────────────────────── */}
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
            gridTemplateColumns: "2.2fr 1fr 1.2fr 0.9fr 1fr",
            gap: 14,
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
          <div>Channel</div>
          <div>Tier</div>
          <div>Last audit</div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: "36px 20px", textAlign: "center", fontSize: 13, color: C.textTertiary }}>
            No outlets match those filters.
          </div>
        ) : (
          filtered.map((o) => (
            <div
              key={o.id}
              onClick={() => navigate(`/outlets/${o.id}`)}
              style={{
                display: "grid",
                gridTemplateColumns: "2.2fr 1fr 1.2fr 0.9fr 1fr",
                gap: 14,
                padding: "12px 20px",
                alignItems: "center",
                borderBottom: `1px solid ${C.cardBorder}`,
                cursor: "pointer",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = C.overlay3)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {o.name}
                </div>
                <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 2 }}>
                  {o.code} · {o.city}
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: C.textSecondary }}>{o.region}</div>
              <div style={{ fontSize: 12.5, color: C.textSecondary }}>{o.channel}</div>
              <div>
                <span style={{
                  display: "inline-flex",
                  padding: "2px 8px", borderRadius: 6,
                  background: `${TIER_COLORS[o.tier]}22`,
                  color: TIER_COLORS[o.tier],
                  fontSize: 11, fontWeight: 700, letterSpacing: "0.02em",
                }}>
                  {o.tier}
                </span>
              </div>
              <div style={{ fontSize: 12, color: C.textTertiary }}>{o.lastAudit}</div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}

function Chips({ label, options, value, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", color: C.textTertiary, textTransform: "uppercase", marginRight: 2 }}>
        {label}
      </span>
      <div style={{ display: "flex", gap: 4 }}>
        {options.map((o) => {
          const active = value === o;
          return (
            <button
              key={o}
              onClick={() => onChange(o)}
              style={{
                padding: "6px 11px",
                borderRadius: 7,
                background: active ? "rgba(0,201,167,0.14)" : "transparent",
                border: `1px solid ${active ? C.teal : C.cardBorder}`,
                color: active ? C.teal : C.textSecondary,
                fontSize: 11.5, fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
