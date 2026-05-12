import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { C } from "../tokens";
import AppShell from "../components/AppShell";
import {
  OUTLETS, SALES_REPS, DISPLAY_TYPES, BRANDS, PRODUCTS,
  CAPTURE_FREQUENCIES, END_CONDITIONS,
} from "../data/seed";

// ── Error boundary ──────────────────────────────────────────────────────
class StepErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          background: "rgba(255,80,80,0.1)", border: "1px solid rgba(255,80,80,0.3)",
          borderRadius: 14, padding: 24, margin: "40px auto", maxWidth: 600,
        }}>
          <h3 style={{ color: "#FF5050", margin: "0 0 8px 0", fontSize: 15 }}>Something went wrong</h3>
          <p style={{ color: C.textSecondary, fontSize: 13, margin: "0 0 16px 0" }}>
            {String(this.state.error?.message || this.state.error)}
          </p>
          <button onClick={() => this.setState({ error: null })} style={{
            background: C.cardBorder, color: C.textPrimary, border: "none",
            borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Shared UI helpers ───────────────────────────────────────────────────
const inputStyle = {
  width: "100%", background: C.inputBg, border: `1px solid ${C.cardBorder}`,
  borderRadius: 10, color: C.textPrimary, padding: "10px 14px", fontSize: 13,
  outline: "none", boxSizing: "border-box", fontFamily: "inherit",
};

function Label({ children, required }) {
  return (
    <label style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 6, display: "block" }}>
      {children}{required && " *"}
    </label>
  );
}

function FieldGroup({ children, style }) {
  return <div style={{ marginBottom: 20, ...style }}>{children}</div>;
}

function NavButtons({ onBack, onNext, canProceed, nextLabel = "Next", showBack = true }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 30 }}>
      {showBack ? (
        <button onClick={onBack} style={{
          background: C.cardBorder, color: C.textPrimary, border: "none", borderRadius: 10,
          padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", minWidth: 100,
        }}>
          Back
        </button>
      ) : <div />}
      <button onClick={onNext} disabled={!canProceed} style={{
        background: canProceed ? C.teal : C.cardBorder, color: "#001A14", border: "none",
        borderRadius: 10, padding: "12px 24px", fontSize: 14, fontWeight: 700,
        cursor: canProceed ? "pointer" : "not-allowed", opacity: canProceed ? 1 : 0.4, flex: 1,
      }}>
        {nextLabel}
      </button>
    </div>
  );
}

function SectionCard({ title, children, style }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 14,
      padding: "22px", marginBottom: 24, ...style,
    }}>
      {title && <h3 style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, marginBottom: 20 }}>{title}</h3>}
      {children}
    </div>
  );
}

// Tier colors
const tierColors = { Platinum: "#E5E7EB", Gold: "#FFB547", Silver: "#94A3B8", Bronze: "#D97706" };

