import { useState, useMemo } from "react";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import {
  OUTLETS, PRODUCTS, COMPETITORS, CATEGORIES, BRANDS,
  OUTLET_METRICS, aggregateMetrics, skuOosSummary,
  WEEKLY_TRENDS, OOS_BY_CATEGORY, SOS_TREND, AI_METRICS,
  TASKS, computeStats,
} from "../data/seed";

// ═════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═════════════════════════════════════════════════════════════════════════════
const REGIONS  = ["All", "NCR", "South", "West", "East"];
const CHANNELS = ["All", "GT Kirana", "GT Grocery", "MT Supermarket", "MT Hyper"];
const TIERS    = ["All", "Platinum", "Gold", "Silver", "Bronze"];

const TABS = [
  { key: "summary",      label: "Executive Summary" },
  { key: "availability", label: "Availability" },
  { key: "shelf",        label: "Shelf & POSM" },
  { key: "competitor",   label: "Competitor Intel" },
  { key: "ai",           label: "AI Actions" },
];

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export default function Insights() {
  const [tab, setTab] = useState("summary");
  const [region, setRegion]   = useState("All");
  const [channel, setChannel] = useState("All");
  const [tier, setTier]       = useState("All");

  // Filter outlets
  const filtered = useMemo(() => {
    const ids = new Set();
    OUTLETS.forEach(o => {
      if (region  !== "All" && o.region  !== region)  return;
      if (channel !== "All" && o.channel !== channel) return;
      if (tier    !== "All" && o.tier    !== tier)    return;
      ids.add(o.id);
    });
    return OUTLET_METRICS.filter(m => ids.has(m.outletId));
  }, [region, channel, tier]);

  const agg      = useMemo(() => aggregateMetrics(filtered), [filtered]);
  const skuData  = useMemo(() => skuOosSummary(filtered), [filtered]);
  const isFiltered = region !== "All" || channel !== "All" || tier !== "All";

  // Map outletId -> outlet object for lookups
  const outletMap = useMemo(() => {
    const m = {};
    OUTLETS.forEach(o => { m[o.id] = o; });
    return m;
  }, []);

  return (
    <AppShell
      activeItem="insights"
      title="Insights"
      subtitle="Actionable field execution intelligence"
    >
      {/* ── Filter bar ──────────────────────────────────────────────── */}
      <div style={{
        display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center",
      }}>
        <FilterSelect label="Region"  value={region}  options={REGIONS}  onChange={setRegion} />
        <FilterSelect label="Channel" value={channel} options={CHANNELS} onChange={setChannel} />
        <FilterSelect label="Tier"    value={tier}    options={TIERS}    onChange={setTier} />
        {isFiltered && (
          <button
            onClick={() => { setRegion("All"); setChannel("All"); setTier("All"); }}
            style={{
              background: "rgba(255,92,92,0.1)", border: `1px solid rgba(255,92,92,0.3)`,
              borderRadius: 8, padding: "6px 12px", color: "#FF5C5C",
              fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}
          >
            Clear filters
          </button>
        )}
        <div style={{ marginLeft: "auto", fontSize: 12, color: C.textTertiary }}>
          Showing <span style={{ color: C.textPrimary, fontWeight: 700 }}>{filtered.length}</span> of {OUTLETS.length} outlets
        </div>
      </div>

      {/* ── Tab bar ─────────────────────────────────────────────────── */}
      <div style={{
        display: "flex", gap: 2, marginBottom: 20,
        borderBottom: `1px solid ${C.cardBorder}`,
        overflowX: "auto",
      }}>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "10px 18px", background: "transparent", border: "none",
              borderBottom: `2px solid ${tab === t.key ? C.teal : "transparent"}`,
              color: tab === t.key ? C.teal : C.textSecondary,
              fontSize: 13, fontWeight: 600, cursor: "pointer", marginBottom: -1,
              whiteSpace: "nowrap",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Tab content ─────────────────────────────────────────────── */}
      {!agg && <EmptyState />}
      {agg && tab === "summary"      && <SummaryTab agg={agg} filtered={filtered} outletMap={outletMap} skuData={skuData} />}
      {agg && tab === "availability" && <AvailabilityTab agg={agg} filtered={filtered} outletMap={outletMap} skuData={skuData} />}
      {agg && tab === "shelf"        && <ShelfPosmTab agg={agg} filtered={filtered} outletMap={outletMap} />}
      {agg && tab === "competitor"   && <CompetitorTab agg={agg} filtered={filtered} outletMap={outletMap} />}
      {agg && tab === "ai"           && <AiTab />}
    </AppShell>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// EXECUTIVE SUMMARY TAB
// ═════════════════════════════════════════════════════════════════════════════
function SummaryTab({ agg, filtered, outletMap, skuData }) {
  // Generate alerts from actual data
  const alerts = useMemo(() => {
    const items = [];

    // High OOS outlets
    const highOos = filtered.filter(m => m.oosRate > 20);
    if (highOos.length > 0) {
      const rev = highOos.reduce((a, m) => a + m.revenueAtRisk, 0);
      items.push({
        severity: "critical",
        text: `${highOos.length} stores have OOS rate above 20%`,
        metric: `₹${fmtLakh(rev)} revenue at risk/mo`,
        action: "Prioritize restocking",
      });
    }

    // Low Perfect Store scores
    const lowPerfect = filtered.filter(m => m.perfectScore < 55);
    if (lowPerfect.length > 0) {
      items.push({
        severity: "critical",
        text: `${lowPerfect.length} stores below 55% Perfect Store score`,
        metric: `Avg score: ${Math.round(lowPerfect.reduce((a, m) => a + m.perfectScore, 0) / lowPerfect.length)}%`,
        action: "Schedule immediate audits",
      });
    }

    // Competitor winning
    const compWin = filtered.filter(m => m.compShare > m.ownShare);
    if (compWin.length > 0) {
      items.push({
        severity: "warning",
        text: `Competitors have more shelf space in ${compWin.length} stores`,
        metric: `Avg own: ${Math.round(compWin.reduce((a, m) => a + m.ownShare, 0) / compWin.length)}% vs comp: ${Math.round(compWin.reduce((a, m) => a + m.compShare, 0) / compWin.length)}%`,
        action: "Deploy counter-POSM",
      });
    }

    // POSM missing
    if (agg.posmMissing > 0) {
      items.push({
        severity: "warning",
        text: `${agg.posmMissing} POSM units missing across stores`,
        metric: `${agg.posmDamaged} additional damaged`,
        action: "Dispatch replacements",
      });
    }

    // Top OOS SKU
    if (skuData.length > 0) {
      const top = skuData[0];
      items.push({
        severity: "info",
        text: `${top.name} is most frequently out of stock`,
        metric: `OOS at ${top.oosRate}% of stores (${top.oosOutlets} outlets)`,
        action: "Review supply chain",
      });
    }

    return items.slice(0, 5);
  }, [filtered, agg, skuData]);

  // Perfect Store breakdown
  const perfectBreakdown = useMemo(() => {
    if (!filtered.length) return [];
    const avg = (k) => Math.round(filtered.reduce((a, m) => a + m[k], 0) / filtered.length);
    return [
      { label: "Availability",  value: 100 - avg("oosRate"),      weight: "30%", color: C.teal },
      { label: "Shelf share",   value: avg("ownShare"),            weight: "20%", color: "#0A84FF" },
      { label: "POSM health",   value: agg.posmTarget > 0 ? Math.round((agg.posmVerified / agg.posmTarget) * 100) : 0, weight: "25%", color: "#FFB547" },
      { label: "Planogram",     value: avg("planogramScore"),      weight: "25%", color: "#A78BFA" },
    ];
  }, [filtered, agg]);

  // Region breakdown
  const byRegion = useMemo(() => {
    const groups = {};
    filtered.forEach(m => {
      const o = outletMap[m.outletId];
      if (!o) return;
      if (!groups[o.region]) groups[o.region] = [];
      groups[o.region].push(m);
    });
    return Object.entries(groups).map(([region, arr]) => ({
      region,
      count: arr.length,
      perfect: Math.round(arr.reduce((a, m) => a + m.perfectScore, 0) / arr.length),
      revAtRisk: arr.reduce((a, m) => a + m.revenueAtRisk, 0),
    })).sort((a, b) => b.perfect - a.perfect);
  }, [filtered, outletMap]);

  return (
    <>
      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 18 }}>
        <KpiCard label="Revenue at risk" value={`₹${fmtLakh(agg.totalRevAtRisk)}`} sub="per month" accent="#FF5C5C" />
        <KpiCard label="Perfect Store" value={`${agg.avgPerfect}%`} sub="weighted score" accent={agg.avgPerfect >= 70 ? C.teal : C.warning} />
        <KpiCard label="OOS rate" value={`${agg.avgOosRate}%`} sub={`${filtered.length} outlets`} accent={agg.avgOosRate <= 10 ? C.teal : C.alert} />
        <KpiCard label="MSL compliance" value={`${agg.avgMsl}%`} sub="must-stock list" accent={agg.avgMsl >= 80 ? C.teal : C.warning} />
        <KpiCard label="Own shelf share" value={`${agg.avgOwnShare}%`} sub={`vs ${agg.avgCompShare}% comp`} accent={agg.avgOwnShare > agg.avgCompShare ? C.teal : "#FF5C5C"} />
      </div>

      {/* Row: Perfect Store breakdown + Region performance */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card title="Perfect Store score breakdown">
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
            <ScoreRing value={agg.avgPerfect} size={80} />
            <div>
              <div style={{ fontSize: 11, color: C.textTertiary, marginBottom: 4 }}>COMPOSITE SCORE</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: C.textPrimary }}>{agg.avgPerfect}%</div>
            </div>
          </div>
          {perfectBreakdown.map(b => (
            <div key={b.label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 95, fontSize: 12, color: C.textSecondary }}>{b.label}</div>
              <div style={{ flex: 1, height: 8, borderRadius: 4, background: C.overlay6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${b.value}%`, background: b.color, borderRadius: 4, transition: "width 0.4s" }} />
              </div>
              <div style={{ width: 40, fontSize: 13, fontWeight: 700, color: b.color, textAlign: "right" }}>{b.value}%</div>
              <div style={{ width: 30, fontSize: 10, color: C.textTertiary }}>{b.weight}</div>
            </div>
          ))}
        </Card>

        <Card title="Performance by region">
          {byRegion.map(r => (
            <div key={r.region} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
              borderBottom: `1px solid ${C.cardBorder}`,
            }}>
              <div style={{ width: 50, fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{r.region}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <div style={{ flex: 1, height: 7, borderRadius: 4, background: C.overlay6, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${r.perfect}%`, background: r.perfect >= 70 ? C.teal : C.warning, borderRadius: 4 }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: r.perfect >= 70 ? C.teal : C.warning, width: 36 }}>{r.perfect}%</span>
                </div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>{r.count} outlets  ·  ₹{fmtLakh(r.revAtRisk)} at risk</div>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Row: Revenue at risk trend + Audit completion */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card title="Revenue at risk trend (weekly)">
          <TrendLineChart
            data={WEEKLY_TRENDS.map(w => ({ label: w.week.replace("W",""), value: Math.round(w.revAtRisk / 100000) }))}
            suffix="L" prefix="₹"
            color="#FF5C5C"
            height={90}
          />
        </Card>
        <Card title="Audit completion rate">
          <TrendLineChart
            data={WEEKLY_TRENDS.map(w => ({ label: w.week.replace("W",""), value: Math.round((w.auditsCompleted / w.auditsTotal) * 100) }))}
            suffix="%"
            color="#0A84FF"
            height={90}
          />
        </Card>
      </div>

      {/* Action alerts */}
      <Card title="Action alerts">
        {alerts.length === 0 && <div style={{ padding: 20, textAlign: "center", color: C.textTertiary, fontSize: 13 }}>No alerts for current filter</div>}
        {alerts.map((a, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0",
            borderBottom: i < alerts.length - 1 ? `1px solid ${C.cardBorder}` : "none",
          }}>
            <SeverityDot severity={a.severity} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, marginBottom: 2 }}>{a.text}</div>
              <div style={{ fontSize: 12, color: C.textTertiary }}>{a.metric}</div>
            </div>
            <div style={{
              fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 6,
              background: a.severity === "critical" ? "rgba(255,92,92,0.1)" : a.severity === "warning" ? "rgba(255,181,71,0.1)" : "rgba(10,132,255,0.1)",
              color: a.severity === "critical" ? "#FF5C5C" : a.severity === "warning" ? "#FFB547" : "#0A84FF",
              whiteSpace: "nowrap",
            }}>
              {a.action}
            </div>
          </div>
        ))}
      </Card>
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// AVAILABILITY TAB
// ═════════════════════════════════════════════════════════════════════════════
function AvailabilityTab({ agg, filtered, outletMap, skuData }) {
  const topOos = skuData.slice(0, 8);
  const [skuFilter, setSkuFilter] = useState("");

  // Bottom outlets by availability
  const bottomOutlets = useMemo(() =>
    [...filtered]
      .sort((a, b) => b.oosRate - a.oosRate)
      .slice(0, 10)
      .map(m => ({ ...m, outlet: outletMap[m.outletId] })),
    [filtered, outletMap]
  );

  // OOS by category aggregation for current filter
  const oosByCat = useMemo(() => {
    const catMap = {};
    CATEGORIES.forEach(c => { catMap[c] = { total: 0, oos: 0 }; });
    filtered.forEach(m => {
      m.oosSkuIds.forEach(id => {
        const p = PRODUCTS.find(x => x.id === id);
        if (p && catMap[p.category]) {
          catMap[p.category].oos++;
        }
      });
      CATEGORIES.forEach(c => {
        catMap[c].total += PRODUCTS.filter(p => p.category === c).length;
      });
    });
    return CATEGORIES.map(c => ({
      category: c,
      oosRate: catMap[c].total > 0 ? Math.round((catMap[c].oos / catMap[c].total) * 100) : 0,
    }));
  }, [filtered]);

  const filteredSkus = skuFilter
    ? topOos.filter(s => s.name.toLowerCase().includes(skuFilter.toLowerCase()) || s.sku.toLowerCase().includes(skuFilter.toLowerCase()))
    : topOos;

  return (
    <>
      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 18 }}>
        <KpiCard label="Avg OOS rate" value={`${agg.avgOosRate}%`} sub={agg.avgOosRate <= 10 ? "On target" : "Above 10% target"} accent={agg.avgOosRate <= 10 ? C.teal : C.alert} />
        <KpiCard label="MSL compliance" value={`${agg.avgMsl}%`} sub="must-stock list" accent={agg.avgMsl >= 80 ? C.teal : C.warning} />
        <KpiCard label="Revenue at risk" value={`₹${fmtLakh(agg.totalRevAtRisk)}`} sub="monthly estimate" accent="#FF5C5C" />
        <KpiCard label="Stores audited" value={filtered.length} sub={`${filtered.filter(m => m.lastAuditDays <= 3).length} in last 3 days`} accent="#0A84FF" />
      </div>

      {/* Row: OOS by category + OOS trend */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card title="OOS rate by category">
          {oosByCat.map(c => (
            <div key={c.category} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 55, fontSize: 12.5, fontWeight: 600, color: C.textPrimary }}>{c.category}</div>
              <div style={{ flex: 1, height: 10, borderRadius: 5, background: C.overlay6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(c.oosRate, 100)}%`, background: c.oosRate > 15 ? C.alert : c.oosRate > 10 ? C.warning : C.teal, borderRadius: 5, transition: "width 0.4s" }} />
              </div>
              <div style={{ width: 40, fontSize: 13, fontWeight: 700, color: c.oosRate > 15 ? C.alert : c.oosRate > 10 ? C.warning : C.teal, textAlign: "right" }}>{c.oosRate}%</div>
            </div>
          ))}
        </Card>
        <Card title="OOS rate trend (all categories)">
          <TrendLineChart
            data={WEEKLY_TRENDS.map(w => ({ label: w.week.replace("W",""), value: w.oosRate }))}
            suffix="%"
            color={C.alert}
            height={80}
          />
          <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 6, textAlign: "center" }}>
            Target: below 10%
          </div>
        </Card>
      </div>

      {/* Top OOS SKUs table */}
      <Card title="SKUs with highest out-of-stock rate">
        <input
          placeholder="Search SKU or product name..."
          value={skuFilter}
          onChange={e => setSkuFilter(e.target.value)}
          style={{
            width: "100%", padding: "8px 12px", marginBottom: 12,
            background: C.inputBg, border: `1px solid ${C.cardBorder}`,
            borderRadius: 8, color: C.textPrimary, fontSize: 12.5, outline: "none",
          }}
        />
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["SKU", "Category", "OOS rate", "Stores affected", "Est. revenue loss/mo"].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredSkus.map((row, i) => (
              <tr key={i}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: C.textPrimary }}>{row.name}</div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>{row.sku}</div>
                </td>
                <td style={tdStyle}><CategoryBadge cat={row.category} /></td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <MiniBar value={row.oosRate} max={35} color={row.oosRate > 15 ? C.alert : C.warning} width={70} />
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: row.oosRate > 15 ? C.alert : C.warning }}>{row.oosRate}%</span>
                  </div>
                </td>
                <td style={tdStyle}><span style={{ color: C.textSecondary }}>{row.oosOutlets}</span></td>
                <td style={tdStyle}><span style={{ color: "#FF5C5C", fontWeight: 600 }}>₹{fmtK(row.monthlyImpact)}</span></td>
              </tr>
            ))}
            {filteredSkus.length === 0 && (
              <tr><td colSpan={5} style={{ ...tdStyle, textAlign: "center", color: C.textTertiary }}>No matching SKUs</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      {/* Bottom outlets */}
      <Card title="Outlets needing urgent restocking" style={{ marginTop: 14 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Outlet", "Region", "Channel", "Tier", "OOS rate", "Revenue at risk"].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bottomOutlets.map((row, i) => (
              <tr key={i}>
                <td style={tdStyle}><span style={{ fontWeight: 600, color: C.textPrimary }}>{row.outlet?.name}</span></td>
                <td style={tdStyle}><span style={{ color: C.textSecondary }}>{row.outlet?.region}</span></td>
                <td style={tdStyle}><span style={{ color: C.textSecondary }}>{row.outlet?.channel}</span></td>
                <td style={tdStyle}><TierBadge tier={row.outlet?.tier} /></td>
                <td style={tdStyle}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: row.oosRate > 20 ? C.alert : C.warning }}>{row.oosRate}%</span>
                </td>
                <td style={tdStyle}><span style={{ color: "#FF5C5C", fontWeight: 600 }}>₹{fmtK(row.revenueAtRisk)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SHELF & POSM TAB
// ═════════════════════════════════════════════════════════════════════════════
function ShelfPosmTab({ agg, filtered, outletMap }) {
  // Share of shelf by channel
  const sosByChannel = useMemo(() => {
    const groups = {};
    filtered.forEach(m => {
      const o = outletMap[m.outletId];
      if (!o) return;
      if (!groups[o.channel]) groups[o.channel] = { own: [], comp: [] };
      groups[o.channel].own.push(m.ownShare);
      groups[o.channel].comp.push(m.compShare);
    });
    return Object.entries(groups).map(([ch, v]) => ({
      channel: ch,
      own: Math.round(v.own.reduce((a, b) => a + b, 0) / v.own.length),
      comp: Math.round(v.comp.reduce((a, b) => a + b, 0) / v.comp.length),
    })).sort((a, b) => b.own - a.own);
  }, [filtered, outletMap]);

  // Planogram by channel
  const planoByChannel = useMemo(() => {
    const groups = {};
    filtered.forEach(m => {
      const o = outletMap[m.outletId];
      if (!o) return;
      if (!groups[o.channel]) groups[o.channel] = [];
      groups[o.channel].push(m.planogramScore);
    });
    return Object.entries(groups).map(([ch, arr]) => ({
      channel: ch,
      score: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length),
      count: arr.length,
    })).sort((a, b) => b.score - a.score);
  }, [filtered, outletMap]);

  // POSM by type approximation (distribute across common types)
  const posmTypes = ["Poster", "Dangler", "Shelf Strip", "Standee", "Window Decal", "Counter Display"];
  const posmByType = useMemo(() => {
    // Proportionally distribute totals across types
    const total = agg.posmTarget;
    return posmTypes.map((type, idx) => {
      const share = [0.24, 0.20, 0.19, 0.15, 0.12, 0.10][idx];
      const deployed = Math.round(total * share);
      const verified = Math.round(agg.posmVerified * share);
      const missing  = Math.round(agg.posmMissing * share);
      const damaged  = Math.max(0, deployed - verified - missing);
      const health   = deployed > 0 ? Math.round((verified / deployed) * 100) : 0;
      return { type, deployed, verified, missing, damaged, health };
    });
  }, [agg]);

  // Stores where competitor has more shelf
  const lostShelfStores = useMemo(() =>
    [...filtered]
      .filter(m => m.compShare > m.ownShare)
      .sort((a, b) => (b.compShare - b.ownShare) - (a.compShare - a.ownShare))
      .slice(0, 8)
      .map(m => ({ ...m, outlet: outletMap[m.outletId] })),
    [filtered, outletMap]
  );

  const posmHealthPct = agg.posmTarget > 0 ? Math.round((agg.posmVerified / agg.posmTarget) * 100) : 0;

  return (
    <>
      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 18 }}>
        <KpiCard label="Own shelf share" value={`${agg.avgOwnShare}%`} sub="avg across stores" accent={C.teal} />
        <KpiCard label="Competitor share" value={`${agg.avgCompShare}%`} sub="avg across stores" accent="#FF5C5C" />
        <KpiCard label="Planogram score" value={`${agg.avgPlanogram}%`} sub="avg compliance" accent="#A78BFA" />
        <KpiCard label="POSM health" value={`${posmHealthPct}%`} sub={`${agg.posmVerified}/${agg.posmTarget} verified`} accent="#FFB547" />
        <KpiCard label="POSM missing" value={agg.posmMissing} sub={`${agg.posmDamaged} damaged`} accent={agg.posmMissing > 10 ? C.alert : C.warning} />
      </div>

      {/* Row: Share of shelf by channel + SOS trend */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card title="Share of shelf by channel">
          {sosByChannel.map(r => (
            <div key={r.channel} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 0",
              borderBottom: `1px solid ${C.cardBorder}`,
            }}>
              <div style={{ width: 110, fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{r.channel}</div>
              <div style={{ flex: 1, display: "flex", gap: 2, height: 20, borderRadius: 4, overflow: "hidden", background: C.overlay4 }}>
                <div style={{ width: `${r.own}%`, height: "100%", background: C.teal, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#001A14", minWidth: r.own > 5 ? 28 : 0 }}>
                  {r.own > 8 ? `${r.own}%` : ""}
                </div>
                <div style={{ width: `${r.comp}%`, height: "100%", background: "#FF5C5C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#fff", minWidth: r.comp > 5 ? 28 : 0 }}>
                  {r.comp > 8 ? `${r.comp}%` : ""}
                </div>
              </div>
            </div>
          ))}
          <div style={{ display: "flex", gap: 16, marginTop: 10, fontSize: 11 }}>
            <span style={{ color: C.teal }}>■ Own brands</span>
            <span style={{ color: "#FF5C5C" }}>■ Competitors</span>
          </div>
        </Card>

        <Card title="Share of shelf trend (weekly)">
          <DualLineChart
            data={SOS_TREND.map(w => ({ label: w.week.replace("W",""), v1: w.own, v2: w.competitor }))}
            color1={C.teal} label1="Own"
            color2="#FF5C5C" label2="Comp"
            suffix="%"
            height={100}
          />
        </Card>
      </div>

      {/* Row: Planogram by channel + POSM by type */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card title="Planogram compliance by channel">
          {planoByChannel.map(r => (
            <div key={r.channel} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 110, fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{r.channel}</div>
              <div style={{ flex: 1, height: 10, borderRadius: 5, background: C.overlay6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${r.score}%`, background: r.score >= 80 ? "#A78BFA" : C.warning, borderRadius: 5 }} />
              </div>
              <div style={{ width: 36, fontSize: 13, fontWeight: 700, color: r.score >= 80 ? "#A78BFA" : C.warning, textAlign: "right" }}>{r.score}%</div>
              <div style={{ width: 55, fontSize: 11, color: C.textTertiary }}>{r.count} stores</div>
            </div>
          ))}
        </Card>

        <Card title="POSM deployment by type">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Type", "Deployed", "Verified", "Missing", "Health"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {posmByType.map(row => (
                <tr key={row.type}>
                  <td style={tdStyle}><span style={{ fontWeight: 600, color: C.textPrimary }}>{row.type}</span></td>
                  <td style={tdStyle}>{row.deployed}</td>
                  <td style={tdStyle}><span style={{ color: C.teal, fontWeight: 600 }}>{row.verified}</span></td>
                  <td style={tdStyle}><span style={{ color: C.alert, fontWeight: 600 }}>{row.missing}</span></td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <MiniBar value={row.health} max={100} color={row.health >= 80 ? C.teal : C.warning} width={55} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: row.health >= 80 ? C.teal : C.warning }}>{row.health}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Stores losing on shelf share */}
      {lostShelfStores.length > 0 && (
        <Card title="Stores where competitors have more shelf space">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Outlet", "Channel", "Tier", "Own share", "Comp share", "Gap"].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lostShelfStores.map((row, i) => {
                const gap = row.compShare - row.ownShare;
                return (
                  <tr key={i}>
                    <td style={tdStyle}><span style={{ fontWeight: 600, color: C.textPrimary }}>{row.outlet?.name}</span></td>
                    <td style={tdStyle}><span style={{ color: C.textSecondary }}>{row.outlet?.channel}</span></td>
                    <td style={tdStyle}><TierBadge tier={row.outlet?.tier} /></td>
                    <td style={tdStyle}><span style={{ color: C.teal, fontWeight: 600 }}>{row.ownShare}%</span></td>
                    <td style={tdStyle}><span style={{ color: "#FF5C5C", fontWeight: 600 }}>{row.compShare}%</span></td>
                    <td style={tdStyle}><span style={{ color: "#FF5C5C", fontWeight: 700 }}>-{gap}pp</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// COMPETITOR INTEL TAB
// ═════════════════════════════════════════════════════════════════════════════
function CompetitorTab({ agg, filtered, outletMap }) {
  // Top competitor breakdown
  const compBreakdown = useMemo(() => {
    const counts = {};
    filtered.forEach(m => {
      counts[m.topCompetitor] = (counts[m.topCompetitor] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count, pct: Math.round((count / filtered.length) * 100) }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  // High-activation outlets
  const highActivation = useMemo(() =>
    [...filtered]
      .sort((a, b) => b.compActivation - a.compActivation)
      .slice(0, 10)
      .map(m => ({ ...m, outlet: outletMap[m.outletId] })),
    [filtered, outletMap]
  );

  // Competitor POSM sightings by region
  const compPosmByRegion = useMemo(() => {
    const groups = {};
    filtered.forEach(m => {
      const o = outletMap[m.outletId];
      if (!o) return;
      if (!groups[o.region]) groups[o.region] = { total: 0, count: 0 };
      groups[o.region].total += m.compPosmCount;
      groups[o.region].count++;
    });
    return Object.entries(groups).map(([region, v]) => ({
      region,
      avgPosm: (v.total / v.count).toFixed(1),
      totalPosm: v.total,
      outlets: v.count,
    })).sort((a, b) => b.totalPosm - a.totalPosm);
  }, [filtered, outletMap]);

  // Stores where we're winning vs losing
  const winning = filtered.filter(m => m.ownShare > m.compShare).length;
  const losing  = filtered.filter(m => m.compShare > m.ownShare).length;
  const tied    = filtered.length - winning - losing;

  return (
    <>
      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 18 }}>
        <KpiCard label="Avg competitor activation" value={`${agg.avgCompActivation}%`} sub="across stores" accent="#FF5C5C" />
        <KpiCard label="Stores we're winning" value={winning} sub={`of ${filtered.length} total`} accent={C.teal} />
        <KpiCard label="Stores we're losing" value={losing} sub={`${tied} tied`} accent="#FF5C5C" />
        <KpiCard label="Competitor POSM spotted" value={filtered.reduce((a, m) => a + m.compPosmCount, 0)} sub="total items" accent={C.warning} />
      </div>

      {/* Row: Win/Loss + Top competitors */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
        <Card title="Store-level competitive position">
          <div style={{ display: "flex", gap: 4, height: 32, borderRadius: 6, overflow: "hidden", marginBottom: 12 }}>
            {winning > 0 && (
              <div style={{ width: `${(winning / filtered.length) * 100}%`, background: C.teal, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#001A14" }}>
                {Math.round((winning / filtered.length) * 100)}%
              </div>
            )}
            {tied > 0 && (
              <div style={{ width: `${(tied / filtered.length) * 100}%`, background: C.overlay15, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: C.textSecondary }}>
                {Math.round((tied / filtered.length) * 100)}%
              </div>
            )}
            {losing > 0 && (
              <div style={{ width: `${(losing / filtered.length) * 100}%`, background: "#FF5C5C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff" }}>
                {Math.round((losing / filtered.length) * 100)}%
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 20, fontSize: 12 }}>
            <span><span style={{ color: C.teal, fontWeight: 700 }}>{winning}</span> <span style={{ color: C.textTertiary }}>winning</span></span>
            <span><span style={{ color: C.textSecondary, fontWeight: 700 }}>{tied}</span> <span style={{ color: C.textTertiary }}>tied</span></span>
            <span><span style={{ color: "#FF5C5C", fontWeight: 700 }}>{losing}</span> <span style={{ color: C.textTertiary }}>losing</span></span>
          </div>
        </Card>

        <Card title="Most active competitors (by store presence)">
          {compBreakdown.map(c => (
            <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <img
                src={`https://logo.clearbit.com/${c.name.toLowerCase().replace(/\s/g, "")}.com`}
                alt=""
                style={{ width: 20, height: 20, borderRadius: 4, background: "#333" }}
                onError={e => { e.target.style.display = "none"; }}
              />
              <div style={{ width: 80, fontSize: 12.5, fontWeight: 600, color: C.textPrimary }}>{c.name}</div>
              <div style={{ flex: 1, height: 8, borderRadius: 4, background: C.overlay6, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${c.pct}%`, background: "#FF5C5C", borderRadius: 4 }} />
              </div>
              <div style={{ width: 60, fontSize: 12, color: C.textSecondary, textAlign: "right" }}>{c.count} stores</div>
            </div>
          ))}
        </Card>
      </div>

      {/* Competitor POSM by region */}
      <Card title="Competitor POSM sightings by region" style={{ marginBottom: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${compPosmByRegion.length}, 1fr)`, gap: 12 }}>
          {compPosmByRegion.map(r => (
            <div key={r.region} style={{
              background: C.overlay3, borderRadius: 10, padding: "14px 16px",
              border: `1px solid ${C.cardBorder}`, textAlign: "center",
            }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: C.textTertiary, textTransform: "uppercase", letterSpacing: "0.04em" }}>{r.region}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#FF5C5C", margin: "4px 0" }}>{r.totalPosm}</div>
              <div style={{ fontSize: 11, color: C.textTertiary }}>{r.avgPosm} avg/store  ·  {r.outlets} outlets</div>
            </div>
          ))}
        </div>
      </Card>

      {/* High-activation outlets table */}
      <Card title="Stores with highest competitor activation">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Outlet", "Region", "Tier", "Top competitor", "Activation", "Comp POSM", "Own share"].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {highActivation.map((row, i) => (
              <tr key={i}>
                <td style={tdStyle}><span style={{ fontWeight: 600, color: C.textPrimary }}>{row.outlet?.name}</span></td>
                <td style={tdStyle}><span style={{ color: C.textSecondary }}>{row.outlet?.region}</span></td>
                <td style={tdStyle}><TierBadge tier={row.outlet?.tier} /></td>
                <td style={tdStyle}><span style={{ color: C.textSecondary }}>{row.topCompetitor}</span></td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MiniBar value={row.compActivation} max={100} color="#FF5C5C" width={55} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#FF5C5C" }}>{row.compActivation}%</span>
                  </div>
                </td>
                <td style={tdStyle}><span style={{ color: C.warning, fontWeight: 600 }}>{row.compPosmCount}</span></td>
                <td style={tdStyle}><span style={{ color: row.ownShare >= row.compShare ? C.teal : C.textTertiary, fontWeight: 600 }}>{row.ownShare}%</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// AI ACTIONS TAB
// ═════════════════════════════════════════════════════════════════════════════
function AiTab() {
  const cs = AI_METRICS.crossSell;
  const fp = AI_METRICS.focusProduct;

  return (
    <>
      {/* Cross-sell section */}
      <SectionHead title="Cross-sell visibility" badge="Powered by SCAI Engine" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 14 }}>
        <KpiCard label="Targeted stores" value={cs.totalStores} sub="auto-identified" accent="#F472B6" />
        <KpiCard label="Visibility rate" value={`${cs.visibilityRate}%`} sub={cs.visibilityRate >= 70 ? "On track" : "Below target"} accent={cs.visibilityRate >= 70 ? C.teal : C.warning} />
        <KpiCard label="Avg days since order" value={cs.avgDaysSinceOrder} sub="first order" accent="#0A84FF" />
        <KpiCard label="Revenue opportunity" value={`₹${fmtLakh(cs.estRevenueOpportunity)}`} sub="if all visible" accent={C.teal} />
      </div>
      <Card title="Cross-sell SKU visibility" style={{ marginBottom: 24 }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["SKU", "Stores", "Visibility", "Est. revenue/store/mo"].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cs.skus.map((row, i) => (
              <tr key={i}>
                <td style={tdStyle}><span style={{ fontWeight: 600, color: C.textPrimary }}>{row.name}</span></td>
                <td style={tdStyle}>{row.stores}</td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MiniBar value={row.visiblePct} max={100} color={row.visiblePct >= 75 ? C.teal : C.warning} width={60} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: row.visiblePct >= 75 ? C.teal : C.warning }}>{row.visiblePct}%</span>
                  </div>
                </td>
                <td style={tdStyle}><span style={{ color: C.teal, fontWeight: 600 }}>₹{fmtK(row.revPerStore)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Focus product section */}
      <SectionHead title="Focus / new product visibility" badge="Powered by SCAI Engine" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 14 }}>
        <KpiCard label="Targeted stores" value={fp.totalStores} sub="with recent orders" accent="#34D399" />
        <KpiCard label="Visibility rate" value={`${fp.visibilityRate}%`} sub="target: 75%" accent={fp.visibilityRate >= 70 ? C.teal : C.warning} />
        <KpiCard label="Revenue opportunity" value={`₹${fmtLakh(fp.estRevenueOpportunity)}`} sub="monthly potential" accent={C.teal} />
      </div>
      <Card title="Focus product shelf presence">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Product", "Status", "Stores", "Visibility", "Est. revenue/store/mo"].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fp.products.map((row, i) => (
              <tr key={i}>
                <td style={tdStyle}><span style={{ fontWeight: 600, color: C.textPrimary }}>{row.name}</span></td>
                <td style={tdStyle}>
                  {row.isNew
                    ? <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 999, background: "rgba(52,211,153,0.12)", color: "#34D399", fontWeight: 700, border: "1px solid rgba(52,211,153,0.3)" }}>NEW LAUNCH</span>
                    : <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 999, background: "rgba(10,132,255,0.12)", color: "#0A84FF", fontWeight: 700, border: "1px solid rgba(10,132,255,0.3)" }}>FOCUS</span>
                  }
                </td>
                <td style={tdStyle}>{row.stores}</td>
                <td style={tdStyle}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MiniBar value={row.visiblePct} max={100} color={row.visiblePct >= 70 ? "#34D399" : C.warning} width={60} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: row.visiblePct >= 70 ? "#34D399" : C.warning }}>{row.visiblePct}%</span>
                  </div>
                </td>
                <td style={tdStyle}><span style={{ color: C.teal, fontWeight: 600 }}>₹{fmtK(row.revPerStore)}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// CHART COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

function TrendLineChart({ data, suffix = "", prefix = "", color, height = 80 }) {
  const maxV = Math.max(...data.map(d => d.value), 1);
  const minV = Math.min(...data.map(d => d.value), 0);
  const range = maxV - minV || 1;
  const W = 320, H = height, PAD = 6;

  const pts = data.map((d, i) => ({
    x: PAD + (i / Math.max(data.length - 1, 1)) * (W - PAD * 2),
    y: H - PAD - ((d.value - minV) / range) * (H - PAD * 2 - 10),
  }));

  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = line + ` L${pts[pts.length - 1].x},${H - PAD} L${pts[0].x},${H - PAD} Z`;

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block" }}>
        <defs>
          <linearGradient id={`grad-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#grad-${color.replace("#","")})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3.5" fill={color} stroke={C.card} strokeWidth="1.5" />
        ))}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {data.map((d, i) => (
          <div key={i} style={{ fontSize: 10, textAlign: "center", color: C.textTertiary }}>
            <div style={{ fontWeight: 700, color: C.textSecondary, fontSize: 11 }}>{prefix}{d.value}{suffix}</div>
            <div>{d.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DualLineChart({ data, color1, color2, label1, label2, suffix = "", height = 80 }) {
  const all = data.flatMap(d => [d.v1, d.v2]);
  const maxV = Math.max(...all, 1);
  const minV = Math.min(...all, 0);
  const range = maxV - minV || 1;
  const W = 320, H = height, PAD = 6;

  const mkPts = (key) => data.map((d, i) => ({
    x: PAD + (i / Math.max(data.length - 1, 1)) * (W - PAD * 2),
    y: H - PAD - ((d[key] - minV) / range) * (H - PAD * 2 - 10),
  }));

  const pts1 = mkPts("v1");
  const pts2 = mkPts("v2");
  const line = (pts) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");

  return (
    <div>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: "block" }}>
        <path d={line(pts1)} fill="none" stroke={color1} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d={line(pts2)} fill="none" stroke={color2} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 3" />
        {pts1.map((p, i) => <circle key={`a${i}`} cx={p.x} cy={p.y} r="3" fill={color1} />)}
        {pts2.map((p, i) => <circle key={`b${i}`} cx={p.x} cy={p.y} r="3" fill={color2} />)}
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        {data.map((d, i) => (
          <div key={i} style={{ fontSize: 10, textAlign: "center", color: C.textTertiary }}>{d.label}</div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 6, fontSize: 11, justifyContent: "center" }}>
        <span style={{ color: color1 }}>-- {label1}</span>
        <span style={{ color: color2 }}>-- {label2}</span>
      </div>
    </div>
  );
}

function MiniBar({ value, max, color, width = 70 }) {
  return (
    <div style={{ width, height: 7, borderRadius: 4, background: C.overlay7, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.min((value / max) * 100, 100)}%`, background: color, borderRadius: 4 }} />
    </div>
  );
}

function ScoreRing({ value, size = 80 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  const color = value >= 75 ? C.teal : value >= 60 ? C.warning : C.alert;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.overlay6} strokeWidth="6" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.5s" }}
      />
    </svg>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SHARED UI COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

function FilterSelect({ label, value, options, onChange }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 11, fontWeight: 600, color: C.textTertiary, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</span>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          background: C.inputBg, border: `1px solid ${C.cardBorder}`, borderRadius: 8,
          padding: "6px 10px", color: C.textPrimary, fontSize: 12.5, fontWeight: 600,
          cursor: "pointer", outline: "none", appearance: "auto",
        }}
      >
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function KpiCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14,
      padding: "14px 16px", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: accent, opacity: 0.85 }} />
      <div style={{ fontSize: 11, fontWeight: 600, color: C.textTertiary, letterSpacing: "0.04em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: C.textPrimary, marginTop: 3, letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function Card({ title, children, style: sx }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14, padding: "16px 18px", ...sx }}>
      {title && <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em", marginBottom: 14 }}>{title}</div>}
      {children}
    </div>
  );
}

function SectionHead({ title, badge }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em" }}>{title}</div>
      {badge && (
        <span style={{
          fontSize: 10, padding: "2px 8px", borderRadius: 999,
          background: "rgba(244,114,182,0.12)", color: "#F472B6",
          fontWeight: 700, border: "1px solid rgba(244,114,182,0.3)",
        }}>
          {badge}
        </span>
      )}
    </div>
  );
}

function SeverityDot({ severity }) {
  const color = severity === "critical" ? "#FF5C5C" : severity === "warning" ? "#FFB547" : "#0A84FF";
  return (
    <div style={{
      width: 8, height: 8, borderRadius: "50%", background: color, marginTop: 5,
      boxShadow: `0 0 6px ${color}55`, flexShrink: 0,
    }} />
  );
}

function TierBadge({ tier }) {
  const colors = { Platinum: "#E5E7EB", Gold: "#FFB547", Silver: "#94A3B8", Bronze: "#D97706" };
  return (
    <span style={{
      fontSize: 10, padding: "2px 8px", borderRadius: 999, fontWeight: 700,
      background: `${colors[tier] || "#666"}18`, color: colors[tier] || "#666",
      border: `1px solid ${colors[tier] || "#666"}44`,
    }}>
      {tier}
    </span>
  );
}

function CategoryBadge({ cat }) {
  const colors = { CSD: "#0A84FF", Juice: "#FFB547", Water: "#34D399" };
  const c = colors[cat] || C.textTertiary;
  return (
    <span style={{
      fontSize: 10, padding: "2px 8px", borderRadius: 999, fontWeight: 700,
      background: `${c}18`, color: c, border: `1px solid ${c}44`,
    }}>
      {cat}
    </span>
  );
}

function EmptyState() {
  return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: C.textTertiary }}>
      <div style={{ fontSize: 36, marginBottom: 8 }}>No data</div>
      <div style={{ fontSize: 14 }}>No outlets match your current filters. Try broadening your selection.</div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// HELPERS
// ═════════════════════════════════════════════════════════════════════════════

function fmtLakh(n) {
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
  return String(n);
}

function fmtK(n) {
  if (n >= 100000) return `${(n / 1000).toFixed(0)}K`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

const thStyle = {
  textAlign: "left", padding: "8px 10px", fontSize: 10.5, fontWeight: 700,
  letterSpacing: "0.06em", color: C.textTertiary, textTransform: "uppercase",
  borderBottom: `1px solid ${C.cardBorder}`, whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 10px", fontSize: 12.5, color: C.textSecondary,
  borderBottom: `1px solid ${C.cardBorder}`,
};
