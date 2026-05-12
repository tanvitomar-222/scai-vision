import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Shared onboarding step definitions ──────────────────────────────────────
const OB_STEPS = [
  { num: 1, label: "Products"       },
  { num: 2, label: "Product images" },
  { num: 3, label: "Outlets"        },
];

// ─── Progress Stepper ────────────────────────────────────────────────────────
function ProgressStepper({ currentStep, onSkip }) {
  return (
    <div style={{
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      padding:        "24px 40px",
      borderBottom:   `1px solid ${C.cardBorder}`,
      background:     C.card,
      flexShrink:     0,
      position:       "relative",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {OB_STEPS.map((step, i) => {
          const done   = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div key={step.num} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                {/* Circle */}
                <div style={{
                  width:          32,
                  height:         32,
                  borderRadius:   "50%",
                  background:     done   ? C.teal
                                : active ? "rgba(0,201,167,0.15)"
                                         : C.overlay5,
                  border:         done   ? "none"
                                : active ? `2px solid ${C.teal}`
                                         : `2px solid ${C.cardBorder}`,
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "center",
                  transition:     "all 0.25s ease",
                  boxShadow:      active ? `0 0 12px rgba(0,201,167,0.3)` : "none",
                }}>
                  {done ? (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2.5 6.5l3 3L10.5 3.5" stroke="#001A14" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{
                      fontSize:   11,
                      fontWeight: 700,
                      color:      active ? C.teal : C.textTertiary,
                    }}>{step.num}</span>
                  )}
                </div>
                {/* Label */}
                <span style={{
                  fontSize:     11,
                  fontWeight:   active ? 700 : 500,
                  color:        done   ? C.textSecondary
                              : active ? C.teal
                                       : C.textTertiary,
                  letterSpacing:"-0.01em",
                  whiteSpace:   "nowrap",
                  transition:   "color 0.25s",
                }}>{step.label}</span>
              </div>

              {/* Connector line */}
              {i < OB_STEPS.length - 1 && (
                <div style={{
                  width:        60,
                  height:       2,
                  margin:       "0 8px",
                  marginBottom: 20,
                  background:   done
                    ? `linear-gradient(90deg, ${C.teal}, rgba(0,201,167,0.4))`
                    : `var(--c-overlay-7)`,
                  borderRadius: 1,
                  transition:   "background 0.3s",
                }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Skip onboarding link */}
      <button
        onClick={onSkip}
        style={{
          position:     "absolute",
          right:        40,
          top:          "50%",
          transform:    "translateY(-50%)",
          background:   "none",
          border:       "none",
          color:        C.textTertiary,
          fontSize:     13,
          fontWeight:   500,
          cursor:       "pointer",
          fontFamily:   "inherit",
          letterSpacing:"-0.01em",
          transition:   "color 0.18s",
          padding:      0,
          paddingBottom:20,
        }}
        onMouseEnter={e => e.currentTarget.style.color = C.textSecondary}
        onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
      >
        Skip onboarding →
      </button>
    </div>
  );
}

// ─── Green check icon ─────────────────────────────────────────────────────────
function GreenCheckIcon() {
  return (
    <div style={{
      width:          64,
      height:         64,
      borderRadius:   "50%",
      background:     "rgba(0,228,160,0.12)",
      border:         `2px solid ${C.success}`,
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      animation:      "checkPop 0.4s cubic-bezier(.34,1.56,.64,1) both",
    }}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M5 14l7 7L23 7" stroke={C.success} strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ─── Template field definitions ───────────────────────────────────────────────
const REQUIRED_FIELDS = [
  "Product name *", "Product code *", "SKU / Barcode *",
  "Brand *", "Category *", "MRP *",
];
const OPTIONAL_FIELDS = [
  "Sub-category", "Pack size", "Unit of measure",
  "Planogram position", "Is active (Y/N)",
];

// ─── Preview rows after simulated upload ─────────────────────────────────────
const PREVIEW_ROWS = [
  { name: "Sprite 250ml Pet",       sku: "SKU-001", brand: "Coca-Cola", category: "Beverages" },
  { name: "Lay's Classic Salted 26g", sku: "SKU-002", brand: "PepsiCo",  category: "Snacks"    },
  { name: "Amul Butter 100g",        sku: "SKU-003", brand: "Amul",     category: "Dairy"     },
];

// ─── Upload Excel Panel ───────────────────────────────────────────────────────
function UploadExcelPanel({ onDataReady }) {
  const [dragOver,  setDragOver]  = useState(false);
  const [uploaded,  setUploaded]  = useState(false);
  const [simHov,    setSimHov]    = useState(false);

  function simulateUpload() {
    setUploaded(true);
    onDataReady(true);
  }

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      {!uploaded ? (
        <>
          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); simulateUpload(); }}
            onClick={() => simulateUpload()}
            style={{
              border:         `2px dashed ${dragOver ? C.teal : "rgba(0,201,167,0.30)"}`,
              borderRadius:   16,
              height:         180,
              display:        "flex",
              flexDirection:  "column",
              alignItems:     "center",
              justifyContent: "center",
              gap:            8,
              cursor:         "pointer",
              background:     dragOver ? "rgba(0,201,167,0.03)" : "transparent",
              transition:     "all 0.2s ease",
              position:       "relative",
            }}
          >
            {/* Upload icon */}
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M32 32l-8-8-8 8" stroke={C.teal} strokeWidth="2.5"
                    strokeLinecap="round" strokeLinejoin="round" />
              <path d="M24 24v18" stroke={C.teal} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M40.9 36.9A10 10 0 0034 18h-2.3A16 16 0 106 34.5"
                    stroke={C.teal} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
              Drag and drop your Excel file here
            </div>
            <div style={{ fontSize: 13, color: C.textTertiary }}>
              or{" "}
              <span style={{ color: C.teal, textDecoration: "underline", cursor: "pointer" }}>
                click to browse
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 2 }}>
              .xlsx, .csv accepted · Max 10MB
            </div>

            {/* Simulate upload button */}
            <button
              onClick={e => { e.stopPropagation(); simulateUpload(); }}
              onMouseEnter={() => setSimHov(true)}
              onMouseLeave={() => setSimHov(false)}
              style={{
                position:     "absolute",
                bottom:       14,
                right:        16,
                background:   "none",
                border:       `1px dashed ${simHov ? C.textSecondary : C.textTertiary}`,
                borderRadius: 8,
                color:        simHov ? C.textSecondary : C.textTertiary,
                fontSize:     11.5,
                fontWeight:   500,
                padding:      "5px 12px",
                cursor:       "pointer",
                fontFamily:   "inherit",
                transition:   "all 0.18s",
              }}
            >
              Simulate upload →
            </button>
          </div>

          {/* Template field pills */}
          <div style={{ marginTop: 24 }}>
            <div style={{
              fontSize:      10.5,
              fontWeight:    700,
              color:         C.textTertiary,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom:  12,
            }}>
              Template includes these fields:
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {REQUIRED_FIELDS.map(f => (
                <span key={f} style={{
                  fontSize:     12,
                  fontWeight:   600,
                  color:        C.teal,
                  border:       `1px solid rgba(0,201,167,0.35)`,
                  background:   "rgba(0,201,167,0.06)",
                  padding:      "4px 11px",
                  borderRadius: 8,
                }}>{f}</span>
              ))}
              {OPTIONAL_FIELDS.map(f => (
                <span key={f} style={{
                  fontSize:     12,
                  fontWeight:   500,
                  color:        C.textTertiary,
                  border:       `1px solid ${C.cardBorder}`,
                  background:   C.overlay2,
                  padding:      "4px 11px",
                  borderRadius: 8,
                }}>{f}</span>
              ))}
            </div>

            <div style={{ fontSize: 11.5, color: C.textTertiary, marginBottom: 16 }}>
              <span style={{ color: C.teal }}>*</span> Required fields
            </div>

            {/* Helpful links */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button style={{
                background: "none", border: "none", color: C.teal,
                fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", padding: 0,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1.5" y="1.5" width="11" height="11" rx="2" stroke={C.teal} strokeWidth="1.4" />
                  <path d="M4 7h6M4 4.5h6M4 9.5h4" stroke={C.teal} strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                View sample data
              </button>
              <span style={{ color: C.textTertiary, fontSize: 12 }}>·</span>
              <button style={{
                background: "none", border: "none", color: C.teal,
                fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", padding: 0,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5.5" stroke={C.teal} strokeWidth="1.4" />
                  <path d="M7 5v3M7 9.5v.5" stroke={C.teal} strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                Read upload guide
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ── Success state ─────────────────────────────────────────────────── */
        <div className="scale-in" style={{
          border:       `2px solid ${C.success}`,
          borderRadius: 16,
          padding:      "32px 32px 24px",
          background:   "rgba(0,228,160,0.03)",
        }}>
          <div style={{
            display:       "flex",
            flexDirection: "column",
            alignItems:    "center",
            gap:           12,
            marginBottom:  24,
            textAlign:     "center",
          }}>
            <GreenCheckIcon />
            <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
              products_master.xlsx
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.success }}>
              87 products imported successfully · 0 errors
            </div>
          </div>

          {/* Mini preview table */}
          <div style={{
            background:   C.card,
            borderRadius: 10,
            border:       `1px solid ${C.cardBorder}`,
            overflow:     "hidden",
          }}>
            {/* Header */}
            <div style={{
              display:             "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              padding:             "10px 16px",
              borderBottom:        `1px solid ${C.cardBorder}`,
              background:          C.overlay2,
            }}>
              {["Product name", "SKU", "Brand", "Category"].map(h => (
                <div key={h} style={{
                  fontSize: 10.5, fontWeight: 700, color: C.textTertiary,
                  letterSpacing: "0.06em", textTransform: "uppercase",
                }}>{h}</div>
              ))}
            </div>
            {/* Rows */}
            {PREVIEW_ROWS.map((row, i) => (
              <div key={i} style={{
                display:             "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr",
                padding:             "10px 16px",
                borderBottom:        i < PREVIEW_ROWS.length - 1 ? `1px solid var(--c-overlay-4)` : "none",
              }}>
                <div style={{ fontSize: 12.5, color: C.textPrimary, fontWeight: 500 }}>{row.name}</div>
                <div style={{ fontSize: 12, color: C.textSecondary, fontFamily: "monospace" }}>{row.sku}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{row.brand}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{row.category}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 10, paddingLeft: 4 }}>
            and 84 more products...
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Reusable input ───────────────────────────────────────────────────────────
function Field({ label, placeholder, optional, type = "text", value, onChange, span2 = false }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ gridColumn: span2 ? "span 2" : "span 1" }}>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        focused ? C.textSecondary : C.textTertiary,
        marginBottom: 6,
        letterSpacing:"-0.01em",
        transition:   "color 0.18s",
      }}>
        {label}
        {optional && (
          <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 400, color: C.textTertiary }}>
            (optional)
          </span>
        )}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value || ""}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width:      "100%",
          boxSizing:  "border-box",
          background: "#1E293B",
          border:     `1.5px solid ${focused ? C.teal : "#2A3A52"}`,
          borderRadius: 9,
          padding:    "10px 13px",
          color:      C.textPrimary,
          fontSize:   13.5,
          fontFamily: "inherit",
          outline:    "none",
          transition: "border-color 0.18s",
          boxShadow:  focused ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
        }}
      />
    </div>
  );
}

