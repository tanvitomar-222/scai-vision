import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { C } from "../tokens";
import AppShell from "../components/AppShell";
import {
  DISPLAY_PROGRAMS, SALES_REPS, OUTLETS,
  dpOutletTracking, dpRepTracking, dpComplianceTrend, dpVerificationFeed,
  dpProductCompliance,
} from "../data/seed";

// ── Shared helpers ───────────────────────────────────────────────────────────
function fmtCurrency(val) {
  if (!val && val !== 0) return "-";
  if (val >= 100000) return `\u20B9${(val / 100000).toFixed(1)}L`;
  if (val >= 1000)   return `\u20B9${(val / 1000).toFixed(1)}K`;
  return `\u20B9${val.toLocaleString()}`;
}

function Badge({ label, color, bg }) {
  return (
    <span style={{
      display: "inline-block", padding: "4px 10px", borderRadius: 6,
      fontSize: 11.5, fontWeight: 700, background: bg, color, marginRight: 8,
    }}>
      {label}
    </span>
  );
}

function TierBadge({ tier }) {
  const m = { Platinum: "#E5E7EB", Gold: "#FFB547", Silver: "#94A3B8", Bronze: "#D97706" };
  return (
    <span style={{
      display: "inline-block", fontSize: 10, padding: "2px 8px", borderRadius: 999,
      fontWeight: 700, background: `${m[tier] || C.cardBorder}33`, color: m[tier] || C.textTertiary,
    }}>
      {tier}
    </span>
  );
}

