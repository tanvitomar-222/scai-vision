import { useState } from "react";
import { useNavigate } from "react-router-dom";
import WizardFrame from "../components/WizardFrame";
import { C } from "../tokens";
import { CAPTURE_FREQUENCIES, TEMPLATES } from "../data/seed";

// ── Draft persistence ───────────────────────────────────────────────────────
function readDraft() {
  try { return JSON.parse(sessionStorage.getItem("scai-draft") || "{}"); }
  catch { return {}; }
}
function writeDraft(d) {
  try { sessionStorage.setItem("scai-draft", JSON.stringify(d)); } catch {}
}

// ── Input style shared across the form ──────────────────────────────────────
const inputStyle = {
  width: "100%",
  background: C.overlay3,
  border: `1px solid ${C.cardBorder}`,
  borderRadius: 10,
  color: C.textPrimary,
  padding: "10px 14px",
  fontSize: 13,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
  colorScheme: "dark",
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export default function ScheduleAssign() {
  const navigate = useNavigate();
  const initial  = readDraft();
  const tpl      = TEMPLATES.find((t) => t.id === initial.template);

  // ── Schedule state ────────────────────────────────────────────────────────
  const [scheduleType, setScheduleType] = useState(initial.scheduleType || "recurring");
  const [startDate, setStartDate]       = useState(initial.start || "");
  const [frequency, setFrequency]       = useState(initial.frequency || "");
  const [endCondition, setEndCondition] = useState(initial.endCondition || "");
  const [endDate, setEndDate]           = useState(initial.end || "");
  const [captureCount, setCaptureCount] = useState(initial.captureCount || "");
  const [selectedDays, setSelectedDays] = useState(initial.selectedDays || []);

  // ── Assignment state ──────────────────────────────────────────────────────
  const [assignment, setAssignment] = useState(initial.assignment || "all");

  // ── Completeness check ────────────────────────────────────────────────────
  const canContinue = scheduleType === "one_time"
    ? !!startDate
    : !!startDate && !!frequency && !!endCondition
      && (endCondition !== "end_date" || !!endDate)
      && (endCondition !== "after_captures" || !!captureCount);

  const handleContinue = () => {
    writeDraft({
      ...initial,
      scheduleType,
      start: startDate,
      frequency: scheduleType === "one_time" ? "once" : frequency,
      endCondition,
      end: endDate,
      captureCount,
      selectedDays,
      assignment,
    });
    navigate("/create-task/review");
  };

  // ── Day-of-week toggle ────────────────────────────────────────────────────
  const DAY_KEYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const toggleDay = (day) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  // ── Calendar helpers ──────────────────────────────────────────────────────
  const startDateObj = startDate ? new Date(startDate + "T00:00:00") : null;
  const endDateObj   = endDate ? new Date(endDate + "T00:00:00") : null;

  const calMonth1 = startDateObj
    ? { y: startDateObj.getFullYear(), m: startDateObj.getMonth() }
    : { y: 2026, m: 2 };
  const calMonth2 = calMonth1.m === 11
    ? { y: calMonth1.y + 1, m: 0 }
    : { y: calMonth1.y, m: calMonth1.m + 1 };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  };

  const freqLabel = CAPTURE_FREQUENCIES.find((f) => f.value === frequency)?.label || "-";

  const durationText =
    endCondition === "end_date" && endDate && startDate
      ? (() => {
          const days = Math.round(
            (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)
          );
          return days > 0 ? `${days} days` : "-";
        })()
      : endCondition === "until_cancelled"
        ? "Ongoing"
        : endCondition === "after_captures" && captureCount
          ? `${captureCount} occurrences`
          : "-";

  const outletCount = initial.outletIds?.length || 0;

  // ── Schedule Preview Side Panel ───────────────────────────────────────────
  const sidePanel = (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 14,
        padding: "22px 20px",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="18" rx="3" stroke={C.teal} strokeWidth="1.5" />
          <path d="M3 9h18" stroke={C.teal} strokeWidth="1.5" />
          <path d="M8 2v4M16 2v4" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary }}>Schedule Preview</span>
      </div>

      {/* Two-month calendar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 20,
          padding: 16,
          background: C.overlay2,
          borderRadius: 10,
        }}
      >
        <MiniCalendar year={calMonth1.y} month={calMonth1.m} highlightDate={startDateObj} />
        <MiniCalendar year={calMonth2.y} month={calMonth2.m} highlightDate={endDateObj || null} />
      </div>

      {/* Summary grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          padding: 16,
          background: C.overlay2,
          borderRadius: 10,
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>START</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{formatDate(startDate)}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>FREQUENCY</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
            {scheduleType === "one_time" ? "One-time" : freqLabel}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>DURATION</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
            {scheduleType === "one_time" ? "-" : durationText}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>TYPE</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
            {scheduleType === "one_time" ? "One-time" : "Recurring"}
          </div>
        </div>
      </div>

      {/* Assignment overview */}
      <div>
        <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 10 }}>
          ASSIGNMENT OVERVIEW
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
          <span style={{ fontSize: 12, color: C.textSecondary }}>Outlets targeted</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: C.teal }}>{outletCount}</span>
        </div>
        {scheduleType === "recurring" && selectedDays.length > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
            <span style={{ fontSize: 12, color: C.textSecondary }}>Active days</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{selectedDays.join(", ")}</span>
          </div>
        )}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
          <span style={{ fontSize: 12, color: C.textSecondary }}>Assignment</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>
            {assignment === "all" ? "All reps" : "Specific reps"}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <WizardFrame
      step={4}
      title="Schedule & assign"
      subtitle="When should this run, and who should capture it?"
      canContinue={canContinue}
      onContinue={handleContinue}
      sidePanel={sidePanel}
    >
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* SCHEDULE CARD                                                     */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 14,
          padding: 22,
          marginBottom: 24,
        }}
      >
        {/* Title with icon */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="4" width="18" height="18" rx="3" stroke={C.textPrimary} strokeWidth="1.5" />
            <path d="M3 9h18" stroke={C.textPrimary} strokeWidth="1.5" />
            <path d="M8 2v4M16 2v4" stroke={C.textPrimary} strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary }}>Schedule</span>
        </div>

        {/* ── One-time / Recurring toggle ────────────────────────────── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 0,
            background: C.overlay2,
            borderRadius: 10,
            padding: 3,
            marginBottom: 24,
            border: `1px solid ${C.cardBorder}`,
          }}
        >
          {[
            { key: "one_time",  label: "One-time",  iconPath: "M3 4h18v18H3zM3 9h18M8 2v4M16 2v4" },
            { key: "recurring", label: "Recurring", iconPath: "M4 12a8 8 0 0114.4-4.8M20 12a8 8 0 01-14.4 4.8" },
          ].map((t) => {
            const active = scheduleType === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setScheduleType(t.key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  background: active ? C.card : "transparent",
                  border: active ? `1px solid ${C.teal}` : "1px solid transparent",
                  borderRadius: 8,
                  padding: "10px 16px",
                  cursor: "pointer",
                  color: active ? C.teal : C.textSecondary,
                  fontSize: 13,
                  fontWeight: 600,
                  transition: "all 0.2s",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d={t.iconPath} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t.label}
              </button>
            );
          })}
        </div>

        {/* ── Start Date + Frequency ─────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 6, display: "block" }}>
              START DATE *
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={inputStyle}
            />
          </div>

          {scheduleType === "recurring" && (
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 6, display: "block" }}>
                FREQUENCY *
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                style={{
                  ...inputStyle,
                  appearance: "none",
                  WebkitAppearance: "none",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236B7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 14px center",
                }}
              >
                <option value="" style={{ background: "#1a1f2e" }}>Select frequency</option>
                {CAPTURE_FREQUENCIES.map((f) => (
                  <option key={f.value} value={f.value} style={{ background: "#1a1f2e" }}>{f.label}</option>
                ))}
              </select>
            </div>
          )}

          {scheduleType === "one_time" && (
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 6, display: "block" }}>
                EVENT DATE
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                style={inputStyle}
              />
              <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 4 }}>
                Single capture date (leave blank to use start date)
              </div>
            </div>
          )}
        </div>

        {/* ── Days of Week (weekly/biweekly only) ────────────────────── */}
        {scheduleType === "recurring" && (frequency === "weekly" || frequency === "biweekly") && (
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 8, display: "block" }}>
              DAYS OF WEEK
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              {DAY_KEYS.map((day) => {
                const active = selectedDays.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      background: "transparent",
                      border: `2px solid ${active ? C.teal : C.cardBorder}`,
                      color: active ? C.teal : C.textTertiary,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s",
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Ends section (recurring only) ──────────────────────────── */}
        {scheduleType === "recurring" && (
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 8, display: "block" }}>
              ENDS
            </label>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* On a fixed date */}
              <div
                onClick={() => setEndCondition("end_date")}
                style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
              >
                <RadioDot active={endCondition === "end_date"} />
                <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>On a fixed date</span>
                {endCondition === "end_date" && (
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    style={{ ...inputStyle, width: 180, padding: "7px 12px", fontSize: 12 }}
                  />
                )}
              </div>

              {/* After N occurrences */}
              <div
                onClick={() => setEndCondition("after_captures")}
                style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
              >
                <RadioDot active={endCondition === "after_captures"} />
                <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>After a number of occurrences</span>
                {endCondition === "after_captures" && (
                  <input
                    type="number"
                    min="1"
                    value={captureCount}
                    onChange={(e) => setCaptureCount(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder="e.g., 10"
                    style={{ ...inputStyle, width: 100, padding: "7px 12px", fontSize: 12 }}
                  />
                )}
              </div>

              {/* Run indefinitely */}
              <div
                onClick={() => setEndCondition("until_cancelled")}
                style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}
              >
                <RadioDot active={endCondition === "until_cancelled"} />
                <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>Run indefinitely</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </WizardFrame>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SUB-COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

// ─── Radio dot ──────────────────────────────────────────────────────────────
function RadioDot({ active }) {
  return (
    <div
      style={{
        width: 20,
        height: 20,
        borderRadius: "50%",
        border: `2px solid ${active ? C.teal : C.cardBorder}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {active && (
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.teal }} />
      )}
    </div>
  );
}

// ─── Mini calendar ──────────────────────────────────────────────────────────
function MiniCalendar({ year, month, highlightDate }) {
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dayLabels  = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const firstDay   = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isHighlight = (d) => {
    if (!highlightDate || !d) return false;
    return (
      highlightDate.getFullYear() === year &&
      highlightDate.getMonth() === month &&
      highlightDate.getDate() === d
    );
  };

  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.textPrimary, textAlign: "center", marginBottom: 8, letterSpacing: 1 }}>
        {monthNames[month]} {year}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, textAlign: "center" }}>
        {dayLabels.map((d) => (
          <div key={d} style={{ fontSize: 9, fontWeight: 600, color: C.textTertiary, padding: "2px 0" }}>{d}</div>
        ))}
        {cells.map((d, i) => (
          <div
            key={i}
            style={{
              fontSize: 11,
              padding: "3px 0",
              fontWeight: isHighlight(d) ? 700 : 400,
              color: d ? (isHighlight(d) ? "#001A14" : C.textSecondary) : "transparent",
              background: isHighlight(d) ? C.teal : "transparent",
              borderRadius: isHighlight(d) ? "50%" : 0,
              width: isHighlight(d) ? 24 : "auto",
              height: isHighlight(d) ? 24 : "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: isHighlight(d) ? "0 auto" : 0,
            }}
          >
            {d || ""}
          </div>
        ))}
      </div>
    </div>
  );
}