// ─── Reusable select ──────────────────────────────────────────────────────────
function SelectField({ label, options, optional, value, onChange, span2 = false }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ gridColumn: span2 ? "span 2" : "span 1" }}>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        C.textTertiary,
        marginBottom: 6,
        letterSpacing:"-0.01em",
      }}>
        {label}
        {optional && (
          <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 400, color: C.textTertiary }}>
            (optional)
          </span>
        )}
      </label>
      <select
        value={value || ""}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width:        "100%",
          boxSizing:    "border-box",
          background:   "#1E293B",
          border:       `1.5px solid ${focused ? C.teal : "#2A3A52"}`,
          borderRadius: 9,
          padding:      "10px 13px",
          color:        value ? C.textPrimary : C.textTertiary,
          fontSize:     13.5,
          fontFamily:   "inherit",
          outline:      "none",
          cursor:       "pointer",
          appearance:   "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M3 4.5l3 3 3-3' stroke='%234A6584' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundRepeat:   "no-repeat",
          backgroundPosition: "calc(100% - 12px) center",
          transition:   "border-color 0.18s",
        }}
      >
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}
                  style={{ background: "#1E293B", color: C.textPrimary }}>
            {o.label ?? o}
          </option>
        ))}
      </select>
    </div>
  );
}

// ─── Toggle switch ────────────────────────────────────────────────────────────
function Toggle({ label, optional, value, onChange }) {
  return (
    <div>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        C.textTertiary,
        marginBottom: 6,
        letterSpacing:"-0.01em",
      }}>
        {label}
        {optional && (
          <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 400, color: C.textTertiary }}>
            (optional)
          </span>
        )}
      </label>
      <div style={{
        display:    "flex",
        alignItems: "center",
        gap:        10,
        padding:    "10px 13px",
        background: "#1E293B",
        border:     `1.5px solid #2A3A52`,
        borderRadius: 9,
        height:     44,
        boxSizing:  "border-box",
      }}>
        <span style={{
          fontSize:   13,
          color:      !value ? C.textPrimary : C.textTertiary,
          fontWeight: !value ? 600 : 400,
        }}>Inactive</span>
        <div
          onClick={() => onChange(!value)}
          style={{
            width:        40,
            height:       22,
            borderRadius: 11,
            background:   value ? C.teal : C.overlay10,
            position:     "relative",
            cursor:       "pointer",
            transition:   "background 0.22s ease",
            flexShrink:   0,
          }}
        >
          <div style={{
            position:   "absolute",
            top:        3,
            left:       value ? 21 : 3,
            width:      16,
            height:     16,
            borderRadius:"50%",
            background: "#fff",
            transition: "left 0.22s ease",
            boxShadow:  "0 1px 4px rgba(0,0,0,0.3)",
          }} />
        </div>
        <span style={{
          fontSize:   13,
          color:      value ? C.teal : C.textTertiary,
          fontWeight: value ? 600 : 400,
        }}>Active</span>
      </div>
    </div>
  );
}