function Kpi({ label, value, sub, color = C.teal }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 12,
      padding: "14px 16px", borderTop: `2px solid ${color}`,
    }}>
      <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", color: C.textTertiary, textTransform: "uppercase", marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700, color: C.textPrimary }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: C.textSecondary, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function MiniBar({ pct, color = C.teal, h = 6 }) {
  return (
    <div style={{ height: h, borderRadius: h / 2, background: C.overlay7, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${Math.max(0, Math.min(100, pct))}%`, background: color, borderRadius: h / 2 }} />
    </div>
  );
}

function MovementArrow({ val }) {
  if (val === 0) return <span style={{ color: C.textTertiary, fontSize: 11 }}>--</span>;
  const up = val > 0;
  return (
    <span style={{ color: up ? C.teal : C.alert, fontSize: 11, fontWeight: 700 }}>
      {up ? "\u25B2" : "\u25BC"} {Math.abs(val)}
    </span>
  );
}

function StatusDot({ status }) {
  const col = status === "Verified" ? C.teal : status === "Pending" ? C.warning : C.alert;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: col, flexShrink: 0 }} />
      <span style={{ fontSize: 11.5, fontWeight: 600, color: col }}>{status}</span>
    </div>
  );
}

function SectionCard({ title, right, children, style }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14,
      padding: "20px 22px", ...style,
    }}>
      {(title || right) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          {title && <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{title}</div>}
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

// ── SVG line chart (pure, no library) ────────────────────────────────────
function TrendChart({ data, dataKey, width = 500, height = 160, color = C.teal }) {
  if (!data || data.length === 0) return null;
  const vals = data.map(d => d[dataKey]);
  const max = Math.max(...vals, 1);
  const min = Math.min(...vals, 0);
  const range = max - min || 1;
  const pad = { t: 10, r: 10, b: 28, l: 36 };
  const w = width - pad.l - pad.r;
  const h = height - pad.t - pad.b;
  const pts = vals.map((v, i) => ({
    x: pad.l + (i / (vals.length - 1)) * w,
    y: pad.t + h - ((v - min) / range) * h,
  }));
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x},${pad.t + h} L${pts[0].x},${pad.t + h} Z`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "auto" }}>
      <defs>
        <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Grid lines */}
      {[0, 25, 50, 75, 100].map(pct => {
        const y = pad.t + h - (pct / 100) * h;
        return (
          <g key={pct}>
            <line x1={pad.l} y1={y} x2={width - pad.r} y2={y} stroke={C.overlay6} strokeWidth="1" />
            <text x={pad.l - 6} y={y + 3} textAnchor="end" fill={C.textTertiary} fontSize="9">
              {Math.round(min + (pct / 100) * range)}%
            </text>
          </g>
        );
      })}
      <path d={area} fill={`url(#grad-${dataKey})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill={C.card} stroke={color} strokeWidth="2" />
      ))}
      {data.map((d, i) => (
        <text key={i} x={pts[i].x} y={height - 6} textAnchor="middle" fill={C.textTertiary} fontSize="9">
          {d.week || d.label || `${i + 1}`}
        </text>
      ))}
    </svg>
  );
}

// ── Stacked compliance bar ───────────────────────────────────────────────
function ComplianceBar({ verified, pending, nonCompliant, height = 14 }) {
  const total = verified + pending + nonCompliant;
  if (total === 0) return <div style={{ fontSize: 12, color: C.textTertiary }}>No data</div>;
  return (
    <div>
      <div style={{ display: "flex", height, borderRadius: height / 2, overflow: "hidden", marginBottom: 8 }}>
        {verified > 0 && <div style={{ flex: verified, background: C.teal }} />}
        {pending > 0 && <div style={{ flex: pending, background: C.warning }} />}
        {nonCompliant > 0 && <div style={{ flex: nonCompliant, background: C.alert }} />}
      </div>
      <div style={{ display: "flex", gap: 20, fontSize: 11.5 }}>
        <span style={{ color: C.textSecondary }}>
          <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: C.teal, marginRight: 5 }} />
          Verified {verified} ({Math.round((verified / total) * 100)}%)
        </span>
        <span style={{ color: C.textSecondary }}>
          <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: C.warning, marginRight: 5 }} />
          Pending {pending}
        </span>
        <span style={{ color: C.textSecondary }}>
          <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: C.alert, marginRight: 5 }} />
          Non-compliant {nonCompliant}
        </span>
      </div>
    </div>
  );
}

// Table header cell helper
const TH = ({ children, style }) => (
  <th style={{
    textAlign: "left", padding: "10px 12px", fontSize: 10.5, fontWeight: 700,
    letterSpacing: "0.06em", color: "#FFFFFF", textTransform: "uppercase",
    borderBottom: `1px solid ${C.cardBorder}`, ...style,
  }}>
    {children}
  </th>
);
const TD = ({ children, style, bold }) => (
  <td style={{
    padding: "11px 12px", fontSize: 12.5, color: bold ? C.textPrimary : C.textSecondary,
    fontWeight: bold ? 700 : 400, borderBottom: `1px solid ${C.cardBorder}`, ...style,
  }}>
    {children}
  </td>
);

// ═══════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function DisplayProgramDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const program = useMemo(() => DISPLAY_PROGRAMS.find(p => p.id === id), [id]);

  // Derived tracking data
  const outletData  = useMemo(() => dpOutletTracking(program),   [program]);
  const repData     = useMemo(() => dpRepTracking(program),      [program]);
  const trendData   = useMemo(() => dpComplianceTrend(program),  [program]);
  const feedData    = useMemo(() => dpVerificationFeed(program),  [program]);
  const productData = useMemo(() => dpProductCompliance(program), [program]);

  if (!program) {
    return (
      <AppShell activeItem="displays">
        <div style={{ padding: "60px 20px", textAlign: "center" }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: C.textPrimary, marginBottom: 16 }}>Program not found</div>
          <button onClick={() => navigate("/displays")} style={{
            padding: "8px 16px", borderRadius: 8, background: "transparent",
            border: `1px solid ${C.cardBorder}`, color: C.textSecondary, fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}>
            Back to All Programs
          </button>
        </div>
      </AppShell>
    );
  }

  const isOutlet = program.assignmentMode === "outlet";
  const isQuota  = program.assignmentMode === "rep_quota";
  const v = program.verification;
  const totalTarget = v.verified + v.pending + v.nonCompliant;
  const compRate = totalTarget > 0 ? Math.round((v.verified / totalTarget) * 100) : 0;
  const outletCount = isOutlet ? (program.outletIds || []).length : (program.quotas || []).reduce((a, q) => a + q.deployed, 0);
  const monthlySpend = program.type === "permanent" && program.costPerOutlet ? program.costPerOutlet * outletCount : 0;

  // Revenue impact aggregate
  const totalRevImpact = outletData.reduce((a, o) => a + o.revenueImpact, 0);
  const avgLift = outletData.length > 0 ? +(outletData.reduce((a, o) => a + o.revenueLift, 0) / outletData.length).toFixed(1) : 0;
  const programRoi = monthlySpend > 0 ? +(totalRevImpact / monthlySpend).toFixed(1) : 0;

  // For temporary burn-down
  const totalQuota = isQuota ? (program.quotas || []).reduce((a, q) => a + q.quota, 0) : 0;
  const totalDeployed = isQuota ? (program.quotas || []).reduce((a, q) => a + q.deployed, 0) : 0;

  // Flagged verifications count
  const flaggedCount = feedData.filter(f => f.isFlagged).length;

  // Average display compliance (product-level) across verified outlets
  const verifiedOutlets = outletData.filter(o => o.status === "Verified" && o.displayCompliance != null);
  const avgDisplayCompliance = verifiedOutlets.length > 0
    ? Math.round(verifiedOutlets.reduce((a, o) => a + o.displayCompliance, 0) / verifiedOutlets.length)
    : null;

  const typeBg = program.type === "permanent" ? `${C.teal}22` : `${C.blue}22`;
  const typeColor = program.type === "permanent" ? C.teal : C.blue;

  // Tabs config
  const tabs = [
    { key: "overview", label: "Overview" },
    ...(isOutlet ? [{ key: "outlets", label: `Outlets (${outletData.length})` }] : []),
    { key: "reps", label: `Reps (${repData.length})` },
    { key: "verifications", label: `Verifications${flaggedCount > 0 ? ` (${flaggedCount} flagged)` : ""}` },
  ];

  return (
    <AppShell activeItem="displays">
      {/* ── Back link ───────────────────────────────────────────── */}
      <button onClick={() => navigate("/displays")} style={{
        padding: "6px 0", background: "transparent", border: "none",
        color: C.textSecondary, fontSize: 13, fontWeight: 600, cursor: "pointer", marginBottom: 14,
      }}>
        &larr; All Programs
      </button>

      {/* ── Header ──────────────────────────────────────────────── */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: C.textPrimary, margin: "0 0 10px 0" }}>
          {program.name}
        </h1>
        <div style={{ marginBottom: 10 }}>
          <Badge label={program.type === "permanent" ? "Permanent" : "Temporary"} bg={typeBg} color={typeColor} />
          <Badge label={isOutlet ? "Outlet Assigned" : "Rep Quota"} bg={C.overlay6} color={C.textSecondary} />
          <Badge label={program.displayType} bg={C.overlay6} color={C.textSecondary} />
          <Badge
            label={program.status.charAt(0).toUpperCase() + program.status.slice(1)}
            bg={program.status === "active" ? `${C.teal}22` : program.status === "completed" ? `${C.teal}15` : `${C.textTertiary}22`}
            color={program.status === "active" ? C.teal : program.status === "completed" ? C.teal : C.textTertiary}
          />
        </div>
        <p style={{ fontSize: 13, color: C.textSecondary, margin: "0 0 6px 0" }}>{program.description}</p>
        <div style={{ fontSize: 12, color: C.textTertiary }}>
          {program.startDate && program.endDate ? `${program.startDate} to ${program.endDate}` : "Not scheduled"}
          {program.costPerOutlet ? ` | ${fmtCurrency(program.costPerOutlet)}/outlet/month` : ""}
        </div>
      </div>

      {/* ── KPI Strip ───────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(150px, 1fr))`, gap: 12, marginBottom: 24 }}>
        <Kpi label="Compliance" value={`${compRate}%`} sub={`${v.verified} of ${totalTarget} verified`} color={compRate >= 70 ? C.teal : C.warning} />
        <Kpi label={isOutlet ? "Outlets" : "Deployed"} value={isOutlet ? outletCount : `${totalDeployed}/${totalQuota}`} color={C.blue} />
        <Kpi label="Non-Compliant" value={v.nonCompliant} sub={v.nonCompliant > 0 ? "Needs attention" : "All clear"} color={v.nonCompliant > 0 ? C.alert : C.teal} />
        <Kpi label="AI Flags" value={flaggedCount} sub={flaggedCount > 0 ? "Review needed" : "None"} color={flaggedCount > 3 ? C.alert : C.warning} />
        {avgDisplayCompliance !== null && (
          <Kpi
            label="Product Compliance"
            value={`${avgDisplayCompliance}%`}
            sub={`${verifiedOutlets.length} outlets scored`}
            color={avgDisplayCompliance >= 90 ? C.teal : avgDisplayCompliance >= 70 ? C.warning : C.alert}
          />
        )}
        {isOutlet && outletData.length > 0 && (
          <Kpi label="Avg Revenue Lift" value={`${avgLift > 0 ? "+" : ""}${avgLift}%`} color={avgLift > 0 ? C.teal : C.alert} />
        )}
        {program.type === "permanent" && (
          <Kpi label="Monthly Spend" value={fmtCurrency(monthlySpend)} sub={programRoi > 0 ? `${programRoi}x ROI` : ""} color={C.blue} />
        )}
      </div>

      {/* ── Compliance bar ──────────────────────────────────────── */}
      <div style={{ marginBottom: 28 }}>
        <ComplianceBar verified={v.verified} pending={v.pending} nonCompliant={v.nonCompliant} />
      </div>

      {/* ── Tabs ────────────────────────────────────────────────── */}
      <div style={{ borderBottom: `1px solid ${C.cardBorder}`, marginBottom: 24, display: "flex", gap: 4 }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: "10px 16px", border: "none", background: "transparent",
            color: activeTab === tab.key ? C.textPrimary : C.textSecondary,
            fontSize: 13, fontWeight: 600, cursor: "pointer",
            borderBottom: `2px solid ${activeTab === tab.key ? C.teal : "transparent"}`,
            transition: "all 0.15s",
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab content ─────────────────────────────────────────── */}
      {activeTab === "overview" && (
        <OverviewTab
          program={program} outletData={outletData} repData={repData}
          trendData={trendData} feedData={feedData} compRate={compRate}
          totalRevImpact={totalRevImpact} avgLift={avgLift} programRoi={programRoi}
          monthlySpend={monthlySpend} productData={productData}
        />
      )}
      {activeTab === "outlets" && isOutlet && (
        <OutletsTab outletData={outletData} program={program} />
      )}
      {activeTab === "reps" && (
        <RepsTab repData={repData} program={program} />
      )}
      {activeTab === "verifications" && (
        <VerificationsTab feedData={feedData} />
      )}
    </AppShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  OVERVIEW TAB