// ═══════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function CreateDisplayProgram() {
  const navigate = useNavigate();

  // Pre-step: program type (permanent / temporary)
  const [programType, setProgramType] = useState(null);

  // Current wizard step (1-4)
  const [currentStep, setCurrentStep] = useState(0); // 0 = type selection

  // ── Step 1: Program Details ─────────────────────────────────────────
  const [details, setDetails] = useState({
    programName: "", description: "", brand: "", displayType: "",
    outletPayout: "", repIncentive: "",
  });
  const [refImages, setRefImages] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [productTargets, setProductTargets] = useState({}); // { productId: minFacings }

  // ── Step 2: Assignment ──────────────────────────────────────────────
  // Permanent: outlet-based
  const [selectedOutlets, setSelectedOutlets] = useState([]);
  const [outletDisplayCounts, setOutletDisplayCounts] = useState({}); // { outletId: count }
  const [outletFilters, setOutletFilters] = useState({ search: "", region: "", channel: "", tier: "" });
  // Temporary: rep-based
  const [selectedReps, setSelectedReps] = useState([]);
  const [repDisplayQuotas, setRepDisplayQuotas] = useState({}); // { repId: count }
  const [repOutletAssignments, setRepOutletAssignments] = useState({}); // { repId: [outletId, ...] }
  const [repFilters, setRepFilters] = useState({ search: "", region: "" });

  // ── Step 3: Schedule ────────────────────────────────────────────────
  const [schedule, setSchedule] = useState({
    scheduleType: "recurring", // "one_time" | "recurring"
    startDate: "", captureFrequency: "", endCondition: "",
    endDate: "", captureCount: "", selectedDays: [],
  });

  // ── Derived completeness checks ────────────────────────────────────
  const step1Complete = details.programName && details.brand && details.displayType && refImages.length > 0;

  const step2Complete = programType === "permanent"
    ? selectedOutlets.length > 0
    : selectedReps.length > 0 && Object.values(repDisplayQuotas).some(q => q > 0);

  const step3Complete = schedule.scheduleType === "one_time"
    ? !!schedule.startDate
    : schedule.startDate && schedule.captureFrequency && schedule.endCondition
      && (schedule.endCondition !== "end_date" || schedule.endDate)
      && (schedule.endCondition !== "after_captures" || schedule.captureCount);

  // ── Filter helpers ─────────────────────────────────────────────────
  const uniqueRegions  = useMemo(() => [...new Set(OUTLETS.map(o => o.region))], []);
  const uniqueChannels = useMemo(() => [...new Set(OUTLETS.map(o => o.channel))], []);
  const uniqueTiers    = useMemo(() => [...new Set(OUTLETS.map(o => o.tier))], []);

  const filteredOutlets = useMemo(() => {
    return OUTLETS.filter(o => {
      if (outletFilters.search && !o.name.toLowerCase().includes(outletFilters.search.toLowerCase())) return false;
      if (outletFilters.region && o.region !== outletFilters.region) return false;
      if (outletFilters.channel && o.channel !== outletFilters.channel) return false;
      if (outletFilters.tier && o.tier !== outletFilters.tier) return false;
      return true;
    });
  }, [outletFilters]);

  const filteredReps = useMemo(() => {
    return SALES_REPS.filter(r => {
      if (repFilters.search && !r.name.toLowerCase().includes(repFilters.search.toLowerCase())) return false;
      if (repFilters.region && r.region !== repFilters.region) return false;
      return true;
    });
  }, [repFilters]);

  // Step labels
  const steps = ["Program Details", "Assignment", "Schedule", "Review & Publish"];

  return (
    <AppShell activeItem="displays" title="Create Display Program">
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 20px" }}>

        {/* ── Type selection (pre-step) ──────────────────────── */}
        {currentStep === 0 && (
          <TypeSelection
            programType={programType}
            setProgramType={setProgramType}
            onNext={() => setCurrentStep(1)}
            canProceed={!!programType}
          />
        )}

        {/* ── Step indicator (steps 1-4) ──────────────────────── */}
        {currentStep >= 1 && (
          <>
            <StepIndicator currentStep={currentStep} steps={steps} programType={programType} />

            <StepErrorBoundary>
              {currentStep === 1 && (
                <Step1Details
                  programType={programType}
                  details={details} setDetails={setDetails}
                  refImages={refImages} setRefImages={setRefImages}
                  selectedProducts={selectedProducts} setSelectedProducts={setSelectedProducts}
                  productTargets={productTargets} setProductTargets={setProductTargets}
                  onBack={() => setCurrentStep(0)}
                  onNext={() => setCurrentStep(2)}
                  canProceed={step1Complete}
                />
              )}

              {currentStep === 2 && programType === "permanent" && (
                <Step2Permanent
                  filteredOutlets={filteredOutlets}
                  selectedOutlets={selectedOutlets} setSelectedOutlets={setSelectedOutlets}
                  outletDisplayCounts={outletDisplayCounts} setOutletDisplayCounts={setOutletDisplayCounts}
                  outletFilters={outletFilters} setOutletFilters={setOutletFilters}
                  uniqueRegions={uniqueRegions} uniqueChannels={uniqueChannels} uniqueTiers={uniqueTiers}
                  onBack={() => setCurrentStep(1)}
                  onNext={() => setCurrentStep(3)}
                  canProceed={step2Complete}
                />
              )}

              {currentStep === 2 && programType === "temporary" && (
                <Step2Temporary
                  filteredReps={filteredReps}
                  selectedReps={selectedReps} setSelectedReps={setSelectedReps}
                  repDisplayQuotas={repDisplayQuotas} setRepDisplayQuotas={setRepDisplayQuotas}
                  repOutletAssignments={repOutletAssignments} setRepOutletAssignments={setRepOutletAssignments}
                  repFilters={repFilters} setRepFilters={setRepFilters}
                  uniqueRegions={uniqueRegions}
                  onBack={() => setCurrentStep(1)}
                  onNext={() => setCurrentStep(3)}
                  canProceed={step2Complete}
                />
              )}

              {currentStep === 3 && (
                <Step3Schedule
                  programType={programType}
                  schedule={schedule} setSchedule={setSchedule}
                  selectedOutlets={selectedOutlets} selectedReps={selectedReps}
                  onBack={() => setCurrentStep(2)}
                  onNext={() => setCurrentStep(4)}
                  canProceed={step3Complete}
                />
              )}

              {currentStep === 4 && (
                <Step4Review
                  programType={programType}
                  details={details} refImages={refImages}
                  selectedProducts={selectedProducts} productTargets={productTargets}
                  selectedOutlets={selectedOutlets} outletDisplayCounts={outletDisplayCounts}
                  selectedReps={selectedReps} repDisplayQuotas={repDisplayQuotas}
                  repOutletAssignments={repOutletAssignments}
                  schedule={schedule}
                  navigate={navigate}
                  onBack={() => setCurrentStep(3)}
                />
              )}
            </StepErrorBoundary>
          </>
        )}
      </div>
    </AppShell>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  TYPE SELECTION (pre-step)
// ═══════════════════════════════════════════════════════════════════════════
function TypeSelection({ programType, setProgramType, onNext, canProceed }) {
  const types = [
    {
      key: "permanent", emoji: "\uD83D\uDCCC", title: "Permanent Display Program",
      desc: "Long-term paid display agreements with partner outlets. Includes outlet payout tracking, ongoing compliance verification, and revenue impact measurement.",
      features: ["Outlet-assigned with payment tracking", "Monthly payout to outlet owners", "Long-term compliance monitoring"],
    },
    {
      key: "temporary", emoji: "\u26A1", title: "Temporary Display Program",
      desc: "Short-window opportunistic displays for promotions, launches, or seasonal pushes. Assign quotas to reps and let them deploy in the field.",
      features: ["Rep-quota based deployment", "Campaign-window focused", "Optional outlet pre-selection"],
    },
  ];

  return (
    <div style={{ marginBottom: 40 }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: C.textPrimary, margin: "0 0 8px 0" }}>Choose Program Type</h2>
        <p style={{ fontSize: 13, color: C.textSecondary, margin: 0 }}>This determines the assignment workflow and tracking model</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 30, maxWidth: 800, margin: "0 auto 30px" }}>
        {types.map(t => {
          const active = programType === t.key;
          return (
            <div key={t.key} onClick={() => setProgramType(t.key)} style={{
              background: C.card, border: `2px solid ${active ? C.teal : C.cardBorder}`,
              borderRadius: 14, padding: "24px", cursor: "pointer", transition: "all 0.2s",
            }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{t.emoji}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, marginBottom: 8 }}>{t.title}</h3>
              <p style={{ fontSize: 13, color: C.textSecondary, marginBottom: 16, lineHeight: 1.5 }}>{t.desc}</p>
              {t.features.map((f, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ color: C.teal, fontSize: 12 }}>&#10003;</span>
                  <span style={{ fontSize: 12, color: C.textSecondary }}>{f}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <NavButtons onNext={onNext} canProceed={canProceed} showBack={false} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STEP INDICATOR
// ═══════════════════════════════════════════════════════════════════════════
function StepIndicator({ currentStep, steps, programType }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 32, gap: 8 }}>
      {/* Type pill */}
      <div style={{
        background: programType === "permanent" ? `${C.teal}22` : `${C.blue}22`,
        border: `1px solid ${programType === "permanent" ? `${C.teal}44` : `${C.blue}44`}`,
        borderRadius: 999, padding: "4px 12px", fontSize: 11, fontWeight: 700,
        color: programType === "permanent" ? C.teal : C.blue, marginRight: 12,
      }}>
        {programType === "permanent" ? "Permanent" : "Temporary"}
      </div>

      {steps.map((label, idx) => {
        const stepNum = idx + 1;
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;
        return (
          <React.Fragment key={stepNum}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 26, height: 26, borderRadius: "50%",
                background: isCompleted ? C.teal : isActive ? C.teal : C.cardBorder,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700, color: isCompleted || isActive ? "#001A14" : C.textTertiary,
                flexShrink: 0,
              }}>
                {isCompleted ? "\u2713" : stepNum}
              </div>
              <span style={{ fontSize: 12, fontWeight: isActive ? 700 : 500, color: isActive || isCompleted ? C.textPrimary : C.textTertiary, whiteSpace: "nowrap" }}>
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div style={{ flex: 1, height: 2, background: isCompleted ? C.teal : C.cardBorder, minWidth: 20 }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  PRODUCT LIST (brand-filtered + searchable)
// ═══════════════════════════════════════════════════════════════════════════
function ProductList({ brand, selectedProducts, setSelectedProducts, productTargets, setProductTargets }) {
  const [search, setSearch] = useState("");

  const brandProducts = useMemo(() => {
    return PRODUCTS.filter(p => p.brand === brand);
  }, [brand]);

  const filtered = useMemo(() => {
    if (!search.trim()) return brandProducts;
    const q = search.toLowerCase();
    return brandProducts.filter(p =>
      p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
    );
  }, [brandProducts, search]);

  const toggleProduct = (id) => {
    const isOn = selectedProducts.includes(id);
    setSelectedProducts(prev => isOn ? prev.filter(x => x !== id) : [...prev, id]);
    if (isOn) {
      setProductTargets(prev => { const n = { ...prev }; delete n[id]; return n; });
    }
  };

  return (
    <>
      {/* Search */}
      <div style={{ marginBottom: 10 }}>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={`Search ${brand} products by name or SKU...`}
          style={{
            ...inputStyle, fontSize: 12, padding: "8px 12px",
          }}
        />
      </div>

      {/* List */}
      <div style={{
        border: `1px solid ${C.cardBorder}`, borderRadius: 10,
        maxHeight: 280, overflowY: "auto", marginBottom: 12,
      }}>
        {filtered.length === 0 ? (
          <div style={{ padding: "20px 12px", textAlign: "center", fontSize: 12, color: C.textTertiary }}>
            {brandProducts.length === 0
              ? `No products found for brand "${brand}"`
              : `No products matching "${search}"`}
          </div>
        ) : (
          filtered.map(prod => {
            const isOn = selectedProducts.includes(prod.id);
            return (
              <div key={prod.id} style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", borderBottom: `1px solid ${C.cardBorder}`,
                background: isOn ? "rgba(0,201,167,0.04)" : "transparent",
              }}>
                <div
                  onClick={() => toggleProduct(prod.id)}
                  style={{
                    width: 18, height: 18, borderRadius: 4, cursor: "pointer", flexShrink: 0,
                    background: isOn ? C.teal : "transparent",
                    border: `1.5px solid ${isOn ? C.teal : C.cardBorder}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  {isOn && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5l2.5 2.5L8 3" stroke="#001A14" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{prod.name}</div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>{prod.sku} / {prod.category}</div>
                </div>
                {isOn && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 11, color: C.textTertiary }}>Min</span>
                    <input
                      type="number" min={0} max={99}
                      value={productTargets[prod.id] ?? ""}
                      onChange={e => setProductTargets(prev => ({
                        ...prev, [prod.id]: parseInt(e.target.value) || 0,
                      }))}
                      placeholder="0"
                      style={{
                        width: 50, padding: "4px 6px", borderRadius: 6,
                        background: C.overlay5, border: `1px solid ${C.cardBorder}`,
                        color: C.textPrimary, fontSize: 12, textAlign: "center", outline: "none",
                      }}
                    />
                    <span style={{ fontSize: 11, color: C.textTertiary }}>facings</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <div style={{ fontSize: 11.5, color: C.textTertiary }}>
        {selectedProducts.length} product{selectedProducts.length !== 1 ? "s" : ""} selected
        {Object.values(productTargets).some(v => v > 0) && (
          <span> | {Object.values(productTargets).filter(v => v > 0).length} with facing targets</span>
        )}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STEP 1: PROGRAM DETAILS
// ═══════════════════════════════════════════════════════════════════════════
function Step1Details({ programType, details, setDetails, refImages, setRefImages, selectedProducts, setSelectedProducts, productTargets, setProductTargets, onBack, onNext, canProceed }) {
  const handleChange = (field, value) => setDetails(prev => ({ ...prev, [field]: value }));

  return (
    <div>
      <SectionCard title="Program Details">
        {/* Title & Description */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <FieldGroup>
            <Label required>Program Name</Label>
            <input type="text" value={details.programName} onChange={e => handleChange("programName", e.target.value)}
              placeholder="e.g., Summer 2026 Coca-Cola Window Push" style={inputStyle} />
          </FieldGroup>
          <FieldGroup>
            <Label required>Brand</Label>
            <select value={details.brand} onChange={e => { handleChange("brand", e.target.value); setSelectedProducts([]); setProductTargets({}); }} style={inputStyle}>
              <option value="">Select brand</option>
              {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </FieldGroup>
        </div>

        <FieldGroup>
          <Label>Description</Label>
          <textarea value={details.description} onChange={e => handleChange("description", e.target.value)}
            placeholder="Add any relevant notes or context..."
            style={{ ...inputStyle, minHeight: 70, resize: "vertical" }} />
        </FieldGroup>

        <FieldGroup>
          <Label required>Display Type</Label>
          <select value={details.displayType} onChange={e => handleChange("displayType", e.target.value)} style={inputStyle}>
            <option value="">Select display type</option>
            {DISPLAY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </FieldGroup>
      </SectionCard>

      {/* Reference Images */}
      <SectionCard title="Reference Images">
        <p style={{ fontSize: 12, color: C.textTertiary, margin: "-8px 0 16px 0", lineHeight: 1.5 }}>
          Upload images showing how the display should look when correctly deployed. SCAI Vision AI uses these to verify compliance.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 12 }}>
          {refImages.map((img, idx) => (
            <div key={img.id} style={{
              position: "relative", background: C.overlay3,
              border: `1px solid ${C.teal}55`, borderRadius: 10, overflow: "hidden",
            }}>
              <div style={{
                height: 100, background: `linear-gradient(135deg, ${C.teal}15, ${C.teal}08)`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="3" width="20" height="18" rx="3" stroke={C.teal} strokeWidth="1.5" />
                  <circle cx="8.5" cy="9.5" r="2" stroke={C.teal} strokeWidth="1.3" />
                  <path d="M2 16l5-4 3 2.5 4-5 8 6.5" stroke={C.teal} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div style={{ padding: "6px 8px" }}>
                <input value={img.label} onChange={e => setRefImages(prev => prev.map((im, i) => i === idx ? { ...im, label: e.target.value } : im))}
                  placeholder="Label..." style={{ width: "100%", background: "transparent", border: "none", color: C.textPrimary, fontSize: 11, fontWeight: 600, outline: "none", padding: 0 }} />
                <div style={{ fontSize: 10, color: C.textTertiary, marginTop: 2 }}>ref_{idx + 1}.jpg</div>
              </div>
              <button onClick={() => setRefImages(prev => prev.filter((_, i) => i !== idx))} style={{
                position: "absolute", top: 5, right: 5, width: 20, height: 20, borderRadius: "50%",
                background: "rgba(0,0,0,0.6)", border: "none", color: "#fff", fontSize: 11, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>x</button>
            </div>
          ))}
          {refImages.length < 8 && (
            <div onClick={() => {
              const labels = ["Front view", "Side angle", "Close-up", "Full context", "Night view", "Alt angle", "Detail", "Wide shot"];
              setRefImages(prev => [...prev, { id: `img-${Date.now()}`, label: labels[prev.length] || `View ${prev.length + 1}` }]);
            }} style={{
              height: 145, border: `2px dashed ${C.cardBorder}`, borderRadius: 10,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              cursor: "pointer", gap: 4, transition: "all 0.2s",
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 5v14M5 12h14" stroke={C.textTertiary} strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span style={{ fontSize: 11, color: C.textTertiary, fontWeight: 600 }}>Add image</span>
            </div>
          )}
        </div>
        {refImages.length === 0 && (
          <div style={{
            background: "rgba(255,181,71,0.08)", border: "1px solid rgba(255,181,71,0.25)",
            borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#FFB547",
          }}>
            At least 1 reference image is required for AI verification.
          </div>
        )}
      </SectionCard>

      {/* Payout & Incentive */}
      <SectionCard title={programType === "permanent" ? "Payout & Incentive" : "Rewards & Incentive"}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <FieldGroup style={{ marginBottom: 0 }}>
            <Label>{programType === "permanent" ? "Outlet Payout (per month)" : "Outlet Reward (one-time)"}</Label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: C.textSecondary, fontSize: 13 }}>{"\u20B9"}</span>
              <input type="number" value={details.outletPayout} onChange={e => handleChange("outletPayout", e.target.value)}
                placeholder="0" style={{ ...inputStyle, paddingLeft: 28 }} />
            </div>
            <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 4 }}>
              {programType === "permanent" ? "Monthly rent paid to each outlet owner" : "One-time reward per compliant display"}
            </div>
          </FieldGroup>
          <FieldGroup style={{ marginBottom: 0 }}>
            <Label>Sales Rep Incentive (per verified display)</Label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: C.textSecondary, fontSize: 13 }}>{"\u20B9"}</span>
              <input type="number" value={details.repIncentive} onChange={e => handleChange("repIncentive", e.target.value)}
                placeholder="0" style={{ ...inputStyle, paddingLeft: 28 }} />
            </div>
            <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 4 }}>
              Incentive earned per successfully verified display
            </div>
          </FieldGroup>
        </div>
      </SectionCard>

      {/* Product Requirements */}
      <SectionCard title="Product Requirements">
        <p style={{ fontSize: 12, color: C.textTertiary, margin: "-8px 0 16px 0", lineHeight: 1.5 }}>
          {details.brand
            ? `Select which ${details.brand} products must appear in the display. Optionally set minimum facing targets per product.`
            : "Select a brand above first to see available products."}
        </p>

        {details.brand ? (
          <ProductList
            brand={details.brand}
            selectedProducts={selectedProducts}
            setSelectedProducts={setSelectedProducts}
            productTargets={productTargets}
            setProductTargets={setProductTargets}
          />
        ) : (
          <div style={{
            padding: "24px 16px", textAlign: "center",
            background: "rgba(255,181,71,0.06)", border: `1px solid rgba(255,181,71,0.2)`,
            borderRadius: 10, fontSize: 12, color: C.warning,
          }}>
            Please select a brand in Program Details above to see available products.
          </div>
        )}
      </SectionCard>

      <NavButtons onBack={onBack} onNext={onNext} canProceed={canProceed} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STEP 2: PERMANENT (Outlet Selection + Display Count)
// ═══════════════════════════════════════════════════════════════════════════
function Step2Permanent({
  filteredOutlets, selectedOutlets, setSelectedOutlets,
  outletDisplayCounts, setOutletDisplayCounts,
  outletFilters, setOutletFilters,
  uniqueRegions, uniqueChannels, uniqueTiers,
  onBack, onNext, canProceed,
}) {
  const toggleOutlet = (id) => {
    setSelectedOutlets(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedOutlets.length === filteredOutlets.length) {
      setSelectedOutlets([]);
    } else {
      setSelectedOutlets(filteredOutlets.map(o => o.id));
      // Set default display count of 1 for newly selected
      const newCounts = { ...outletDisplayCounts };
      filteredOutlets.forEach(o => { if (!newCounts[o.id]) newCounts[o.id] = 1; });
      setOutletDisplayCounts(newCounts);
    }
  };

  const handleSelectOutlet = (id) => {
    toggleOutlet(id);
    if (!outletDisplayCounts[id]) {
      setOutletDisplayCounts(prev => ({ ...prev, [id]: 1 }));
    }
  };

  const totalDisplays = selectedOutlets.reduce((sum, id) => sum + (outletDisplayCounts[id] || 1), 0);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20 }}>
        {/* Left: outlet selection */}
        <SectionCard title="Select Outlets">
          {/* Filters */}
          <div style={{ marginBottom: 14 }}>
            <input type="text" value={outletFilters.search} onChange={e => setOutletFilters(prev => ({ ...prev, search: e.target.value }))}
              placeholder="Search outlets..." style={{ ...inputStyle, marginBottom: 10 }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              <select value={outletFilters.region} onChange={e => setOutletFilters(prev => ({ ...prev, region: e.target.value }))} style={{ ...inputStyle, padding: "8px 10px", fontSize: 12 }}>
                <option value="">All Regions</option>
                {uniqueRegions.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <select value={outletFilters.channel} onChange={e => setOutletFilters(prev => ({ ...prev, channel: e.target.value }))} style={{ ...inputStyle, padding: "8px 10px", fontSize: 12 }}>
                <option value="">All Channels</option>
                {uniqueChannels.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={outletFilters.tier} onChange={e => setOutletFilters(prev => ({ ...prev, tier: e.target.value }))} style={{ ...inputStyle, padding: "8px 10px", fontSize: 12 }}>
                <option value="">All Tiers</option>
                {uniqueTiers.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* Select all */}
          <div onClick={toggleSelectAll} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", marginBottom: 10,
            background: C.inputBg, borderRadius: 8, cursor: "pointer",
          }}>
            <input type="checkbox" checked={selectedOutlets.length === filteredOutlets.length && filteredOutlets.length > 0} onChange={() => {}} style={{ cursor: "pointer" }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>Select All ({filteredOutlets.length})</span>
          </div>

          {/* Outlet list */}
          <div style={{ maxHeight: 380, overflowY: "auto", borderTop: `1px solid ${C.cardBorder}` }}>
            {filteredOutlets.map(outlet => (
              <div key={outlet.id} onClick={() => handleSelectOutlet(outlet.id)} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "9px 10px",
                borderBottom: `1px solid ${C.cardBorder}`, cursor: "pointer",
              }}>
                <input type="checkbox" checked={selectedOutlets.includes(outlet.id)} onChange={() => {}} style={{ cursor: "pointer" }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{outlet.name}</div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>{outlet.region} / {outlet.channel}</div>
                </div>
                <span style={{
                  fontSize: 10, padding: "2px 8px", borderRadius: 999, fontWeight: 700,
                  background: `${tierColors[outlet.tier] || C.cardBorder}33`,
                  color: tierColors[outlet.tier] || C.textTertiary,
                }}>{outlet.tier}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Right: display counts */}
        <SectionCard title="Displays per Outlet">
          {selectedOutlets.length === 0 ? (
            <p style={{ fontSize: 12, color: C.textTertiary, textAlign: "center", padding: "30px 0" }}>
              Select outlets to set display counts
            </p>
          ) : (
            <>
              <div style={{ marginBottom: 14, padding: "10px 12px", background: C.inputBg, borderRadius: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, color: C.textTertiary }}>Total Outlets</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{selectedOutlets.length}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                  <span style={{ fontSize: 11, color: C.textTertiary }}>Total Displays</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.teal }}>{totalDisplays}</span>
                </div>
              </div>

              <div style={{ maxHeight: 340, overflowY: "auto" }}>
                {selectedOutlets.map(outletId => {
                  const outlet = OUTLETS.find(o => o.id === outletId);
                  if (!outlet) return null;
                  return (
                    <div key={outletId} style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
                      borderBottom: `1px solid ${C.cardBorder}`,
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{outlet.name}</div>
                        <div style={{ fontSize: 10, color: C.textTertiary }}>{outlet.region}</div>
                      </div>
                      <input type="number" min="1" max="10"
                        value={outletDisplayCounts[outletId] || 1}
                        onChange={e => setOutletDisplayCounts(prev => ({ ...prev, [outletId]: Math.max(1, parseInt(e.target.value) || 1) }))}
                        onClick={e => e.stopPropagation()}
                        style={{ ...inputStyle, width: 60, padding: "6px 8px", textAlign: "center", fontSize: 12 }} />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </SectionCard>
      </div>

      <NavButtons onBack={onBack} onNext={onNext} canProceed={canProceed} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STEP 2: TEMPORARY (Rep Selection + Quotas + Optional Outlets)
// ═══════════════════════════════════════════════════════════════════════════
function Step2Temporary({
  filteredReps, selectedReps, setSelectedReps,
  repDisplayQuotas, setRepDisplayQuotas,
  repOutletAssignments, setRepOutletAssignments,
  repFilters, setRepFilters, uniqueRegions,
  onBack, onNext, canProceed,
}) {
  const [expandedRep, setExpandedRep] = useState(null);

  const toggleRep = (id) => {
    setSelectedReps(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    if (!repDisplayQuotas[id]) setRepDisplayQuotas(prev => ({ ...prev, [id]: 0 }));
  };

  const totalQuota = selectedReps.reduce((sum, id) => sum + (repDisplayQuotas[id] || 0), 0);

  // Outlets in rep's region for optional assignment
  const getRepOutlets = (repId) => {
    const rep = SALES_REPS.find(r => r.id === repId);
    if (!rep) return [];
    return OUTLETS.filter(o => o.region === rep.region);
  };

  const toggleRepOutlet = (repId, outletId) => {
    setRepOutletAssignments(prev => {
      const current = prev[repId] || [];
      return {
        ...prev,
        [repId]: current.includes(outletId) ? current.filter(x => x !== outletId) : [...current, outletId],
      };
    });
  };

  return (
    <div>
      <SectionCard title="Select Sales Reps & Set Quotas">
        {/* Filters */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
          <input type="text" value={repFilters.search} onChange={e => setRepFilters(prev => ({ ...prev, search: e.target.value }))}
            placeholder="Search reps..." style={{ ...inputStyle, fontSize: 12 }} />
          <select value={repFilters.region} onChange={e => setRepFilters(prev => ({ ...prev, region: e.target.value }))} style={{ ...inputStyle, fontSize: 12 }}>
            <option value="">All Regions</option>
            {uniqueRegions.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Summary strip */}
        {selectedReps.length > 0 && (
          <div style={{
            display: "flex", gap: 24, padding: "10px 14px", background: C.inputBg, borderRadius: 8, marginBottom: 16,
          }}>
            <div>
              <div style={{ fontSize: 10, color: C.textTertiary }}>Reps Selected</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{selectedReps.length}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: C.textTertiary }}>Total Quota</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.teal }}>{totalQuota}</div>
            </div>
          </div>
        )}

        {/* Rep list */}
        <div style={{ borderTop: `1px solid ${C.cardBorder}` }}>
          {filteredReps.map(rep => {
            const isSelected = selectedReps.includes(rep.id);
            const isExpanded = expandedRep === rep.id;
            const repOutlets = getRepOutlets(rep.id);
            const assignedOutlets = repOutletAssignments[rep.id] || [];

            return (
              <div key={rep.id} style={{ borderBottom: `1px solid ${C.cardBorder}` }}>
                {/* Rep row */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 10px", cursor: "pointer",
                }} onClick={() => toggleRep(rep.id)}>
                  <input type="checkbox" checked={isSelected} onChange={() => {}} style={{ cursor: "pointer" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{rep.name}</div>
                    <div style={{ fontSize: 11, color: C.textTertiary }}>{rep.region} / {rep.team} / {rep.beats} beats</div>
                  </div>
                  {isSelected && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={e => e.stopPropagation()}>
                      <span style={{ fontSize: 11, color: C.textTertiary }}>Quota:</span>
                      <input type="number" min="0"
                        value={repDisplayQuotas[rep.id] || 0}
                        onChange={e => setRepDisplayQuotas(prev => ({ ...prev, [rep.id]: Math.max(0, parseInt(e.target.value) || 0) }))}
                        style={{ ...inputStyle, width: 60, padding: "5px 8px", textAlign: "center", fontSize: 12 }} />
                      <button onClick={() => setExpandedRep(isExpanded ? null : rep.id)} style={{
                        background: "transparent", border: `1px solid ${C.cardBorder}`, borderRadius: 6,
                        color: C.textSecondary, fontSize: 10, fontWeight: 600, padding: "4px 8px", cursor: "pointer",
                      }}>
                        {isExpanded ? "Hide" : "Outlets"} {assignedOutlets.length > 0 ? `(${assignedOutlets.length})` : ""}
                      </button>
                    </div>
                  )}
                </div>

                {/* Optional outlet sub-list */}
                {isSelected && isExpanded && (
                  <div style={{ padding: "0 10px 10px 36px", background: C.overlay2 }}>
                    <div style={{ fontSize: 11, color: C.textTertiary, marginBottom: 8, fontStyle: "italic" }}>
                      Optional: pre-assign outlets in {rep.region} for this rep
                    </div>
                    <div style={{ maxHeight: 180, overflowY: "auto" }}>
                      {repOutlets.map(outlet => (
                        <div key={outlet.id} onClick={() => toggleRepOutlet(rep.id, outlet.id)} style={{
                          display: "flex", alignItems: "center", gap: 8, padding: "5px 0", cursor: "pointer",
                        }}>
                          <input type="checkbox" checked={assignedOutlets.includes(outlet.id)} onChange={() => {}} style={{ cursor: "pointer" }} />
                          <span style={{ fontSize: 11, color: C.textSecondary }}>{outlet.name}</span>
                          <span style={{ fontSize: 10, color: C.textTertiary }}>({outlet.channel})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SectionCard>

      <NavButtons onBack={onBack} onNext={onNext} canProceed={canProceed} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STEP 3: SCHEDULE
// ═══════════════════════════════════════════════════════════════════════════

// Mini calendar component for Schedule Preview
function MiniCalendar({ year, month, highlightDate }) {
  const monthNames = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const dayLabels = ["Su","Mo","Tu","We","Th","Fr","Sa"];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isHighlight = (d) => {
    if (!highlightDate || !d) return false;
    return highlightDate.getFullYear() === year && highlightDate.getMonth() === month && highlightDate.getDate() === d;
  };

  return (
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.textPrimary, textAlign: "center", marginBottom: 8, letterSpacing: 1 }}>
        {monthNames[month]} {year}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, textAlign: "center" }}>
        {dayLabels.map(d => (
          <div key={d} style={{ fontSize: 9, fontWeight: 600, color: C.textTertiary, padding: "2px 0" }}>{d}</div>
        ))}
        {cells.map((d, i) => (
          <div key={i} style={{
            fontSize: 11, padding: "3px 0", fontWeight: isHighlight(d) ? 700 : 400,
            color: d ? (isHighlight(d) ? "#001A14" : C.textSecondary) : "transparent",
            background: isHighlight(d) ? C.teal : "transparent",
            borderRadius: isHighlight(d) ? "50%" : 0,
            width: isHighlight(d) ? 24 : "auto", height: isHighlight(d) ? 24 : "auto",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: isHighlight(d) ? "0 auto" : 0,
          }}>
            {d || ""}
          </div>
        ))}
      </div>
    </div>
  );
}

function Step3Schedule({ programType, schedule, setSchedule, selectedOutlets, selectedReps, onBack, onNext, canProceed }) {
  const handleChange = (field, value) => setSchedule(prev => ({ ...prev, [field]: value }));

  const DAY_KEYS = ["Mo","Tu","We","Th","Fr","Sa","Su"];

  const toggleDay = (day) => {
    const current = schedule.selectedDays || [];
    if (current.includes(day)) {
      handleChange("selectedDays", current.filter(d => d !== day));
    } else {
      handleChange("selectedDays", [...current, day]);
    }
  };

  // Parse start date for calendar preview
  const startDateObj = schedule.startDate ? new Date(schedule.startDate + "T00:00:00") : null;
  const endDateObj = schedule.endDate ? new Date(schedule.endDate + "T00:00:00") : null;

  // Two-month calendar: start month and next month
  const calMonth1 = startDateObj ? { y: startDateObj.getFullYear(), m: startDateObj.getMonth() } : { y: 2026, m: 2 };
  const calMonth2 = calMonth1.m === 11 ? { y: calMonth1.y + 1, m: 0 } : { y: calMonth1.y, m: calMonth1.m + 1 };

  // Format date nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  };

  const freqLabel = CAPTURE_FREQUENCIES.find(f => f.value === schedule.captureFrequency)?.label || "-";

  // Duration text
  const durationText = schedule.endCondition === "end_date" && schedule.endDate && schedule.startDate
    ? (() => {
        const s = new Date(schedule.startDate);
        const e = new Date(schedule.endDate);
        const days = Math.round((e - s) / (1000 * 60 * 60 * 24));
        return days > 0 ? `${days} days` : "-";
      })()
    : schedule.endCondition === "until_cancelled" ? "Ongoing"
    : schedule.endCondition === "after_captures" && schedule.captureCount ? `${schedule.captureCount} occurrences`
    : "-";

  const isPermanent = programType === "permanent";
  const assignmentCount = isPermanent ? selectedOutlets.length : selectedReps.length;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 420px", gap: 20, alignItems: "start" }}>

        {/* ── Left: Schedule Form ────────────────────────────── */}
        <SectionCard>
          {/* Title with icon */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="4" width="18" height="18" rx="3" stroke={C.textPrimary} strokeWidth="1.5" />
              <path d="M3 9h18" stroke={C.textPrimary} strokeWidth="1.5" />
              <path d="M8 2v4M16 2v4" stroke={C.textPrimary} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, margin: 0 }}>Schedule</h3>
          </div>

          {/* One-time / Recurring toggle */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0,
            background: C.inputBg, borderRadius: 10, padding: 3, marginBottom: 24,
            border: `1px solid ${C.cardBorder}`,
          }}>
            {[
              { key: "one_time", label: "One-time", icon: "M3 9h18M3 14h18M8 2v4M16 2v4M3 4h18v18H3z" },
              { key: "recurring", label: "Recurring", icon: "M4 12a8 8 0 0114.4-4.8M20 12a8 8 0 01-14.4 4.8" },
            ].map(t => {
              const active = schedule.scheduleType === t.key;
              return (
                <button key={t.key} onClick={() => handleChange("scheduleType", t.key)} style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  background: active ? C.card : "transparent",
                  border: active ? `1px solid ${C.teal}` : "1px solid transparent",
                  borderRadius: 8, padding: "10px 16px", cursor: "pointer",
                  color: active ? C.teal : C.textSecondary, fontSize: 13, fontWeight: 600,
                  transition: "all 0.2s",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d={t.icon} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Start Date + Frequency */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <FieldGroup>
              <Label required>START DATE</Label>
              <input type="date" value={schedule.startDate} onChange={e => handleChange("startDate", e.target.value)} style={inputStyle} />
            </FieldGroup>

            {schedule.scheduleType === "recurring" && (
              <FieldGroup>
                <Label required>FREQUENCY</Label>
                <select value={schedule.captureFrequency} onChange={e => handleChange("captureFrequency", e.target.value)} style={inputStyle}>
                  <option value="">Select frequency</option>
                  {CAPTURE_FREQUENCIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </FieldGroup>
            )}

            {schedule.scheduleType === "one_time" && (
              <FieldGroup>
                <Label>EVENT DATE</Label>
                <input type="date" value={schedule.endDate} onChange={e => handleChange("endDate", e.target.value)} style={inputStyle} />
                <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 4 }}>
                  Single capture date (leave blank to use start date)
                </div>
              </FieldGroup>
            )}
          </div>

          {/* Days of Week - only for recurring weekly/biweekly */}
          {schedule.scheduleType === "recurring" && (schedule.captureFrequency === "weekly" || schedule.captureFrequency === "biweekly") && (
            <FieldGroup>
              <Label>DAYS OF WEEK</Label>
              <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                {DAY_KEYS.map(day => {
                  const selected = (schedule.selectedDays || []).includes(day);
                  return (
                    <button key={day} onClick={() => toggleDay(day)} style={{
                      width: 40, height: 40, borderRadius: "50%",
                      background: selected ? "transparent" : "transparent",
                      border: `2px solid ${selected ? C.teal : C.cardBorder}`,
                      color: selected ? C.teal : C.textTertiary,
                      fontSize: 12, fontWeight: 700, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s",
                    }}>
                      {day}
                    </button>
                  );
                })}
              </div>
            </FieldGroup>
          )}

          {/* Ends section - only for recurring */}
          {schedule.scheduleType === "recurring" && (
            <div style={{ marginTop: 4 }}>
              <Label>ENDS</Label>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
                {/* On a fixed date */}
                <div onClick={() => handleChange("endCondition", "end_date")} style={{
                  display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%",
                    border: `2px solid ${schedule.endCondition === "end_date" ? C.teal : C.cardBorder}`,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    {schedule.endCondition === "end_date" && (
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.teal }} />
                    )}
                  </div>
                  <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>On a fixed date</span>
                  {schedule.endCondition === "end_date" && (
                    <input type="date" value={schedule.endDate}
                      onChange={e => handleChange("endDate", e.target.value)}
                      onClick={e => e.stopPropagation()}
                      style={{ ...inputStyle, width: 180, padding: "7px 12px", fontSize: 12 }} />
                  )}
                </div>

                {/* After N occurrences */}
                <div onClick={() => handleChange("endCondition", "after_captures")} style={{
                  display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%",
                    border: `2px solid ${schedule.endCondition === "after_captures" ? C.teal : C.cardBorder}`,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    {schedule.endCondition === "after_captures" && (
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.teal }} />
                    )}
                  </div>
                  <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>After a number of occurrences</span>
                  {schedule.endCondition === "after_captures" && (
                    <input type="number" min="1" value={schedule.captureCount}
                      onChange={e => handleChange("captureCount", e.target.value)}
                      onClick={e => e.stopPropagation()}
                      placeholder="e.g., 10"
                      style={{ ...inputStyle, width: 100, padding: "7px 12px", fontSize: 12 }} />
                  )}
                </div>

                {/* Run indefinitely */}
                <div onClick={() => handleChange("endCondition", "until_cancelled")} style={{
                  display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%",
                    border: `2px solid ${schedule.endCondition === "until_cancelled" ? C.teal : C.cardBorder}`,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    {schedule.endCondition === "until_cancelled" && (
                      <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.teal }} />
                    )}
                  </div>
                  <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>Run indefinitely</span>
                </div>
              </div>
            </div>
          )}
        </SectionCard>

        {/* ── Right: Schedule Preview ───────────────────────── */}
        <SectionCard>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="4" width="18" height="18" rx="3" stroke={C.teal} strokeWidth="1.5" />
              <path d="M3 9h18" stroke={C.teal} strokeWidth="1.5" />
              <path d="M8 2v4M16 2v4" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, margin: 0 }}>Schedule Preview</h3>
          </div>

          {/* Two-month calendar */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20,
            padding: "16px", background: C.inputBg, borderRadius: 10,
          }}>
            <MiniCalendar year={calMonth1.y} month={calMonth1.m} highlightDate={startDateObj} />
            <MiniCalendar year={calMonth2.y} month={calMonth2.m} highlightDate={endDateObj || null} />
          </div>

          {/* Summary grid */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14,
            padding: "16px", background: C.inputBg, borderRadius: 10, marginBottom: 20,
          }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>START</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{formatDate(schedule.startDate)}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>FREQUENCY</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
                {schedule.scheduleType === "one_time" ? "One-time" : freqLabel}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>DURATION</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{durationText}</div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 4 }}>TYPE</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>
                {schedule.scheduleType === "one_time" ? "One-time" : "Recurring"}
              </div>
            </div>
          </div>

          {/* Assignment overview */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.teal, letterSpacing: 0.5, marginBottom: 10 }}>ASSIGNMENT OVERVIEW</div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
              <span style={{ fontSize: 12, color: C.textSecondary }}>{isPermanent ? "Outlets targeted" : "Reps assigned"}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: C.teal }}>{assignmentCount}</span>
            </div>
            {schedule.scheduleType === "recurring" && (schedule.selectedDays || []).length > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
                <span style={{ fontSize: 12, color: C.textSecondary }}>Active days</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>{(schedule.selectedDays || []).join(", ")}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
              <span style={{ fontSize: 12, color: C.textSecondary }}>Program type</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{isPermanent ? "Permanent" : "Temporary"}</span>
            </div>
          </div>
        </SectionCard>
      </div>

      <NavButtons onBack={onBack} onNext={onNext} canProceed={canProceed} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  STEP 4: REVIEW & PUBLISH
// ═══════════════════════════════════════════════════════════════════════════
function Step4Review({
  programType, details, refImages, selectedProducts, productTargets,
  selectedOutlets, outletDisplayCounts,
  selectedReps, repDisplayQuotas, repOutletAssignments, schedule, navigate, onBack,
}) {
  const safeImages = refImages || [];
  const isPermanent = programType === "permanent";

  const totalDisplays = isPermanent
    ? selectedOutlets.reduce((s, id) => s + (outletDisplayCounts[id] || 1), 0)
    : Object.entries(repDisplayQuotas || {}).filter(([id]) => selectedReps.includes(id)).reduce((s, [, q]) => s + (q || 0), 0);

  const totalPayout = isPermanent && details.outletPayout
    ? selectedOutlets.length * parseFloat(details.outletPayout || 0)
    : 0;

  return (
    <div>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: C.textPrimary, marginBottom: 20 }}>Review & Publish</h2>

      {/* KPI strip */}
      <div style={{ display: "grid", gridTemplateColumns: isPermanent ? "1fr 1fr 1fr 1fr" : "1fr 1fr 1fr", gap: 14, marginBottom: 24 }}>
        <ReviewKpi label="Program Type" value={isPermanent ? "Permanent" : "Temporary"} accent />
        <ReviewKpi label={isPermanent ? "Outlets" : "Reps"} value={isPermanent ? selectedOutlets.length : selectedReps.length} />
        <ReviewKpi label="Total Displays" value={totalDisplays} />
        {isPermanent && <ReviewKpi label="Monthly Payout" value={`\u20B9${totalPayout.toLocaleString()}`} />}
      </div>

      {/* Program Details */}
      <SectionCard title="Program Details">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 14 }}>
          <ReviewRow label="Name" value={details.programName} />
          <ReviewRow label="Brand" value={details.brand} />
          <ReviewRow label="Display Type" value={details.displayType} />
          <ReviewRow label="Description" value={details.description || "-"} />
        </div>
        {safeImages.length > 0 && (
          <div>
            <div style={{ fontSize: 11, color: C.textTertiary, marginBottom: 6 }}>Reference Images ({safeImages.length})</div>
            <div style={{ display: "flex", gap: 8 }}>
              {safeImages.map((img, i) => (
                <div key={img?.id || i} style={{
                  width: 64, height: 48, borderRadius: 6, background: `${C.teal}12`,
                  border: `1px solid ${C.teal}33`, display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <rect x="2" y="3" width="20" height="18" rx="3" stroke={C.teal} strokeWidth="1.5" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>

      {/* Payout & Incentive */}
      <SectionCard title="Payout & Incentive">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <ReviewRow label={isPermanent ? "Outlet Payout/month" : "Outlet Reward"} value={details.outletPayout ? `\u20B9${details.outletPayout}` : "Not set"} />
          <ReviewRow label="Rep Incentive/display" value={details.repIncentive ? `\u20B9${details.repIncentive}` : "Not set"} />
        </div>
      </SectionCard>

      {/* Product Requirements */}
      {selectedProducts && selectedProducts.length > 0 && (
        <SectionCard title="Product Requirements">
          <div style={{ marginBottom: 8, fontSize: 12, color: C.textTertiary }}>
            {selectedProducts.length} product{selectedProducts.length !== 1 ? "s" : ""} required in display
            {Object.values(productTargets || {}).some(v => v > 0) && " (with facing targets)"}
          </div>
          {selectedProducts.map(pid => {
            const prod = PRODUCTS.find(p => p.id === pid);
            const target = (productTargets || {})[pid];
            return (
              <div key={pid} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "6px 0", borderBottom: `1px solid ${C.cardBorder}`,
              }}>
                <div>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary }}>{prod?.name || pid}</span>
                  <span style={{ fontSize: 11, color: C.textTertiary, marginLeft: 8 }}>{prod?.sku}</span>
                </div>
                {target > 0 && (
                  <span style={{
                    fontSize: 11, fontWeight: 700, color: C.teal,
                    background: `${C.teal}15`, padding: "3px 10px", borderRadius: 6,
                  }}>
                    Min {target} facings
                  </span>
                )}
              </div>
            );
          })}
        </SectionCard>
      )}

      {/* Assignment Summary */}
      <SectionCard title={isPermanent ? "Outlet Assignment" : "Rep Quotas"}>
        {isPermanent ? (
          <div>
            <div style={{ marginBottom: 10, fontSize: 12, color: C.textTertiary }}>
              {selectedOutlets.length} outlets selected, {totalDisplays} total displays
            </div>
            {selectedOutlets.slice(0, 8).map(id => {
              const o = OUTLETS.find(x => x.id === id);
              if (!o) return null;
              return (
                <div key={id} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
                  <span style={{ fontSize: 12, color: C.textSecondary }}>{o.name} ({o.region})</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{outletDisplayCounts[id] || 1} display{(outletDisplayCounts[id] || 1) > 1 ? "s" : ""}</span>
                </div>
              );
            })}
            {selectedOutlets.length > 8 && (
              <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 6 }}>+ {selectedOutlets.length - 8} more outlets</div>
            )}
          </div>
        ) : (
          <div>
            {selectedReps.filter(id => (repDisplayQuotas[id] || 0) > 0).map(id => {
              const rep = SALES_REPS.find(r => r.id === id);
              if (!rep) return null;
              const outlets = repOutletAssignments[id] || [];
              return (
                <div key={id} style={{ padding: "8px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary }}>{rep.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.teal }}>{repDisplayQuotas[id]} displays</span>
                  </div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>
                    {rep.region} / {rep.team}
                    {outlets.length > 0 && ` | ${outlets.length} outlets pre-assigned`}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {/* Schedule */}
      <SectionCard title="Schedule">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16 }}>
          <ReviewRow label="Type" value={schedule.scheduleType === "one_time" ? "One-time" : "Recurring"} />
          <ReviewRow label="Start Date" value={schedule.startDate || "-"} />
          <ReviewRow label="Frequency" value={schedule.scheduleType === "one_time" ? "One-time" : (CAPTURE_FREQUENCIES.find(f => f.value === schedule.captureFrequency)?.label || "-")} />
          <ReviewRow label="Ends" value={
            schedule.scheduleType === "one_time" ? (schedule.endDate || schedule.startDate || "-") :
            schedule.endCondition === "end_date" ? (schedule.endDate || "-") :
            schedule.endCondition === "after_captures" ? `After ${schedule.captureCount || "?"} occurrences` :
            schedule.endCondition === "until_cancelled" ? "Run indefinitely" : "-"
          } />
        </div>
        {(schedule.selectedDays || []).length > 0 && schedule.scheduleType === "recurring" && (
          <div style={{ marginTop: 12 }}>
            <ReviewRow label="Active Days" value={(schedule.selectedDays || []).join(", ")} />
          </div>
        )}
      </SectionCard>

      {/* Actions */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 30 }}>
        <button onClick={onBack} style={{
          background: C.cardBorder, color: C.textPrimary, border: "none", borderRadius: 10,
          padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", minWidth: 100,
        }}>
          Back
        </button>
        <div style={{ display: "flex", gap: 12, flex: 1 }}>
          <button onClick={() => navigate("/displays")} style={{
            background: C.cardBorder, color: C.textPrimary, border: "none", borderRadius: 10,
            padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", flex: 1,
          }}>
            Save as Draft
          </button>
          <button onClick={() => navigate("/displays")} style={{
            background: C.teal, color: "#001A14", border: "none", borderRadius: 10,
            padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", flex: 1,
          }}>
            Publish Program
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Step 4 helpers ──────────────────────────────────────────────────────
function ReviewKpi({ label, value, accent }) {
  return (
    <div style={{ background: C.card, border: `1px solid ${C.cardBorder}`, borderRadius: 12, padding: "14px 16px" }}>
      <div style={{ fontSize: 11, color: C.textTertiary, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: accent ? C.teal : C.textPrimary }}>{value}</div>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: C.textTertiary, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{value}</div>
    </div>
  );
}