// ─── Category tag pills (multi-select) ───────────────────────────────────────
const CATEGORY_OPTS = ["Beverages", "Snacks", "Dairy", "Personal care", "Home care", "Confectionery", "Frozen"];

function CategoryPills({ selected, onToggle }) {
  return (
    <div>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        C.textTertiary,
        marginBottom: 8,
        letterSpacing:"-0.01em",
      }}>
        Category tags{" "}
        <span style={{ fontSize: 11, fontWeight: 400, color: C.textTertiary }}>(optional)</span>
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {CATEGORY_OPTS.map(cat => {
          const active = selected.includes(cat);
          return (
            <button
              key={cat}
              onClick={() => onToggle(cat)}
              style={{
                background:   active ? C.teal : "#1E293B",
                border:       `1.5px solid ${active ? C.teal : "#2A3A52"}`,
                borderRadius: 20,
                color:        active ? "#001A14" : C.textSecondary,
                fontSize:     12.5,
                fontWeight:   active ? 700 : 500,
                padding:      "7px 15px",
                cursor:       "pointer",
                fontFamily:   "inherit",
                transition:   "all 0.18s ease",
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Add Manually Panel ───────────────────────────────────────────────────────
function AddManuallyPanel({ onDataReady }) {
  const emptyForm = {
    name: "", code: "", sku: "", brand: "", category: "",
    subcategory: "", mrp: "", packSize: "", uom: "",
    barcode: "", planogram: "", isActive: true, categoryTags: [],
  };
  const [form,    setForm]    = useState(emptyForm);
  const [products, setProducts] = useState([]);
  const [toast,   setToast]   = useState(false);

  function setF(key) {
    return (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  }

  function addProduct() {
    if (!form.name.trim()) return;
    const updated = [...products, { ...form, id: Date.now() }];
    setProducts(updated);
    onDataReady(updated.length > 0);
    setForm(emptyForm);
    setToast(true);
    setTimeout(() => setToast(false), 2200);
  }

  function removeProduct(id) {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    onDataReady(updated.length > 0);
  }

  function toggleTag(cat) {
    setForm(f => ({
      ...f,
      categoryTags: f.categoryTags.includes(cat)
        ? f.categoryTags.filter(c => c !== cat)
        : [...f.categoryTags, cat],
    }));
  }

  const CATEGORY_SELECT = [
    { value: "", label: "Select category" },
    ...["Beverages", "Snacks", "Dairy", "Personal care", "Home care", "Confectionery", "Frozen"]
      .map(c => ({ value: c, label: c })),
  ];
  const UOM_OPTS = [
    { value: "", label: "Select unit" },
    ...["ml", "L", "g", "kg", "pcs", "pack", "dozen"].map(u => ({ value: u, label: u })),
  ];

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position:     "fixed",
          bottom:       96,
          left:         "50%",
          transform:    "translateX(-50%)",
          background:   "rgba(0,228,160,0.15)",
          border:       `1px solid ${C.success}`,
          borderRadius: 10,
          padding:      "10px 20px",
          color:        C.success,
          fontSize:     13.5,
          fontWeight:   600,
          zIndex:       100,
          animation:    "scaleIn 0.25s ease both",
          pointerEvents:"none",
        }}>
          ✓ Product added!
        </div>
      )}

      {/* Form card */}
      <div style={{
        background:   C.card,
        border:       `1px solid ${C.cardBorder}`,
        borderRadius: 16,
        padding:      "24px 24px 20px",
      }}>
        <div style={{
          fontSize:     16,
          fontWeight:   700,
          color:        C.textPrimary,
          letterSpacing:"-0.02em",
          marginBottom: 20,
        }}>
          Add a new product
        </div>

        <div style={{
          display:             "grid",
          gridTemplateColumns: "1fr 1fr",
          gap:                 16,
        }}>
          {/* Row 1 — Product name full width */}
          <Field label="Product name" placeholder="e.g. Sprite 250ml Pet" span2
                 value={form.name} onChange={setF("name")} />

          {/* Row 2 — Product code + SKU / Barcode */}
          <Field label="Product code" placeholder="e.g. PROD-001"
                 value={form.code} onChange={setF("code")} />
          <Field label="SKU / Barcode" placeholder="e.g. 8901234567890"
                 value={form.sku} onChange={setF("sku")} />

          {/* Row 3 — Brand + Category */}
          <Field label="Brand" placeholder="e.g. Coca-Cola"
                 value={form.brand} onChange={setF("brand")} />
          <SelectField label="Category" options={CATEGORY_SELECT}
                       value={form.category} onChange={setF("category")} />

          {/* Row 4 — Sub-category + MRP */}
          <Field label="Sub-category" placeholder="e.g. Carbonated drinks" optional
                 value={form.subcategory} onChange={setF("subcategory")} />
          <Field label="MRP (₹)" placeholder="e.g. 20.00" type="number"
                 value={form.mrp} onChange={setF("mrp")} />

          {/* Row 5 — Pack size + Unit of measure */}
          <Field label="Pack size" placeholder="e.g. 250" optional
                 value={form.packSize} onChange={setF("packSize")} />
          <SelectField label="Unit of measure" options={UOM_OPTS} optional
                       value={form.uom} onChange={setF("uom")} />

          {/* Row 6 — Barcode + Planogram position */}
          <Field label="Barcode (EAN/UPC)" placeholder="e.g. 5000112637922" optional
                 value={form.barcode} onChange={setF("barcode")} />
          <Field label="Planogram position" placeholder="e.g. Eye level — Section A" optional
                 value={form.planogram} onChange={setF("planogram")} />

          {/* Row 7 — Is active toggle (full width) */}
          <div style={{ gridColumn: "span 2", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Toggle label="Product status" optional
                    value={form.isActive}
                    onChange={v => setForm(f => ({ ...f, isActive: v }))} />
            <div /> {/* spacer */}
          </div>

          {/* Row 8 — Category tags multi-select */}
          <div style={{ gridColumn: "span 2" }}>
            <CategoryPills selected={form.categoryTags} onToggle={toggleTag} />
          </div>
        </div>

        {/* Add button */}
        <button
          onClick={addProduct}
          style={{
            marginTop:    20,
            background:   form.name.trim() ? C.teal : C.overlay6,
            border:       "none",
            borderRadius: 10,
            color:        form.name.trim() ? "#001A14" : C.textTertiary,
            fontSize:     13.5,
            fontWeight:   700,
            padding:      "11px 24px",
            cursor:       form.name.trim() ? "pointer" : "default",
            fontFamily:   "inherit",
            transition:   "all 0.18s ease",
            display:      "flex",
            alignItems:   "center",
            gap:          6,
          }}
        >
          ＋ Add product
        </button>
      </div>

      {/* Products counter + list */}
      <div style={{ marginTop: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary }}>
            Products added so far
          </span>
          <div style={{
            background:   products.length > 0 ? "rgba(0,201,167,0.12)" : C.overlay5,
            border:       `1px solid ${products.length > 0 ? "rgba(0,201,167,0.3)" : C.cardBorder}`,
            borderRadius: 20,
            padding:      "2px 10px",
            fontSize:     11.5,
            fontWeight:   700,
            color:        products.length > 0 ? C.teal : C.textTertiary,
          }}>
            {products.length} product{products.length !== 1 ? "s" : ""}
          </div>
        </div>

        {products.length === 0 ? (
          <div style={{ padding: "16px 0", fontSize: 13, color: C.textTertiary, fontStyle: "italic" }}>
            No products added yet — add your first one above
          </div>
        ) : (
          <div style={{
            background:   C.card,
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 12,
            overflow:     "hidden",
          }}>
            {/* Header */}
            <div style={{
              display:             "grid",
              gridTemplateColumns: "2fr 1fr 1fr 80px",
              padding:             "9px 16px",
              borderBottom:        `1px solid ${C.cardBorder}`,
              background:          C.overlay2,
            }}>
              {["Product name", "SKU", "Brand", ""].map((h, i) => (
                <div key={i} style={{
                  fontSize:     10.5,
                  fontWeight:   700,
                  color:        C.textTertiary,
                  letterSpacing:"0.06em",
                  textTransform:"uppercase",
                }}>{h}</div>
              ))}
            </div>
            {products.map((p, i) => (
              <div key={p.id} style={{
                display:             "grid",
                gridTemplateColumns: "2fr 1fr 1fr 80px",
                padding:             "10px 16px",
                alignItems:          "center",
                borderBottom:        i < products.length - 1 ? `1px solid var(--c-overlay-4)` : "none",
              }}>
                <div style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>{p.name}</div>
                <div style={{ fontSize: 12.5, color: C.textSecondary, fontFamily: "monospace" }}>
                  {p.sku || p.code || "—"}
                </div>
                <div style={{ fontSize: 12.5, color: C.textSecondary }}>{p.brand || "—"}</div>
                <button
                  onClick={() => removeProduct(p.id)}
                  style={{
                    background: "none", border: "none",
                    color: C.alert, fontSize: 12, fontWeight: 600,
                    cursor: "pointer", fontFamily: "inherit", padding: 0,
                  }}
                >
                  ✕ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Connect API Panel ────────────────────────────────────────────────────────
function ConnectAPIPanel({ onDataReady }) {
  const [platform,   setPlatform]   = useState("");
  const [endpoint,   setEndpoint]   = useState("");
  const [apiKey,     setApiKey]     = useState("");
  const [dataFormat, setDataFormat] = useState("JSON");
  const [connStatus, setConnStatus] = useState(null); // null | "loading" | "success" | "error"
  const [epFocused,  setEpFocused]  = useState(false);
  const [keyFocused, setKeyFocused] = useState(false);

  const PLATFORMS = [
    { value: "",               label: "Select your platform"    },
    { value: "salescode-sfa",  label: "Salescode SFA"           },
    { value: "sap",            label: "SAP Distribution"        },
    { value: "oracle",         label: "Oracle ERP"              },
    { value: "custom-rest",    label: "Custom REST API"         },
    { value: "other",          label: "Other"                   },
  ];

  function testConnection() {
    setConnStatus("loading");
    setTimeout(() => {
      setConnStatus("success");
      onDataReady(true);
    }, 2000);
  }

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      <div style={{
        background:   C.card,
        border:       `1px solid ${C.cardBorder}`,
        borderRadius: 16,
        padding:      "24px",
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em", marginBottom: 5 }}>
          Connect your existing system
        </div>
        <div style={{ fontSize: 13, color: C.textSecondary, marginBottom: 20 }}>
          Pull your product catalogue directly from your ERP, PIM, or trade system.
        </div>

        {/* Platform select */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
            Select your platform
          </label>
          <select
            value={platform}
            onChange={e => { setPlatform(e.target.value); setConnStatus(null); }}
            style={{
              width:        "100%",
              boxSizing:    "border-box",
              background:   "#1E293B",
              border:       `1.5px solid #2A3A52`,
              borderRadius: 9,
              padding:      "10px 13px",
              color:        platform ? C.textPrimary : C.textTertiary,
              fontSize:     13.5,
              fontFamily:   "inherit",
              outline:      "none",
              cursor:       "pointer",
              appearance:   "none",
              backgroundImage:`url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M3 4.5l3 3 3-3' stroke='%234A6584' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
              backgroundRepeat:   "no-repeat",
              backgroundPosition: "calc(100% - 12px) center",
            }}
          >
            {PLATFORMS.map(p => (
              <option key={p.value} value={p.value}
                      style={{ background: "#1E293B", color: C.textPrimary }}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {platform && (
          <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Endpoint */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
                API endpoint URL
              </label>
              <input
                value={endpoint}
                onChange={e => setEndpoint(e.target.value)}
                onFocus={() => setEpFocused(true)}
                onBlur={() => setEpFocused(false)}
                placeholder="https://api.yoursystem.com/v1/products"
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "#1E293B",
                  border: `1.5px solid ${epFocused ? C.teal : "#2A3A52"}`,
                  borderRadius: 9, padding: "10px 13px",
                  color: C.textPrimary, fontSize: 13.5,
                  fontFamily: "inherit", outline: "none",
                  transition: "border-color 0.18s",
                  boxShadow: epFocused ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
                }}
              />
            </div>

            {/* API key */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
                API key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                onFocus={() => setKeyFocused(true)}
                onBlur={() => setKeyFocused(false)}
                placeholder="Enter your API key"
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "#1E293B",
                  border: `1.5px solid ${keyFocused ? C.teal : "#2A3A52"}`,
                  borderRadius: 9, padding: "10px 13px",
                  color: C.textPrimary, fontSize: 13.5,
                  fontFamily: "inherit", outline: "none",
                  transition: "border-color 0.18s",
                  boxShadow: keyFocused ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
                }}
              />
            </div>

            {/* Data format */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 8 }}>
                Data format
              </label>
              <div style={{ display: "flex", gap: 20 }}>
                {["JSON", "XML"].map(fmt => (
                  <label key={fmt} style={{
                    display: "flex", alignItems: "center", gap: 8,
                    cursor: "pointer", fontSize: 13.5,
                    color: dataFormat === fmt ? C.textPrimary : C.textSecondary,
                    fontWeight: dataFormat === fmt ? 600 : 400,
                  }}>
                    <div
                      onClick={() => setDataFormat(fmt)}
                      style={{
                        width: 18, height: 18, borderRadius: "50%",
                        border: `2px solid ${dataFormat === fmt ? C.teal : "#2A3A52"}`,
                        background: dataFormat === fmt ? "rgba(0,201,167,0.12)" : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.18s", cursor: "pointer", flexShrink: 0,
                      }}
                    >
                      {dataFormat === fmt && (
                        <div style={{
                          width: 8, height: 8, borderRadius: "50%", background: C.teal,
                        }} />
                      )}
                    </div>
                    {fmt}
                  </label>
                ))}
              </div>
            </div>

            {/* Test connection */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <button
                onClick={testConnection}
                disabled={connStatus === "loading"}
                style={{
                  background: "transparent",
                  border: `1.5px solid ${C.teal}`,
                  borderRadius: 9,
                  color: C.teal,
                  fontSize: 13.5, fontWeight: 700,
                  padding: "10px 22px",
                  cursor: connStatus === "loading" ? "default" : "pointer",
                  fontFamily: "inherit",
                  transition: "all 0.18s",
                  display: "flex", alignItems: "center", gap: 8,
                  opacity: connStatus === "loading" ? 0.7 : 1,
                }}
                onMouseEnter={e => { if (connStatus !== "loading") e.currentTarget.style.background = "rgba(0,201,167,0.06)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
              >
                {connStatus === "loading" ? (
                  <>
                    <div style={{
                      width: 14, height: 14,
                      border: `2px solid rgba(0,201,167,0.3)`,
                      borderTop: `2px solid ${C.teal}`,
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }} />
                    Testing...
                  </>
                ) : "Test connection"}
              </button>

              {connStatus === "success" && (
                <div className="scale-in" style={{
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 13, fontWeight: 600, color: C.success,
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke={C.success} strokeWidth="1.5" />
                    <path d="M5 8l2 2 4-4" stroke={C.success} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Connection successful — 87 products found
                </div>
              )}
              {connStatus === "error" && (
                <div className="scale-in" style={{
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 13, fontWeight: 600, color: C.alert,
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke={C.alert} strokeWidth="1.5" />
                    <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke={C.alert} strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Connection failed — check your API key
                </div>
              )}
            </div>

            {/* Help note */}
            <div style={{
              display: "flex", alignItems: "flex-start", gap: 10,
              padding: "13px 16px",
              background: "rgba(10,132,255,0.06)",
              border: `1px solid rgba(10,132,255,0.2)`,
              borderRadius: 10, marginTop: 4,
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
                   style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="8" cy="8" r="7" stroke="#0A84FF" strokeWidth="1.5" />
                <path d="M8 7v5M8 5v.5" stroke="#0A84FF" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.5 }}>
                Need help integrating? Our team can assist. Contact{" "}
                <a href="mailto:integrations@salescode.ai" style={{
                  color: C.teal, textDecoration: "none", fontWeight: 600,
                }}>
                  integrations@salescode.ai
                </a>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ProductOnboarding() {
  const navigate = useNavigate();

  const [method,       setMethod]      = useState("upload");
  const [hasData,      setHasData]     = useState(false);
  const [hovBack,      setHovBack]     = useState(false);
  const [hovContinue,  setHovContinue] = useState(false);
  const [hovSkip,      setHovSkip]     = useState(false);

  // Inject keyframes once
  useEffect(() => {
    const id = "product-onboarding-kf";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = KEYFRAMES;
      document.head.appendChild(s);
    }
  }, []);

  // Reset hasData on method switch
  useEffect(() => { setHasData(false); }, [method]);

  // ── Method card definitions ───────────────────────────────────────────────
  const METHODS = [
    {
      key:         "upload",
      recommended: true,
      title:       "Upload Excel",
      desc:        "Bulk upload using our template. Fastest for large catalogues.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : "#0A2E28",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 14V3M7 7l4-4 4 4"
                  stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 16v1a2 2 0 002 2h12a2 2 0 002-2v-1"
                  stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8"
                  strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
    {
      key:         "manual",
      recommended: false,
      title:       "Add manually",
      desc:        "Add products one by one using a form. Good for small catalogues.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : C.overlay4,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect x="3" y="3" width="16" height="16" rx="3"
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8" />
            <path d="M7 8h8M7 12h5"
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8"
                  strokeLinecap="round" />
            <path d="M13 15.5l1.5-1.5 2 2-1.5 1.5L13 15.5z"
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.4"
                  strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ),
    },
    {
      key:         "api",
      recommended: false,
      title:       "Connect via API",
      desc:        "Sync your product catalogue from an ERP, PIM, or trade system.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : C.overlay4,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="3"
                    stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8" />
            <path d="M11 3v2M11 17v2M3 11H5M17 11h2M5.5 5.5l1.5 1.5M15 15l1.5 1.5M15 5.5L13.5 7M6.5 15L5 16.5"
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8"
                  strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
  ];

  return (
    <div style={{
      display:       "flex",
      flexDirection: "column",
      height:        "100vh",
      background:    C.bg,
      fontFamily:    "Inter, sans-serif",
      overflow:      "hidden",
    }}>
      {/* Nav */}
      <AppNavBar activePage="dashboard" />

      {/* Stepper — Step 1 active */}
      <ProgressStepper currentStep={1} onSkip={() => navigate("/home")} />

      {/* Scrollable body */}
      <div style={{
        flex:          1,
        overflowY:     "auto",
        overflowX:     "hidden",
        paddingBottom: 100,
      }}>
        <div style={{
          maxWidth: 920,
          margin:   "0 auto",
          padding:  "36px 24px 24px",
        }}>

          {/* ── Heading ───────────────────────────────────────────────────── */}
          <div className="fade-up" style={{ marginBottom: 8 }}>
            <h1 style={{
              fontSize:     24,
              fontWeight:   800,
              color:        C.textPrimary,
              letterSpacing:"-0.03em",
              margin:       "0 0 8px",
              lineHeight:   1.2,
            }}>
              Upload your product catalogue
            </h1>
            <p style={{
              fontSize:   15,
              color:      C.textSecondary,
              margin:     0,
              lineHeight: 1.5,
            }}>
              Add the products your reps will audit. These are mapped to Vision tasks and scoring criteria.
            </p>
          </div>

          {/* Info card */}
          <div className="fade-up" style={{
            display:      "flex",
            alignItems:   "flex-start",
            gap:          10,
            padding:      "12px 16px",
            background:   C.card,
            borderLeft:   `3px solid #0A84FF`,
            borderRadius: "0 8px 8px 0",
            marginTop:    14,
            marginBottom: 28,
          }}>
            <span style={{ fontSize: 15 }}>💡</span>
            <span style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5 }}>
              Products define what your reps will look for during audits — SKU availability, shelf share, and planogram compliance are all product-driven. You can add more products anytime.
            </span>
          </div>

          {/* ── Method cards ──────────────────────────────────────────────── */}
          <div className="fade-up" style={{
            display:             "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap:                 16,
            marginBottom:        28,
          }}>
            {METHODS.map(m => {
              const active = method === m.key;
              return (
                <div
                  key={m.key}
                  onClick={() => setMethod(m.key)}
                  style={{
                    position:     "relative",
                    background:   C.card,
                    border:       `1.5px solid ${active ? C.teal : "#1E293B"}`,
                    borderRadius: 14,
                    padding:      "20px 18px 16px",
                    cursor:       "pointer",
                    transition:   "all 0.2s ease",
                    boxShadow:    active
                      ? `0 0 0 1px rgba(0,201,167,0.3), 0 8px 24px rgba(0,201,167,0.1)`
                      : "none",
                    userSelect:   "none",
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.borderColor = "rgba(0,201,167,0.35)";
                      e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,201,167,0.07)";
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      e.currentTarget.style.borderColor = "#1E293B";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                >
                  {/* Recommended badge */}
                  {m.recommended && (
                    <div style={{
                      position:     "absolute",
                      top:          12,
                      left:         12,
                      background:   "rgba(0,201,167,0.12)",
                      border:       `1px solid rgba(0,201,167,0.3)`,
                      borderRadius: 6,
                      padding:      "2px 8px",
                      fontSize:     10,
                      fontWeight:   700,
                      color:        C.teal,
                      letterSpacing:"0.05em",
                      textTransform:"uppercase",
                    }}>Recommended</div>
                  )}

                  {/* Check circle */}
                  <div style={{
                    position:       "absolute",
                    top:            12,
                    right:          12,
                    width:          20,
                    height:         20,
                    borderRadius:   "50%",
                    border:         `2px solid ${active ? C.teal : C.overlay12}`,
                    background:     active ? C.teal : "transparent",
                    display:        "flex",
                    alignItems:     "center",
                    justifyContent: "center",
                    transition:     "all 0.2s ease",
                  }}>
                    {active && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="#001A14" strokeWidth="1.8"
                              strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>

                  {/* Icon */}
                  <div style={{ marginTop: m.recommended ? 28 : 6, marginBottom: 12 }}>
                    {m.icon(active)}
                  </div>

                  {/* Title */}
                  <div style={{
                    fontSize:     16,
                    fontWeight:   700,
                    color:        C.textPrimary,
                    letterSpacing:"-0.02em",
                    marginBottom: 6,
                  }}>{m.title}</div>

                  {/* Desc */}
                  <div style={{
                    fontSize:     13,
                    color:        C.textSecondary,
                    lineHeight:   1.5,
                    marginBottom: 16,
                    minHeight:    40,
                  }}>{m.desc}</div>

                  {/* Download template (upload card only) */}
                  {m.key === "upload" && (
                    <button
                      onClick={e => e.stopPropagation()}
                      style={{
                        background:   "transparent",
                        border:       `1px solid ${active ? "rgba(0,201,167,0.4)" : C.cardBorder}`,
                        borderRadius: 8,
                        color:        active ? C.teal : C.textTertiary,
                        fontSize:     12,
                        fontWeight:   600,
                        padding:      "6px 13px",
                        cursor:       "pointer",
                        fontFamily:   "inherit",
                        transition:   "all 0.18s",
                        letterSpacing:"-0.01em",
                      }}
                    >
                      Download template ↓
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Dynamic content panel ─────────────────────────────────────── */}
          <div key={method} style={{ minHeight: 200 }}>
            {method === "upload" && (
              <UploadExcelPanel onDataReady={setHasData} />
            )}
            {method === "manual" && (
              <AddManuallyPanel onDataReady={setHasData} />
            )}
            {method === "api" && (
              <ConnectAPIPanel onDataReady={setHasData} />
            )}
          </div>
        </div>
      </div>

      {/* ── Fixed bottom bar ──────────────────────────────────────────────── */}
      <div style={{
        position:       "fixed",
        bottom:         0,
        left:           0,
        right:          0,
        height:         72,
        background:     C.bg,
        borderTop:      `1px solid #1E293B`,
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        "0 40px",
        zIndex:         50,
      }}>
        {/* Back */}
        <button
          onMouseEnter={() => setHovBack(true)}
          onMouseLeave={() => setHovBack(false)}
          onClick={() => navigate("/select-product")}
          style={{
            background:   hovBack ? C.overlay5 : "transparent",
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 10,
            color:        C.textSecondary,
            fontSize:     13.5,
            fontWeight:   600,
            padding:      "10px 22px",
            cursor:       "pointer",
            fontFamily:   "inherit",
            transition:   "all 0.18s",
            letterSpacing:"-0.01em",
          }}
        >
          ← Back
        </button>

        {/* Skip for now */}
        <button
          onMouseEnter={() => setHovSkip(true)}
          onMouseLeave={() => setHovSkip(false)}
          onClick={() => navigate("/home")}
          style={{
            background: "none",
            border:     "none",
            color:      hovSkip ? C.textSecondary : C.textTertiary,
            fontSize:   13,
            fontWeight: 500,
            cursor:     "pointer",
            fontFamily: "inherit",
            transition: "color 0.18s",
          }}
        >
          Skip for now
        </button>

        {/* Continue */}
        <button
          onMouseEnter={() => setHovContinue(true)}
          onMouseLeave={() => setHovContinue(false)}
          onClick={() => { if (hasData) navigate("/onboarding/product-images"); }}
          disabled={!hasData}
          style={{
            background:   hasData
              ? hovContinue ? "#00DDB8" : C.teal
              : C.overlay6,
            border:       "none",
            borderRadius: 10,
            color:        hasData ? "#001A14" : C.textTertiary,
            fontSize:     13.5,
            fontWeight:   700,
            padding:      "10px 28px",
            cursor:       hasData ? "pointer" : "default",
            fontFamily:   "inherit",
            transition:   "all 0.18s",
            letterSpacing:"-0.01em",
            display:      "flex",
            alignItems:   "center",
            gap:          8,
            boxShadow:    hasData && hovContinue ? `0 4px 20px rgba(0,201,167,0.35)` : "none",
          }}
        >
          Continue to Product Images →
        </button>
      </div>
    </div>
  );
}
