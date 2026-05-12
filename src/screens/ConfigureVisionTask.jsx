import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import WizardFrame from "../components/WizardFrame";
import { C } from "../tokens";
import {
  TEMPLATES, PRODUCTS, CATEGORIES, BRANDS,
  COMPETITORS, POSM_TYPES, DEFAULT_COOLER_MODELS,
  getCrossSellOutlets, getFocusProductOutlets,
} from "../data/seed";

function readDraft() {
  try { return JSON.parse(sessionStorage.getItem("scai-draft") || "{}"); } catch { return {}; }
}
function writeDraft(d) {
  try { sessionStorage.setItem("scai-draft", JSON.stringify(d)); } catch {}
}

const PRIORITIES = [
  { key: "normal",   label: "Normal",   color: C.textSecondary },
  { key: "high",     label: "High",     color: C.warning },
  { key: "critical", label: "Critical", color: C.alert },
];

export default function ConfigureVisionTask() {
  const navigate = useNavigate();
  const initial = readDraft();
  const tpl = useMemo(() => TEMPLATES.find((t) => t.id === initial.template) || null, [initial.template]);
  const tplId = tpl?.id || "blank";

  // ── Common fields ──────────────────────────────────────────────
  const [name, setName]         = useState(initial.name || (tpl ? `${tpl.name} — NCR` : ""));
  const [description, setDesc]  = useState(initial.description || "");
  const [guidelines, setGuidelines] = useState(initial.guidelines || "");
  const [priority, setPriority] = useState(initial.priority || "normal");
  const [refImages, setRefImages] = useState(initial.refImages || [null, null, null]);

  // ── Type-specific state ────────────────────────────────────────
  // Availability + Share of Shelf
  const [selectionMode, setSelectionMode] = useState(initial.selectionMode || "sku"); // sku | brand | category | focus
  const [selectedSkus, setSelectedSkus]   = useState(initial.selectedSkus || []);
  const [coverageTargets, setCoverageTargets] = useState(initial.coverageTargets || {}); // { skuId: number }
  const [coverageUnit, setCoverageUnit] = useState(initial.coverageUnit || "%"); // "%" | "facings"

  // Cooler models (admin sets rows/columns for Single Door & Double Door)
  const [coolerModels, setCoolerModels] = useState(initial.coolerModels || {
    single_door: { ...DEFAULT_COOLER_MODELS.single_door },
    double_door: { ...DEFAULT_COOLER_MODELS.double_door },
  });

  // POSM
  const [posmTypes, setPosmTypes] = useState(initial.posmTypes || []);

  // Competitor
  const [selectedCompetitors, setSelectedCompetitors] = useState(initial.selectedCompetitors || []);
  const [trackingScope, setTrackingScope] = useState(initial.trackingScope || "both"); // posm | sku | both

  // Planogram
  const [planogramMode, setPlanogramMode] = useState(initial.planogramMode || "upload"); // upload | rules
  const [planogramRules, setPlanogramRules] = useState(initial.planogramRules || []);
  const [rulesText, setRulesText] = useState(initial.rulesText || "");

  // Cooler Purity (models configured above with coolerModels state)

  // AI tasks state
  const [crossSellWindow, setCrossSellWindow] = useState(initial.crossSellWindow || 30);
  const [focusProducts, setFocusProducts] = useState(initial.focusProducts || []);

  const canContinue = name.trim().length >= 3;

  const handleContinue = () => {
    writeDraft({
      ...initial, name, description, guidelines, priority, refImages,
      selectionMode, selectedSkus, coverageTargets, coverageUnit,
      coolerModels,
      posmTypes, selectedCompetitors, trackingScope,
      planogramMode, planogramRules, rulesText,
      crossSellWindow, focusProducts,
    });
    navigate("/create-task/outlets");
  };

  // ── Image helpers ──────────────────────────────────────────────
  const handlePickImage = (idx) => {
    const demo = `https://picsum.photos/seed/${tplId}-${idx}-${Date.now() % 1000}/240/160`;
    setRefImages((prev) => prev.map((v, i) => (i === idx ? demo : v)));
  };
  const handleClearImage = (idx) => {
    setRefImages((prev) => prev.map((v, i) => (i === idx ? null : v)));
  };

  // Generate planogram rules from uploaded images
  const handleGenerateRules = () => {
    const generated = [
      "Top shelf: Coca-Cola 750ml, Coca-Cola 2L (left to right, 3 facings each)",
      "Eye-level shelf: Thums Up 300ml, Sprite 300ml, Fanta 300ml (2 facings each)",
      "Bottom shelf: Maaza 250ml, Minute Maid 500ml (4 facings each)",
      "Cooler door: Coca-Cola 300ml only (minimum 6 facings)",
      "Price tags must be visible on every shelf strip",
    ];
    setPlanogramRules(generated);
    setRulesText(generated.join("\n"));
  };

  return (
    <WizardFrame
      step={2}
      title="Task details"
      subtitle={tpl ? `Configuring "${tpl.name}" task` : "Starting from a blank task"}
      canContinue={canContinue}
      onContinue={handleContinue}
    >
      {/* ── Task name ────────────────────────────────────────────────── */}
      <Field label="Task name" required>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Availability Check — NCR Route 12" style={inputStyle} />
      </Field>

      {/* ── Description ──────────────────────────────────────────────── */}
      <Field label="Description" hint="Optional. Reps see it in their task card">
        <textarea value={description} onChange={(e) => setDesc(e.target.value)} placeholder={tpl?.description || "Instructions for the rep..."} rows={2} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }} />
      </Field>

      {/* ── Task Guidelines ──────────────────────────────────────────── */}
      <Field label="Task Guidelines" hint="Shown to sales reps in the app before they start the task">
        <textarea
          value={guidelines}
          onChange={(e) => setGuidelines(e.target.value)}
          placeholder="e.g. Ensure all shelves are fully stocked before capturing photos. Check top, middle, and bottom shelves. Report any damaged or expired products."
          rows={3}
          style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }}
        />
      </Field>

      {/* ── TYPE-SPECIFIC CONFIG ─────────────────────────────────────── */}
      {(tplId === "availability" || tplId === "share_of_shelf") && (
        <SkuSelectionPanel
          mode={selectionMode}
          setMode={setSelectionMode}
          selected={selectedSkus}
          setSelected={setSelectedSkus}
          showCoverage={tplId === "share_of_shelf"}
          coverageTargets={coverageTargets}
          setCoverageTargets={setCoverageTargets}
          coverageUnit={coverageUnit}
          setCoverageUnit={setCoverageUnit}
        />
      )}

      {tplId === "posm" && (
        <PosmConfigPanel
          posmTypes={posmTypes}
          setPosmTypes={setPosmTypes}
          refImages={refImages}
          onPickImage={handlePickImage}
          onClearImage={handleClearImage}
        />
      )}

      {tplId === "competitor" && (
        <CompetitorConfigPanel
          selected={selectedCompetitors}
          setSelected={setSelectedCompetitors}
          scope={trackingScope}
          setScope={setTrackingScope}
        />
      )}

      {tplId === "planogram" && (
        <PlanogramConfigPanel
          mode={planogramMode}
          setMode={setPlanogramMode}
          refImages={refImages}
          onPickImage={handlePickImage}
          onClearImage={handleClearImage}
          rules={planogramRules}
          rulesText={rulesText}
          setRulesText={setRulesText}
          onGenerate={handleGenerateRules}
        />
      )}

      {tplId === "cooler_purity" && (
        <CoolerModelConfig
          coolerModels={coolerModels}
          setCoolerModels={setCoolerModels}
        />
      )}

      {tplId === "cooler_purity" && (
        <SkuSelectionPanel
          mode={selectionMode}
          setMode={setSelectionMode}
          selected={selectedSkus}
          setSelected={setSelectedSkus}
          showCoverage={true}
          coverageTargets={coverageTargets}
          setCoverageTargets={setCoverageTargets}
          coverageUnit={coverageUnit}
          setCoverageUnit={setCoverageUnit}
        />
      )}

      {tplId === "cross_sell" && (
        <CrossSellConfigPanel
          window={crossSellWindow}
          setWindow={setCrossSellWindow}
        />
      )}

      {tplId === "focus_product" && (
        <FocusProductConfigPanel
          selected={focusProducts}
          setSelected={setFocusProducts}
        />
      )}

      {/* ── Reference images (for non-POSM, non-planogram types) ───── */}
      {tplId !== "posm" && tplId !== "planogram" && tplId !== "cooler_purity" && (
        <Field label="Reference images" hint="Upload reference shots our AI compares against">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {refImages.map((img, i) => (
              <ImageSlot key={i} idx={i} img={img} onPick={() => handlePickImage(i)} onClear={() => handleClearImage(i)} />
            ))}
          </div>
        </Field>
      )}

      {/* ── Priority ─────────────────────────────────────────────────── */}
      <Field label="Priority" hint="Controls where this task sits in the rep's queue">
        <div style={{ display: "flex", gap: 8 }}>
          {PRIORITIES.map((p) => (
            <button
              key={p.key}
              onClick={() => setPriority(p.key)}
              style={{
                padding: "9px 16px", borderRadius: 9,
                background: priority === p.key ? `${p.color}22` : "transparent",
                border: `1px solid ${priority === p.key ? p.color : C.cardBorder}`,
                color: priority === p.key ? p.color : C.textSecondary,
                fontSize: 12.5, fontWeight: 600, cursor: "pointer",
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </Field>
    </WizardFrame>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// COOLER MODEL CONFIG (2 fixed models: Single Door & Double Door)
// ═════════════════════════════════════════════════════════════════════════════
function CoolerModelConfig({ coolerModels, setCoolerModels }) {
  const updateModel = (modelKey, field, value) => {
    setCoolerModels((prev) => ({
      ...prev,
      [modelKey]: { ...prev[modelKey], [field]: parseInt(value) || 0 },
    }));
  };

  const models = [
    { key: "single_door", icon: "🚪" },
    { key: "double_door", icon: "🚪🚪" },
  ];

  return (
    <ConfigSection
      title="Cooler model configuration"
      subtitle="Define the facing capacity (rows and columns) for each cooler model. The sales rep will select the model before capturing the image."
    >
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {models.map(({ key, icon }) => {
          const model = coolerModels[key];
          const totalFacings = (model.rows || 0) * (model.columns || 0);
          return (
            <div
              key={key}
              style={{
                padding: "18px 16px",
                borderRadius: 12,
                background: "rgba(0,201,167,0.04)",
                border: `1.5px solid rgba(0,201,167,0.2)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <span style={{ fontSize: 20 }}>{icon}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary }}>{model.label}</div>
                  <div style={{ fontSize: 11, color: C.textTertiary }}>
                    {totalFacings > 0 ? `${totalFacings} total facings` : "Set rows & columns"}
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {[
                  { field: "rows", placeholder: "Rows" },
                  { field: "columns", placeholder: "Columns" },
                ].map((f) => (
                  <div key={f.field} style={{ flex: 1 }}>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: C.textTertiary, marginBottom: 5 }}>
                      {f.placeholder}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={model[f.field] || ""}
                      onChange={(e) => updateModel(key, f.field, e.target.value)}
                      placeholder="0"
                      style={{
                        width: "100%", boxSizing: "border-box",
                        padding: "8px 10px", borderRadius: 7,
                        background: C.overlay4, border: `1px solid ${C.cardBorder}`,
                        color: C.textPrimary, fontSize: 13, fontFamily: "inherit", outline: "none",
                        textAlign: "center",
                      }}
                    />
                  </div>
                ))}
              </div>
              {totalFacings > 0 && (
                <div style={{
                  marginTop: 10, padding: "6px 10px", borderRadius: 7,
                  background: "rgba(0,201,167,0.08)", textAlign: "center",
                  fontSize: 12, fontWeight: 700, color: C.teal,
                }}>
                  {model.rows} x {model.columns} = {totalFacings} facings
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ConfigSection>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SKU SELECTION PANEL (Availability + Share of Shelf)
// ═════════════════════════════════════════════════════════════════════════════
function SkuSelectionPanel({ mode, setMode, selected, setSelected, showCoverage, coverageTargets, setCoverageTargets, coverageUnit, setCoverageUnit }) {
  const MODES = [
    { key: "sku",      label: "Individual SKUs" },
    { key: "brand",    label: "By brand" },
    { key: "category", label: "By category" },
    { key: "focus",    label: "Focus products" },
  ];

  const items = useMemo(() => {
    switch (mode) {
      case "brand":    return BRANDS.map((b) => ({ id: b, label: b, sub: `${PRODUCTS.filter((p) => p.brand === b).length} SKUs` }));
      case "category": return CATEGORIES.map((c) => ({ id: c, label: c, sub: `${PRODUCTS.filter((p) => p.category === c).length} SKUs` }));
      case "focus":    return PRODUCTS.filter((p) => p.priority).map((p) => ({ id: p.id, label: p.name, sub: p.sku }));
      default:         return PRODUCTS.map((p) => ({ id: p.id, label: p.name, sub: `${p.sku} / ${p.category}` }));
    }
  }, [mode]);

  const toggle = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <ConfigSection
      title={showCoverage ? "SKUs & coverage targets" : "SKUs to check"}
      subtitle={showCoverage
        ? "Select what to measure and set minimum shelf coverage for each"
        : "Select which products, brands or categories to check availability for"
      }
    >
      {/* Unit toggle (Share of Shelf only) */}
      {showCoverage && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.textTertiary }}>Measure in:</span>
          <div style={{
            display: "inline-flex",
            background: C.overlay4,
            border: `1px solid ${C.cardBorder}`,
            borderRadius: 8,
            padding: 2,
          }}>
            {[
              { key: "%",       label: "% of shelf" },
              { key: "facings", label: "No. of facings" },
            ].map((u) => {
              const active = coverageUnit === u.key;
              return (
                <button
                  key={u.key}
                  onClick={() => setCoverageUnit(u.key)}
                  style={{
                    background:    active ? C.teal : "transparent",
                    color:         active ? "#001A14" : C.textTertiary,
                    border:        "none",
                    borderRadius:  6,
                    fontSize:      12,
                    fontWeight:    active ? 700 : 500,
                    padding:       "5px 14px",
                    cursor:        "pointer",
                    fontFamily:    "inherit",
                    transition:    "all 0.18s",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {u.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode selector */}
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        {MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => { setMode(m.key); setSelected([]); }}
            style={chipStyle(mode === m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Selectable list */}
      <div style={{ ...cardBox, maxHeight: 260, overflowY: "auto" }}>
        {items.map((item) => {
          const isOn = selected.includes(item.id);
          return (
            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
              <Checkbox checked={isOn} onChange={() => toggle(item.id)} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{item.label}</div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>{item.sub}</div>
              </div>
              {showCoverage && isOn && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 11, color: C.textTertiary }}>Min</span>
                  <input
                    type="number"
                    min={0}
                    max={coverageUnit === "%" ? 100 : 999}
                    value={coverageTargets[item.id] ?? (coverageUnit === "%" ? 20 : 3)}
                    onChange={(e) => setCoverageTargets((prev) => ({ ...prev, [item.id]: parseInt(e.target.value) || 0 }))}
                    style={{ width: 54, padding: "4px 8px", borderRadius: 6, background: C.overlay5, border: `1px solid ${C.cardBorder}`, color: C.textPrimary, fontSize: 12, textAlign: "center", outline: "none" }}
                  />
                  <span style={{ fontSize: 11, color: C.textTertiary }}>{coverageUnit === "%" ? "%" : "facings"}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 8 }}>
        {selected.length} selected
      </div>
    </ConfigSection>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// POSM CONFIG PANEL
// ═════════════════════════════════════════════════════════════════════════════
function PosmConfigPanel({ posmTypes, setPosmTypes, refImages, onPickImage, onClearImage }) {
  const toggleType = (t) => {
    setPosmTypes((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);
  };

  return (
    <ConfigSection
      title="Promo material setup"
      subtitle="Select POSM types to verify and upload reference images of each"
    >
      {/* POSM type chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {POSM_TYPES.map((t) => {
          const active = posmTypes.includes(t);
          return (
            <button key={t} onClick={() => toggleType(t)} style={chipStyle(active)}>
              {t}
            </button>
          );
        })}
      </div>

      {/* Reference images for POSM */}
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8 }}>
        Upload reference images of your promo materials
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {refImages.map((img, i) => (
          <ImageSlot key={i} idx={i} img={img} onPick={() => onPickImage(i)} onClear={() => onClearImage(i)} label={posmTypes[i] || `POSM ${i + 1}`} />
        ))}
      </div>
      <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 8 }}>
        Reps will photograph the store and AI will match against these references to verify POSM presence.
      </div>
    </ConfigSection>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// COMPETITOR CONFIG PANEL
// ═════════════════════════════════════════════════════════════════════════════
function CompetitorConfigPanel({ selected, setSelected, scope, setScope }) {
  const toggle = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const SCOPE_OPTIONS = [
    { key: "both", label: "POSM + SKUs", desc: "Track both competitor promo materials and product presence" },
    { key: "posm", label: "POSM only",   desc: "Only check for competitor posters, standees, displays" },
    { key: "sku",  label: "SKUs only",   desc: "Only check for competitor products on shelf or cooler" },
  ];

  const selectedComps = COMPETITORS.filter((c) => selected.includes(c.id));

  return (
    <ConfigSection
      title="Competitor setup"
      subtitle="Select which competitors to track and what data to capture"
    >
      {/* What to track */}
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8 }}>What to track</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
        {SCOPE_OPTIONS.map((o) => (
          <div
            key={o.key}
            onClick={() => setScope(o.key)}
            style={{
              cursor: "pointer", padding: "10px 12px", borderRadius: 10,
              background: scope === o.key ? "rgba(0,201,167,0.07)" : C.card,
              border: `1.5px solid ${scope === o.key ? C.teal : C.cardBorder}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <Radio active={scope === o.key} />
              <span style={{ fontSize: 12.5, fontWeight: 700, color: C.textPrimary }}>{o.label}</span>
            </div>
            <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 4 }}>{o.desc}</div>
          </div>
        ))}
      </div>

      {/* Competitor selector */}
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8 }}>Select competitors</div>
      <div style={{ ...cardBox, maxHeight: 280, overflowY: "auto" }}>
        {COMPETITORS.map((comp) => {
          const isOn = selected.includes(comp.id);
          return (
            <div key={comp.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
              <Checkbox checked={isOn} onChange={() => toggle(comp.id)} />
              <img
                src={comp.logo}
                alt={comp.name}
                style={{ width: 28, height: 28, borderRadius: 6, background: "#fff", objectFit: "contain" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{comp.name}</div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>{comp.products.slice(0, 4).join(", ")}{comp.products.length > 4 ? ` +${comp.products.length - 4}` : ""}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected summary */}
      {selectedComps.length > 0 && (
        <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {selectedComps.map((c) => (
            <span key={c.id} style={{ fontSize: 11.5, padding: "4px 10px", borderRadius: 7, background: "rgba(255,92,92,0.12)", border: "1px solid rgba(255,92,92,0.3)", color: "#FF5C5C", fontWeight: 600 }}>
              {c.name}
            </span>
          ))}
        </div>
      )}
    </ConfigSection>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// PLANOGRAM CONFIG PANEL
// ═════════════════════════════════════════════════════════════════════════════
function PlanogramConfigPanel({ mode, setMode, refImages, onPickImage, onClearImage, rules, rulesText, setRulesText, onGenerate }) {
  return (
    <ConfigSection
      title="Planogram setup"
      subtitle="Upload planogram images and AI generates rules, or write rules directly"
    >
      {/* Mode toggle */}
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <button onClick={() => setMode("upload")} style={chipStyle(mode === "upload")}>Upload planogram images</button>
        <button onClick={() => setMode("rules")} style={chipStyle(mode === "rules")}>Write rules directly</button>
      </div>

      {mode === "upload" ? (
        <>
          <div style={{ fontSize: 12, color: C.textSecondary, marginBottom: 10 }}>
            Upload reference photos of ideal planograms for different rack or cooler types. AI will auto-generate placement rules.
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 12 }}>
            {refImages.map((img, i) => (
              <ImageSlot key={i} idx={i} img={img} onPick={() => onPickImage(i)} onClear={() => onClearImage(i)} label={["Main rack", "End-cap", "Cooler"][i] || `Image ${i + 1}`} />
            ))}
          </div>
          {refImages.some(Boolean) && (
            <button onClick={onGenerate} style={tealBtn}>
              Generate rules from images
            </button>
          )}
        </>
      ) : (
        <>
          <div style={{ fontSize: 12, color: C.textSecondary, marginBottom: 10 }}>
            Type or paste planogram rules. One rule per line. Reps and AI will score compliance against these.
          </div>
          <textarea
            value={rulesText}
            onChange={(e) => setRulesText(e.target.value)}
            placeholder={"Top shelf: Coca-Cola 750ml (3 facings, left to right)\nEye-level: Thums Up 300ml, Sprite 300ml (2 facings each)\nBottom shelf: Maaza 250ml (4 facings)"}
            rows={6}
            style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6, fontFamily: "monospace", fontSize: 12.5 }}
          />
        </>
      )}

      {/* Generated / editable rules */}
      {rules.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8 }}>
            Generated rules (editable)
          </div>
          <textarea
            value={rulesText}
            onChange={(e) => setRulesText(e.target.value)}
            rows={rules.length + 1}
            style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6, fontFamily: "monospace", fontSize: 12.5 }}
          />
          <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 6 }}>
            Edit any rule above. Reps see these as checklist items and AI scores against them.
          </div>
        </div>
      )}
    </ConfigSection>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// CROSS-SELL CONFIG PANEL (AI)
// ═════════════════════════════════════════════════════════════════════════════
function CrossSellConfigPanel({ window: win, setWindow }) {
  const data = useMemo(() => getCrossSellOutlets(), []);

  return (
    <ConfigSection
      title="Cross-sell visibility settings"
      subtitle="AI identifies SKUs that were recently sold into stores but had no prior sales history"
      badge="AI Engine"
    >
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textTertiary, marginBottom: 4 }}>Cross-sell window</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 12, color: C.textSecondary }}>Sold in last</span>
            <input
              type="number" min={7} max={90} value={win}
              onChange={(e) => setWindow(parseInt(e.target.value) || 30)}
              style={{ width: 54, padding: "6px 8px", borderRadius: 7, background: C.overlay5, border: `1px solid ${C.cardBorder}`, color: C.textPrimary, fontSize: 13, textAlign: "center", outline: "none" }}
            />
            <span style={{ fontSize: 12, color: C.textSecondary }}>days</span>
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, fontWeight: 600, color: C.textTertiary, marginBottom: 4 }}>No-sales period</div>
          <div style={{ fontSize: 13, color: C.textPrimary, fontWeight: 600, padding: "6px 0" }}>6 months prior</div>
        </div>
      </div>

      {/* Preview of AI recommendations */}
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
        AI-identified stores
        <span style={{ fontSize: 10.5, padding: "2px 7px", borderRadius: 999, background: "rgba(244,114,182,0.15)", color: "#F472B6", fontWeight: 700 }}>
          {data.length} outlets
        </span>
      </div>
      <div style={{ ...cardBox, maxHeight: 200, overflowY: "auto" }}>
        {data.slice(0, 8).map((d) => (
          <div key={d.outlet.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary }}>{d.outlet.name}</div>
              <div style={{ fontSize: 11, color: C.textTertiary }}>{d.outlet.city} / {d.outlet.channel}</div>
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
              {d.skus.map((s) => (
                <span key={s.id} style={{ fontSize: 10, padding: "2px 6px", borderRadius: 5, background: "rgba(244,114,182,0.12)", color: "#F472B6", fontWeight: 600 }}>
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        ))}
        {data.length > 8 && (
          <div style={{ padding: "8px 12px", fontSize: 11.5, color: C.textTertiary, textAlign: "center" }}>
            +{data.length - 8} more outlets
          </div>
        )}
      </div>
      <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 8, lineHeight: 1.5 }}>
        These stores automatically become the outlet target for this task. You can adjust the list in the next step.
      </div>
    </ConfigSection>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// FOCUS PRODUCT CONFIG PANEL (AI)