// ═══════════════════════════════════════════════════════════════════════════
function OverviewTab({ program, outletData, repData, trendData, feedData, compRate, totalRevImpact, avgLift, programRoi, monthlySpend, productData }) {
  const isQuota = program.assignmentMode === "rep_quota";
  const flagged = feedData.filter(f => f.isFlagged).slice(0, 4);

  // Top 5 / bottom 5 outlets
  const topOutlets = [...outletData].sort((a, b) => b.revenueLift - a.revenueLift).slice(0, 5);
  const bottomOutlets = [...outletData].sort((a, b) => a.revenueLift - b.revenueLift).slice(0, 5);

  // Burn-down for temporary quota programs
  const totalQuota = isQuota ? (program.quotas || []).reduce((a, q) => a + q.quota, 0) : 0;
  const totalDeployed = isQuota ? (program.quotas || []).reduce((a, q) => a + q.deployed, 0) : 0;
  const totalVerified = isQuota ? (program.quotas || []).reduce((a, q) => a + q.verified, 0) : 0;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 40 }}>
      {/* ── Left column ─────────────────────────────────── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Compliance Trend */}
        {trendData.length > 0 && (
          <SectionCard title="Compliance Trend (8 weeks)">
            <TrendChart data={trendData} dataKey="compliance" color={C.teal} />
          </SectionCard>
        )}

        {/* Product Compliance */}
        {productData && productData.length > 0 && (
          <SectionCard title="Product Compliance" right={
            <span style={{ fontSize: 11, color: C.textTertiary }}>
              Across {productData[0]?.outletsVerified || 0} verified outlets
            </span>
          }>
            {/* Most missed products (presence rate < 100%) */}
            {(() => {
              const missed = productData.filter(p => p.presenceRate < 100);
              const avgPresence = productData.length > 0
                ? Math.round(productData.reduce((a, p) => a + p.presenceRate, 0) / productData.length)
                : 0;
              const avgTargetMet = productData.filter(p => p.targetMetRate !== null);
              const avgTargetMetRate = avgTargetMet.length > 0
                ? Math.round(avgTargetMet.reduce((a, p) => a + p.targetMetRate, 0) / avgTargetMet.length)
                : null;

              return (
                <>
                  {/* Summary KPIs */}
                  <div style={{ display: "flex", gap: 20, marginBottom: 16 }}>
                    <div>
                      <div style={{ fontSize: 11, color: C.textTertiary }}>Avg Presence</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: avgPresence >= 90 ? C.teal : avgPresence >= 70 ? C.warning : C.alert }}>
                        {avgPresence}%
                      </div>
                    </div>
                    {avgTargetMetRate !== null && (
                      <div>
                        <div style={{ fontSize: 11, color: C.textTertiary }}>Targets Met</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: avgTargetMetRate >= 90 ? C.teal : avgTargetMetRate >= 70 ? C.warning : C.alert }}>
                          {avgTargetMetRate}%
                        </div>
                      </div>
                    )}
                    {missed.length > 0 && (
                      <div>
                        <div style={{ fontSize: 11, color: C.textTertiary }}>Products Below 100%</div>
                        <div style={{ fontSize: 20, fontWeight: 700, color: C.alert }}>{missed.length}</div>
                      </div>
                    )}
                  </div>

                  {/* Per-product breakdown */}
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr>
                        <TH>Product</TH>
                        <TH style={{ textAlign: "center" }}>Presence</TH>
                        <TH style={{ textAlign: "center" }}>Target Met</TH>
                        <TH style={{ textAlign: "center" }}>Avg Facings</TH>
                      </tr>
                    </thead>
                    <tbody>
                      {productData.map(p => {
                        const presColor = p.presenceRate >= 90 ? C.teal : p.presenceRate >= 70 ? C.warning : C.alert;
                        const metColor = p.targetMetRate === null ? C.textTertiary
                          : p.targetMetRate >= 90 ? C.teal : p.targetMetRate >= 70 ? C.warning : C.alert;
                        return (
                          <tr key={p.productId}>
                            <TD bold>
                              <div>{p.productName}</div>
                              <div style={{ fontSize: 10, color: C.textTertiary, fontWeight: 400 }}>
                                {p.sku}{p.target > 0 ? ` | Target: ${p.target}` : ""}
                              </div>
                            </TD>
                            <TD style={{ textAlign: "center" }}>
                              <span style={{ fontWeight: 700, color: presColor }}>{p.presenceRate}%</span>
                              <div style={{ fontSize: 10, color: C.textTertiary }}>{p.outletsPresent}/{p.outletsVerified}</div>
                            </TD>
                            <TD style={{ textAlign: "center" }}>
                              {p.targetMetRate !== null ? (
                                <>
                                  <span style={{ fontWeight: 700, color: metColor }}>{p.targetMetRate}%</span>
                                  <div style={{ fontSize: 10, color: C.textTertiary }}>{p.outletsMetTarget}/{p.outletsVerified}</div>
                                </>
                              ) : (
                                <span style={{ fontSize: 11, color: C.textTertiary }}>No target</span>
                              )}
                            </TD>
                            <TD style={{ textAlign: "center" }}>
                              <span style={{ fontWeight: 600, color: C.textPrimary }}>{p.avgDetected}</span>
                            </TD>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </>
              );
            })()}
          </SectionCard>
        )}

        {/* Burn-down for temp/quota */}
        {isQuota && totalQuota > 0 && (
          <SectionCard title="Deployment Progress">
            <div style={{ display: "flex", gap: 24, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>Deployed</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.teal }}>{totalDeployed} <span style={{ fontSize: 12, color: C.textTertiary }}>/ {totalQuota}</span></div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>Verified</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.blue }}>{totalVerified}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>Remaining</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: C.warning }}>{totalQuota - totalDeployed}</div>
              </div>
            </div>
            <div style={{ marginBottom: 6, fontSize: 11, color: C.textTertiary }}>{Math.round((totalDeployed / totalQuota) * 100)}% deployed</div>
            <MiniBar pct={(totalDeployed / totalQuota) * 100} color={C.teal} h={10} />
          </SectionCard>
        )}

        {/* Revenue Impact (outlet-assigned only) */}
        {outletData.length > 0 && (
          <SectionCard title="Revenue Impact">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>Total Incremental</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: avgLift >= 0 ? C.teal : C.alert }}>{fmtCurrency(totalRevImpact)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>Avg Lift</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: avgLift >= 0 ? C.teal : C.alert }}>{avgLift > 0 ? "+" : ""}{avgLift}%</div>
              </div>
              {monthlySpend > 0 && (
                <div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>Program ROI</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: programRoi >= 1 ? C.teal : C.alert }}>{programRoi}x</div>
                </div>
              )}
            </div>
            {/* Top performers */}
            {topOutlets.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.teal, marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Top 5 Outlets</div>
                {topOutlets.map(o => (
                  <div key={o.outletId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
                    <span style={{ fontSize: 12, color: C.textSecondary }}>{o.outletName}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.teal }}>+{o.revenueLift}%</span>
                  </div>
                ))}
              </div>
            )}
            {/* Bottom performers */}
            {bottomOutlets.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: C.alert, marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Bottom 5 Outlets</div>
                {bottomOutlets.map(o => (
                  <div key={o.outletId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
                    <span style={{ fontSize: 12, color: C.textSecondary }}>{o.outletName}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: o.revenueLift < 0 ? C.alert : C.warning }}>{o.revenueLift > 0 ? "+" : ""}{o.revenueLift}%</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        )}
      </div>

      {/* ── Right column ────────────────────────────────── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Top Reps mini-leaderboard */}
        <SectionCard title="Rep Leaderboard" right={
          <button onClick={() => {}} style={{
            background: "transparent", border: `1px solid ${C.cardBorder}`, borderRadius: 6,
            color: C.textSecondary, fontSize: 11, fontWeight: 600, padding: "4px 10px", cursor: "pointer",
          }}>
            View all
          </button>
        }>
          {repData.slice(0, 5).map((rep, i) => (
            <div key={rep.repId} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "8px 0",
              borderBottom: i < 4 ? `1px solid ${C.cardBorder}` : "none",
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700,
                background: i === 0 ? `${C.teal}22` : i === 1 ? "rgba(255,181,71,0.15)" : C.overlay5,
                color: i === 0 ? C.teal : i === 1 ? C.warning : C.textTertiary,
              }}>
                {i + 1}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{rep.repName}</div>
                <div style={{ fontSize: 10, color: C.textTertiary }}>{rep.region}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{rep.compositeScore}</div>
                <MovementArrow val={rep.movement} />
              </div>
            </div>
          ))}
        </SectionCard>

        {/* Flagged verifications */}
        <SectionCard title="AI Flagged Verifications" right={
          flagged.length > 0 && (
            <span style={{ fontSize: 11, fontWeight: 700, color: C.alert, background: `${C.alert}22`, padding: "3px 8px", borderRadius: 6 }}>
              {feedData.filter(f => f.isFlagged).length} flagged
            </span>
          )
        }>
          {flagged.length === 0 ? (
            <div style={{ fontSize: 12, color: C.textTertiary, padding: "12px 0" }}>No flagged verifications. All clear.</div>
          ) : (
            flagged.map((item, i) => (
              <div key={item.id} style={{
                padding: "10px 0", borderBottom: i < flagged.length - 1 ? `1px solid ${C.cardBorder}` : "none",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{item.outletName}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.alert }}>{item.aiConfidence}% confidence</span>
                </div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>{item.repName} | {item.timestamp}</div>
                {item.issues && <div style={{ fontSize: 11, color: C.alert, marginTop: 3 }}>{item.issues}</div>}
              </div>
            ))
          )}
        </SectionCard>

        {/* Recent activity */}
        <SectionCard title="Recent Activity">
          {feedData.slice(0, 6).map((item, i) => (
            <div key={item.id} style={{
              display: "flex", gap: 10, padding: "8px 0",
              borderBottom: i < 5 ? `1px solid ${C.cardBorder}` : "none",
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: "50%", marginTop: 5, flexShrink: 0,
                background: item.isFlagged ? C.alert : item.status === "Approved" ? C.teal : C.warning,
              }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{item.outletName}</div>
                <div style={{ fontSize: 11, color: C.textSecondary }}>{item.status} by {item.repName}</div>
                <div style={{ fontSize: 10, color: C.textTertiary }}>{item.timestamp}</div>
              </div>
            </div>
          ))}
        </SectionCard>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  OUTLETS TAB (Leaderboard)
// ═══════════════════════════════════════════════════════════════════════════
function OutletsTab({ outletData, program }) {
  const [sortBy, setSortBy] = useState("roi");
  const [search, setSearch] = useState("");

  const sorted = useMemo(() => {
    let data = [...outletData];
    if (search) data = data.filter(o => o.outletName.toLowerCase().includes(search.toLowerCase()));
    if (sortBy === "roi") data.sort((a, b) => b.roi - a.roi);
    else if (sortBy === "lift") data.sort((a, b) => b.revenueLift - a.revenueLift);
    else if (sortBy === "compliance") data.sort((a, b) => {
      const order = { Verified: 0, Pending: 1, "Non-compliant": 2 };
      return (order[a.status] ?? 9) - (order[b.status] ?? 9);
    });
    else if (sortBy === "days") data.sort((a, b) => b.daysSinceVerification - a.daysSinceVerification);
    return data;
  }, [outletData, sortBy, search]);

  return (
    <div style={{ marginBottom: 40 }}>
      {/* Controls */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
        <input
          type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search outlets..."
          style={{
            flex: 1, maxWidth: 280, background: C.inputBg, border: `1px solid ${C.cardBorder}`,
            borderRadius: 8, color: C.textPrimary, padding: "8px 12px", fontSize: 12, outline: "none",
          }}
        />
        <span style={{ fontSize: 11, color: C.textTertiary }}>Sort by:</span>
        {["roi", "lift", "compliance", "days"].map(key => (
          <button key={key} onClick={() => setSortBy(key)} style={{
            padding: "5px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: "pointer",
            background: sortBy === key ? `${C.teal}22` : "transparent",
            color: sortBy === key ? C.teal : C.textSecondary,
            border: `1px solid ${sortBy === key ? `${C.teal}44` : C.cardBorder}`,
          }}>
            {key === "roi" ? "ROI" : key === "lift" ? "Revenue Lift" : key === "compliance" ? "Status" : "Days Since Check"}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)" }}>
              <TH style={{ width: 30 }}>#</TH>
              <TH>Outlet</TH>
              <TH>Region</TH>
              <TH>Tier</TH>
              <TH>Status</TH>
              <TH>Rep</TH>
              <TH>Revenue Lift</TH>
              <TH>Cost/mo</TH>
              <TH>ROI</TH>
              <TH>AI Score</TH>
              <TH>Last Check</TH>
            </tr>
          </thead>
          <tbody>
            {sorted.map((o, i) => (
              <tr key={o.outletId} style={{ background: i % 2 === 0 ? "transparent" : C.overlay1 }}>
                <TD bold>{i + 1}</TD>
                <TD bold>{o.outletName}</TD>
                <TD>{o.region}</TD>
                <TD><TierBadge tier={o.tier} /></TD>
                <TD><StatusDot status={o.status} /></TD>
                <TD>{o.repName}</TD>
                <TD style={{ color: o.revenueLift > 0 ? C.teal : o.revenueLift < 0 ? C.alert : C.textSecondary, fontWeight: 700 }}>
                  {o.revenueLift > 0 ? "+" : ""}{o.revenueLift}%
                </TD>
                <TD>{fmtCurrency(o.costPerMonth)}</TD>
                <TD style={{ fontWeight: 700, color: o.roi >= 2 ? C.teal : o.roi >= 1 ? C.warning : C.alert }}>
                  {o.roi > 0 ? `${o.roi}x` : "-"}
                </TD>
                <TD>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MiniBar pct={o.aiConfidence} color={o.aiConfidence >= 80 ? C.teal : o.aiConfidence >= 60 ? C.warning : C.alert} />
                    <span style={{ fontSize: 10, color: C.textTertiary, minWidth: 28 }}>{o.aiConfidence}%</span>
                  </div>
                </TD>
                <TD style={{ color: o.daysSinceVerification > 7 ? C.alert : C.textSecondary }}>{o.lastVerified}</TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  REPS TAB (Leaderboard)
// ═══════════════════════════════════════════════════════════════════════════
function RepsTab({ repData, program }) {
  const isQuota = program.assignmentMode === "rep_quota";

  return (
    <div style={{ marginBottom: 40 }}>
      {/* Leaderboard cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {repData.slice(0, 3).map((rep, i) => {
          const medals = ["\uD83E\uDD47", "\uD83E\uDD48", "\uD83E\uDD49"];
          return (
            <div key={rep.repId} style={{
              background: C.card, border: `1px solid ${i === 0 ? `${C.teal}55` : C.cardBorder}`,
              borderRadius: 14, padding: "18px 20px", position: "relative",
              borderTop: i === 0 ? `3px solid ${C.teal}` : i === 1 ? `3px solid ${C.warning}` : `3px solid ${C.textTertiary}`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <span style={{ fontSize: 22, marginRight: 8 }}>{medals[i]}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary }}>{rep.repName}</span>
                </div>
                <MovementArrow val={rep.movement} />
              </div>
              <div style={{ fontSize: 11, color: C.textTertiary, marginBottom: 12 }}>{rep.region} / {rep.team}</div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontSize: 10, color: C.textTertiary }}>Score</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: C.teal }}>{rep.compositeScore}</div>
                </div>
                {isQuota ? (
                  <>
                    <div>
                      <div style={{ fontSize: 10, color: C.textTertiary }}>Deployed</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{rep.deployed}/{rep.quota}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: C.textTertiary }}>Verified</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{rep.verified}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <div style={{ fontSize: 10, color: C.textTertiary }}>Compliance</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{rep.complianceRate}%</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: C.textTertiary }}>Avg Lift</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: rep.avgLiftPct >= 0 ? C.teal : C.alert }}>{rep.avgLiftPct > 0 ? "+" : ""}{rep.avgLiftPct}%</div>
                    </div>
                  </>
                )}
                <div>
                  <div style={{ fontSize: 10, color: C.textTertiary }}>Incentive</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{fmtCurrency(rep.incentiveEarned)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full table */}
      <div style={{ background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)" }}>
              <TH style={{ width: 30 }}>#</TH>
              <TH>Rep</TH>
              <TH>Region</TH>
              <TH>Team</TH>
              {isQuota ? (
                <>
                  <TH>Quota</TH>
                  <TH>Deployed</TH>
                  <TH>Verified</TH>
                  <TH>Deploy %</TH>
                  <TH>Verify %</TH>
                </>
              ) : (
                <>
                  <TH>Outlets</TH>
                  <TH>Compliance</TH>
                  <TH>Avg Lift</TH>
                  <TH>ROI</TH>
                  <TH>AI Flags</TH>
                </>
              )}
              <TH>Score</TH>
              <TH>Move</TH>
              <TH>Incentive</TH>
            </tr>
          </thead>
          <tbody>
            {repData.map((rep, i) => (
              <tr key={rep.repId} style={{ background: i % 2 === 0 ? "transparent" : C.overlay1 }}>
                <TD bold>{i + 1}</TD>
                <TD bold>{rep.repName}</TD>
                <TD>{rep.region}</TD>
                <TD>{rep.team}</TD>
                {isQuota ? (
                  <>
                    <TD>{rep.quota}</TD>
                    <TD>{rep.deployed}</TD>
                    <TD>{rep.verified}</TD>
                    <TD>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <MiniBar pct={rep.deploymentRate} color={C.blue} />
                        <span style={{ fontSize: 10, minWidth: 28 }}>{rep.deploymentRate}%</span>
                      </div>
                    </TD>
                    <TD>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <MiniBar pct={rep.verificationRate} color={C.teal} />
                        <span style={{ fontSize: 10, minWidth: 28 }}>{rep.verificationRate}%</span>
                      </div>
                    </TD>
                  </>
                ) : (
                  <>
                    <TD>{rep.outlets}</TD>
                    <TD>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <MiniBar pct={rep.complianceRate} color={rep.complianceRate >= 70 ? C.teal : C.warning} />
                        <span style={{ fontSize: 10, minWidth: 28 }}>{rep.complianceRate}%</span>
                      </div>
                    </TD>
                    <TD style={{ color: rep.avgLiftPct >= 0 ? C.teal : C.alert, fontWeight: 700 }}>
                      {rep.avgLiftPct > 0 ? "+" : ""}{rep.avgLiftPct}%
                    </TD>
                    <TD style={{ fontWeight: 700, color: rep.roi >= 2 ? C.teal : rep.roi >= 1 ? C.warning : C.alert }}>
                      {rep.roi > 0 ? `${rep.roi}x` : "-"}
                    </TD>
                    <TD style={{ color: rep.flags > 0 ? C.alert : C.textSecondary }}>{rep.flags}</TD>
                  </>
                )}
                <TD bold style={{ color: rep.compositeScore >= 70 ? C.teal : rep.compositeScore >= 50 ? C.warning : C.alert }}>
                  {rep.compositeScore}
                </TD>
                <TD><MovementArrow val={rep.movement} /></TD>
                <TD>{fmtCurrency(rep.incentiveEarned)}</TD>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  VERIFICATIONS TAB
// ═══════════════════════════════════════════════════════════════════════════
function VerificationsTab({ feedData }) {
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    if (filter === "flagged") return feedData.filter(f => f.isFlagged);
    if (filter === "approved") return feedData.filter(f => f.status === "Approved");
    return feedData;
  }, [feedData, filter]);

  const flaggedCount = feedData.filter(f => f.isFlagged).length;
  const approvedCount = feedData.filter(f => f.status === "Approved").length;

  return (
    <div style={{ marginBottom: 40 }}>
      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {[
          { key: "all", label: `All (${feedData.length})` },
          { key: "flagged", label: `Flagged (${flaggedCount})` },
          { key: "approved", label: `Approved (${approvedCount})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} style={{
            padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: filter === f.key ? (f.key === "flagged" ? `${C.alert}22` : `${C.teal}22`) : "transparent",
            color: filter === f.key ? (f.key === "flagged" ? C.alert : C.teal) : C.textSecondary,
            border: `1px solid ${filter === f.key ? (f.key === "flagged" ? `${C.alert}44` : `${C.teal}44`) : C.cardBorder}`,
          }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Photo grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {filtered.map(item => (
          <div key={item.id} style={{
            background: C.card, border: `1px solid ${item.isFlagged ? `${C.alert}44` : C.cardBorder}`,
            borderRadius: 14, overflow: "hidden",
          }}>
            {/* Simulated photo */}
            <div style={{
              height: 180, background: C.bg, display: "flex", alignItems: "center", justifyContent: "center",
              position: "relative",
            }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.3 }}>
                <rect x="2" y="3" width="20" height="18" rx="3" stroke={C.textTertiary} strokeWidth="1.5" />
                <circle cx="8.5" cy="9.5" r="2" stroke={C.textTertiary} strokeWidth="1.3" />
                <path d="M2 16l5-4 3 2.5 4-5 8 6.5" stroke={C.textTertiary} strokeWidth="1.3" />
              </svg>
              {/* AI confidence badge */}
              <div style={{
                position: "absolute", top: 8, right: 8,
                background: item.aiConfidence >= 80 ? `${C.teal}CC` : item.aiConfidence >= 60 ? `${C.warning}CC` : `${C.alert}CC`,
                borderRadius: 6, padding: "3px 8px", fontSize: 11, fontWeight: 700, color: "#fff",
              }}>
                AI {item.aiConfidence}%
              </div>
              {/* Flagged banner */}
              {item.isFlagged && (
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  background: `${C.alert}DD`, padding: "4px 10px",
                  fontSize: 11, fontWeight: 700, color: "#fff",
                }}>
                  Flagged: {item.issues}
                </div>
              )}
            </div>
            {/* Info */}
            <div style={{ padding: "12px 14px" }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 3 }}>{item.outletName}</div>
              <div style={{ fontSize: 11, color: C.textSecondary, marginBottom: 3 }}>{item.repName} | {item.region}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: C.textTertiary }}>{item.timestamp}</span>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                  background: item.isFlagged ? `${C.alert}22` : item.status === "Approved" ? `${C.teal}22` : `${C.warning}22`,
                  color: item.isFlagged ? C.alert : item.status === "Approved" ? C.teal : C.warning,
                }}>
                  {item.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
