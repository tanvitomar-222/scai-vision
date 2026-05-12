import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import { DISPLAY_PROGRAMS, SALES_REPS, OUTLETS, dpStats } from "../data/seed";

const STATUS_OPTIONS = ["All", "Active", "Draft", "Completed"];

export default function DisplayPrograms() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState("All");

  // Get stats
  const stats = useMemo(() => dpStats(), []);

  // Filter programs by status
  const filtered = useMemo(() => {
    if (statusFilter === "All") return DISPLAY_PROGRAMS;
    const statusMap = {
      "Active": "active",
      "Draft": "draft",
      "Completed": "completed",
    };
    return DISPLAY_PROGRAMS.filter(p => p.status === statusMap[statusFilter]);
  }, [statusFilter]);

  return (
    <AppShell
      activeItem="displays"
      title="Display Programs"
      subtitle="Manage and track in-store display campaigns"
    >
      {/* ── KPI Strip ───────────────────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <KpiCard
          label="Active Programs"
          value={stats.active.toString()}
          accent={C.teal}
        />
        <KpiCard
          label="Total Outlets Covered"
          value={stats.totalOutlets.toString()}
          accent={C.blue}
        />
        <KpiCard
          label="Compliance Rate"
          value={`${stats.complianceRate}%`}
          accent={C.teal}
        />
        <KpiCard
          label="Monthly Spend"
          value={formatCurrency(stats.monthlySpend)}
          accent={C.warning}
        />
      </div>

      {/* ── Action Bar ───────────────────────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", gap: 8 }}>
          {STATUS_OPTIONS.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                style={{
                  padding: "8px 14px",
                  borderRadius: 8,
                  background: active ? `rgba(0,201,167,0.14)` : "transparent",
                  border: `1px solid ${active ? C.teal : C.cardBorder}`,
                  color: active ? C.teal : C.textSecondary,
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => !active && (e.currentTarget.style.borderColor = C.textSecondary)}
                onMouseLeave={(e) => !active && (e.currentTarget.style.borderColor = C.cardBorder)}
              >
                {status}
              </button>
            );
          })}
        </div>
        <button
          onClick={() => navigate("/displays/create")}
          style={{
            padding: "9px 18px",
            borderRadius: 9,
            background: C.teal,
            color: "#001A14",
            border: "none",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#00E4B8";
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = `0 8px 28px rgba(0,201,167,0.45)`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = C.teal;
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          + Create Program
        </button>
      </div>

      {/* ── Program Cards ─────────────────────────────────────────────────────── */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "48px 20px",
            color: C.textTertiary,
            fontSize: 14,
          }}>
            No programs match the selected filter.
          </div>
        ) : (
          filtered.map((program) => (
            <ProgramCard
              key={program.id}
              program={program}
              onClick={() => navigate(`/displays/${program.id}`)}
            />
          ))
        )}
      </div>
    </AppShell>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function KpiCard({ label, value, accent }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.cardBorder}`,
      borderRadius: 12,
      padding: "18px 20px",
      position: "relative",
      overflow: "hidden",
      transition: "all 0.2s",
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = C.subtleBorder;
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = C.cardBorder;
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {/* Top accent bar */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        background: accent,
      }} />
      <div style={{ color: C.textSecondary, fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: accent, letterSpacing: "-0.02em" }}>
        {value}
      </div>
    </div>
  );
}

function ProgramCard({ program, onClick }) {
  const [hovered, setHovered] = useState(false);
  const repNames = useMemo(() => {
    const repIds = Object.keys(program.repAssignments || {});
    return repIds.map(id => {
      const rep = SALES_REPS.find(r => r.id === id);
      return rep ? rep.name : id;
    });
  }, [program.repAssignments]);

  const quotaTotal = useMemo(() => {
    const quotas = program.quotas || [];
    return {
      quota: quotas.reduce((a, q) => a + (q.quota || 0), 0),
      deployed: quotas.reduce((a, q) => a + (q.deployed || 0), 0),
    };
  }, [program.quotas]);

  const costDisplay = program.type === "permanent" && program.costPerOutlet
    ? ` · ₹${formatCurrency(program.costPerOutlet * (program.outletIds || []).length)}/month`
    : "";

  const outletCount = program.assignmentMode === "rep_quota"
    ? quotaTotal.deployed
    : (program.outletIds || []).length;

  const statusColor = {
    active: C.teal,
    draft: C.textTertiary,
    completed: C.blue,
  }[program.status] || C.textTertiary;

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: C.card,
        border: `1px solid ${hovered ? C.subtleBorder : C.cardBorder}`,
        borderRadius: 12,
        padding: "18px 20px",
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      {/* Top row: Name + Badges */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, flex: 1 }}>
          {program.name}
        </div>
        <Badge label={program.type === "permanent" ? "Permanent" : "Temporary"} color={program.type === "permanent" ? C.teal : C.blue} />
        <Badge label={program.assignmentMode === "outlet" ? "Outlet-assigned" : "Rep-quota"} color={C.textSecondary} />
        <Badge label={program.status.charAt(0).toUpperCase() + program.status.slice(1)} color={statusColor} />
      </div>

      {/* Second row: Display type, dates, created by */}
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 12, fontSize: 12.5, color: C.textSecondary }}>
        <span>{program.displayType}</span>
        {program.startDate && program.endDate && (
          <span>{program.startDate} - {program.endDate}</span>
        )}
        {program.startDate && !program.endDate && (
          <span>Starts {program.startDate}</span>
        )}
        <span>by {program.createdBy}</span>
      </div>

      {/* Third row: Compliance bar */}
      <div style={{ marginBottom: 12 }}>
        <ComplianceBar
          verified={program.verification.verified}
          pending={program.verification.pending}
          nonCompliant={program.verification.nonCompliant}
        />
      </div>

      {/* Fourth row: Cost or quotas */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 12.5, color: C.textSecondary }}>
          {program.type === "permanent" && program.costPerOutlet && (
            <span>
              ₹{formatCurrency(program.costPerOutlet)} per outlet
              {costDisplay && costDisplay.replace(" · ", "")}
            </span>
          )}
          {program.assignmentMode === "rep_quota" && program.quotas && program.quotas.length > 0 && (
            <span>
              {quotaTotal.deployed} deployed of {quotaTotal.quota} quota
            </span>
          )}
          {!program.costPerOutlet && (!program.quotas || program.quotas.length === 0) && (
            <span>{outletCount} outlets</span>
          )}
        </div>
      </div>
    </div>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "4px 10px",
      borderRadius: 6,
      background: `${color}22`,
      border: `1px solid ${color}44`,
      color: color,
      fontSize: 11,
      fontWeight: 600,
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

function ComplianceBar({ verified, pending, nonCompliant }) {
  const total = verified + pending + nonCompliant;
  if (total === 0) return <div style={{ color: C.textTertiary, fontSize: 12 }}>No compliance data yet</div>;

  const verifiedPct = (verified / total) * 100;
  const pendingPct = (pending / total) * 100;
  const nonCompliantPct = (nonCompliant / total) * 100;

  return (
    <div>
      <div style={{ display: "flex", height: 6, borderRadius: 3, overflow: "hidden", gap: 0.5, marginBottom: 6 }}>
        {verifiedPct > 0 && (
          <div style={{ flex: verifiedPct, background: C.teal, borderRadius: verifiedPct === 100 ? 3 : 0 }} />
        )}
        {pendingPct > 0 && (
          <div style={{ flex: pendingPct, background: C.warning, borderRadius: 0 }} />
        )}
        {nonCompliantPct > 0 && (
          <div style={{ flex: nonCompliantPct, background: C.alert, borderRadius: nonCompliantPct === 100 || (nonCompliantPct + pendingPct) === 100 ? 3 : 0 }} />
        )}
      </div>
      <div style={{ display: "flex", gap: 12, fontSize: 11, fontWeight: 600 }}>
        <span style={{ color: C.teal }}>Verified {verified}</span>
        <span style={{ color: C.warning }}>Pending {pending}</span>
        <span style={{ color: C.alert }}>Non-compliant {nonCompliant}</span>
      </div>
    </div>
  );
}

// ─── Helper Functions ───────────────────────────────────────────────────────────

function formatCurrency(amount) {
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}Cr`;
  }
  if (amount >= 100000) {
    return `${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(0)}K`;
  }
  return amount.toString();
}