// ═════════════════════════════════════════════════════════════════════════════
function FocusProductConfigPanel({ selected, setSelected }) {
  const data = useMemo(() => getFocusProductOutlets(), []);
  const focusCandidates = PRODUCTS.filter((p) => p.priority || p.isNew);

  const toggle = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <ConfigSection
      title="Focus / new product setup"
      subtitle="Select which products to verify visibility for. AI finds stores that recently purchased them."
      badge="AI Engine"
    >
      {/* Product picker */}
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8 }}>Select focus or new products</div>
      <div style={{ ...cardBox, maxHeight: 200, overflowY: "auto", marginBottom: 14 }}>
        {focusCandidates.map((p) => {
          const isOn = selected.includes(p.id);
          return (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
              <Checkbox checked={isOn} onChange={() => toggle(p.id)} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary }}>{p.name}</div>
                <div style={{ fontSize: 11, color: C.textTertiary }}>{p.sku}</div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {p.priority && <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 5, background: "rgba(0,201,167,0.14)", color: C.teal, fontWeight: 600 }}>Priority</span>}
                {p.isNew && <span style={{ fontSize: 10, padding: "2px 6px", borderRadius: 5, background: "rgba(52,211,153,0.14)", color: "#34D399", fontWeight: 600 }}>New</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* AI-found stores preview */}
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
        Stores with recent purchases
        <span style={{ fontSize: 10.5, padding: "2px 7px", borderRadius: 999, background: "rgba(52,211,153,0.15)", color: "#34D399", fontWeight: 700 }}>
          {data.length} outlets
        </span>
      </div>
      <div style={{ ...cardBox, maxHeight: 180, overflowY: "auto" }}>
        {data.slice(0, 6).map((d) => (
          <div key={d.outlet.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderBottom: `1px solid ${C.cardBorder}` }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary }}>{d.outlet.name}</div>
              <div style={{ fontSize: 11, color: C.textTertiary }}>{d.outlet.city} / Last order: {d.lastOrder}</div>
            </div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
              {d.skus.map((s) => (
                <span key={s.id} style={{ fontSize: 10, padding: "2px 6px", borderRadius: 5, background: "rgba(52,211,153,0.12)", color: "#34D399", fontWeight: 600 }}>
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        ))}
        {data.length > 6 && (
          <div style={{ padding: "8px 12px", fontSize: 11.5, color: C.textTertiary, textAlign: "center" }}>
            +{data.length - 6} more outlets
          </div>
        )}
      </div>
    </ConfigSection>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// SHARED COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

function ConfigSection({ title, subtitle, badge, children }) {
  return (
    <div style={{ marginBottom: 22, padding: "16px 18px", borderRadius: 12, background: C.card, border: `1px solid ${C.cardBorder}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em" }}>{title}</div>
        {badge && (
          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 999, background: "rgba(244,114,182,0.12)", color: "#F472B6", fontWeight: 700, border: "1px solid rgba(244,114,182,0.3)" }}>
            {badge}
          </span>
        )}
      </div>
      {subtitle && <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 12, lineHeight: 1.45 }}>{subtitle}</div>}
      {children}
    </div>
  );
}

function Field({ label, required, hint, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 7 }}>
        <label style={{ fontSize: 12.5, fontWeight: 700, color: C.textPrimary }}>{label}</label>
        {required && <span style={{ color: C.alert, fontSize: 11 }}>*</span>}
        {hint && <span style={{ fontSize: 11.5, color: C.textTertiary, fontWeight: 500 }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Checkbox({ checked, onChange }) {
  return (
    <div
      onClick={onChange}
      style={{
        width: 18, height: 18, borderRadius: 5, cursor: "pointer", flexShrink: 0,
        background: checked ? C.teal : "transparent",
        border: `1.5px solid ${checked ? C.teal : C.cardBorder}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      {checked && (
        <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
          <path d="M3 8l3.5 3.5L13 5" stroke="#001A14" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

function Radio({ active }) {
  return (
    <div style={{ width: 16, height: 16, borderRadius: "50%", border: `1.5px solid ${active ? C.teal : C.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {active && <div style={{ width: 7, height: 7, borderRadius: "50%", background: C.teal }} />}
    </div>
  );
}

function ImageSlot({ idx, img, onPick, onClear, label }) {
  if (img) {
    return (
      <div style={{ position: "relative", aspectRatio: "3/2", borderRadius: 10, overflow: "hidden", border: `1px solid ${C.cardBorder}`, background: "#000" }}>
        <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <button onClick={onClear} style={{ position: "absolute", top: 5, right: 5, width: 20, height: 20, borderRadius: 5, background: "rgba(0,0,0,0.7)", border: "1px solid var(--c-overlay-20)", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="9" height="9" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "3px 7px", background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)", fontSize: 10.5, fontWeight: 600, color: "#fff" }}>
          {label || `Ref ${idx + 1}`}
        </div>
      </div>
    );
  }
  return (
    <button
      onClick={onPick}
      style={{
        aspectRatio: "3/2", borderRadius: 10, border: `1.5px dashed ${C.cardBorder}`,
        background: C.overlay2, color: C.textSecondary, cursor: "pointer",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 4, fontSize: 11.5, fontWeight: 600,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="3" width="12" height="10" rx="2" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3" />
      </svg>
      {label || `Slot ${idx + 1}`}
    </button>
  );
}

// ─── Shared styles ───────────────────────────────────────────────────────────
const inputStyle = {
  width: "100%", padding: "10px 13px", borderRadius: 9,
  background: C.overlay3, border: `1px solid ${C.cardBorder}`,
  color: C.textPrimary, fontSize: 13, fontFamily: "inherit", outline: "none",
};

const cardBox = {
  background: C.overlay2,
  border: `1px solid ${C.cardBorder}`,
  borderRadius: 10,
};

function chipStyle(active) {
  return {
    padding: "7px 13px", borderRadius: 8,
    background: active ? "#00C9A7" : "transparent",
    border: `1px solid ${active ? C.teal : C.cardBorder}`,
    color: active ? "#001A14" : C.textSecondary,
    fontSize: 12, fontWeight: 600, cursor: "pointer",
  };
}

const tealBtn = {
  padding: "9px 16px", borderRadius: 9,
  background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
  border: "none", color: "#001A14",
  fontSize: 12.5, fontWeight: 700, cursor: "pointer",
  boxShadow: `0 4px 12px rgba(0,201,167,0.25)`,
};
