import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Constants ────────────────────────────────────────────────────────────────
const OB_STEPS = [
  { num: 1, label: "Products"       },
  { num: 2, label: "Product images" },
  { num: 3, label: "Outlets"        },
];

const TOTAL_SKUS = 87;

// 6 cards shown in the results grid
const GRID_PRODUCTS = [
  { sku: "SKU-001", name: "Sprite 250ml Pet",          slots: [1,1,1,1], status: "complete" },
  { sku: "SKU-002", name: "Lay's Classic Salted 26g",  slots: [1,1,1,1], status: "complete" },
  { sku: "SKU-003", name: "Amul Butter 100g",          slots: [1,1,1,1], status: "complete" },
  { sku: "SKU-004", name: "Maggi 2-Min Noodles 70g",   slots: [1,1,1,1], status: "complete" },
  { sku: "SKU-005", name: "Coca-Cola 330ml Can",        slots: [1,0,1,0], status: "partial"  },
  { sku: "SKU-006", name: "KitKat 16.7g",               slots: [0,0,0,0], status: "missing"  },
];

const PER_PRODUCT_CATALOG = [
  { sku: "SKU-001", name: "Sprite 250ml Pet",         brand: "Coca-Cola", category: "Beverages" },
  { sku: "SKU-002", name: "Lay's Classic Salted 26g", brand: "PepsiCo",   category: "Snacks"    },
  { sku: "SKU-003", name: "Amul Butter 100g",          brand: "Amul",      category: "Dairy"     },
  { sku: "SKU-004", name: "Maggi 2-Min Noodles 70g",  brand: "Nestlé",    category: "Snacks"    },
  { sku: "SKU-005", name: "Coca-Cola 330ml Can",       brand: "Coca-Cola", category: "Beverages" },
  { sku: "SKU-006", name: "KitKat 16.7g",              brand: "Nestlé",    category: "Snacks"    },
];

const SLOT_LABELS  = ["Front",     "Back",             "Left side",      "Right side"    ];
const SLOT_HINTS   = ["Label facing camera", "Back label / nutrition info", "Left profile view", "Right profile view"];

// ─── AI Scrape data ────────────────────────────────────────────────────────────
const AI_SCRAPE_PRODUCTS = [
  { sku:"SKU-004", name:"Coca-Cola 330ml Can",   brand:"Coca-Cola", category:"Beverages", filled:0, total:4, statusType:"missing"  },
  { sku:"SKU-008", name:"Maaza 250ml Tetra",      brand:"Coca-Cola", category:"Beverages", filled:0, total:4, statusType:"missing"  },
  { sku:"SKU-011", name:"Limca 500ml Pet",         brand:"Coca-Cola", category:"Beverages", filled:1, total:4, statusType:"partial"  },
  { sku:"SKU-003", name:"Amul Butter 100g",        brand:"Amul",      category:"Dairy",     filled:2, total:4, statusType:"partial"  },
  { sku:"SKU-015", name:"Lay's Classic 52g",       brand:"PepsiCo",   category:"Snacks",    filled:0, total:4, statusType:"missing"  },
  { sku:"SKU-022", name:"Parle-G 80g",             brand:"Parle",     category:"Snacks",    filled:0, total:4, statusType:"missing"  },
];
const AI_SEARCH_RESULTS = {
  "SKU-004": { found:4, slots:[1,1,1,1], note:null },
  "SKU-008": { found:4, slots:[1,1,1,1], note:null },
  "SKU-011": { found:3, slots:[1,1,1,0], note:"Missing: right side view" },
  "SKU-003": { found:4, slots:[1,1,1,1], note:null },
  "SKU-015": { found:4, slots:[1,1,1,1], note:null },
  "SKU-022": { found:4, slots:[1,1,1,1], note:null },
};
const AI_LOG_LINES = [
  { delay:0,    text:`Searching Google Images for "Coca Cola 330ml can front view India"...`, done:false },
  { delay:800,  text:`Found 12 candidates, filtering for quality and background cleanliness...`, done:false },
  { delay:1600, text:`Selected best match (1200×900 px, clean background) ✓`, done:true  },
  { delay:2400, text:`Searching Amazon.in for "Maaza 250ml tetra pack product image"...`, done:false },
  { delay:3200, text:`Found 8 candidates — cross-referencing with brand website...`, done:false },
  { delay:4000, text:`Selected 4 high-confidence images for Maaza 250ml ✓`, done:true  },
  { delay:4800, text:`Searching for "Limca 500ml pet bottle all angles"...`, done:false },
  { delay:5600, text:`Right side view not found with sufficient quality — marked partial`, done:false },
];

// ─── Accuracy helpers ─────────────────────────────────────────────────────────
function calcAccuracy(complete, partial) {
  return Math.round(((complete + partial * 0.5) / TOTAL_SKUS) * 100);
}
function accuracyColor(pct) {
  if (pct < 40)  return "#FF5C5C";
  if (pct < 70)  return "#FFB547";
  return C.success;
}

// ─── SVG icons ────────────────────────────────────────────────────────────────
function EyeIcon({ size = 48, color = C.teal, opacity = 1 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{ opacity }}>
      <path d="M3 24C3 24 11 8 24 8C37 8 45 24 45 24C45 24 37 40 24 40C11 40 3 24 3 24Z"
            stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="7" stroke={color} strokeWidth="2.5" />
      <circle cx="24" cy="24" r="3.5" fill={color} />
      <path d="M24 8V5M24 43V40M3 24H0M48 24H45"
            stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

function CheckCircleIcon({ size = 20, color = C.success }) {
  return (
    <div style={{
      width:          size,
      height:         size,
      borderRadius:   "50%",
      background:     `${color}20`,
      border:         `1.5px solid ${color}`,
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      flexShrink:     0,
    }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 11 11" fill="none">
        <path d="M2 5.5l2.5 2.5L9 3" stroke={color} strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function UploadCloudIcon({ color = C.teal, size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <path d="M32 32l-8-8-8 8" stroke={color} strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" />
      <path d="M24 24v18" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M40.9 36.9A10 10 0 0034 18h-2.3A16 16 0 106 34.5"
            stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Progress stepper (all steps can be done) ─────────────────────────────────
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
      <div style={{ display: "flex", alignItems: "center" }}>
        {OB_STEPS.map((step, i) => {
          const done   = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div key={step.num} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{
                  width:          32, height: 32, borderRadius: "50%",
                  background:     done ? C.teal : active ? "rgba(0,201,167,0.15)" : C.overlay5,
                  border:         done ? "none" : active ? `2px solid ${C.teal}` : `2px solid ${C.cardBorder}`,
                  display:        "flex", alignItems: "center", justifyContent: "center",
                  transition:     "all 0.25s ease",
                  boxShadow:      active ? `0 0 16px rgba(0,201,167,0.4)` : "none",
                }}>
                  {done ? (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2.5 6.5l3 3L10.5 3.5" stroke="#001A14" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, color: active ? C.teal : C.textTertiary }}>
                      {step.num}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: 11, fontWeight: active ? 700 : 500,
                  color:    done ? C.textSecondary : active ? C.teal : C.textTertiary,
                  letterSpacing: "-0.01em", whiteSpace: "nowrap",
                }}>{step.label}</span>
              </div>
              {i < OB_STEPS.length - 1 && (
                <div style={{
                  width: 60, height: 2, margin: "0 8px", marginBottom: 20,
                  background: `linear-gradient(90deg, ${C.teal}, rgba(0,201,167,0.4))`,
                  borderRadius: 1,
                }} />
              )}
            </div>
          );
        })}
      </div>
      <button
        onClick={onSkip}
        style={{
          position: "absolute", right: 40, top: "50%", transform: "translateY(-50%)",
          background: "none", border: "none", color: C.textTertiary,
          fontSize: 13, fontWeight: 500, cursor: "pointer",
          fontFamily: "inherit", letterSpacing: "-0.01em",
          transition: "color 0.18s", padding: 0, paddingBottom: 20,
        }}
        onMouseEnter={e => e.currentTarget.style.color = C.textSecondary}
        onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
      >
        Skip onboarding →
      </button>
    </div>
  );
}

// ─── Hero importance banner ───────────────────────────────────────────────────
function HeroBanner({ accuracy }) {
  const color = accuracyColor(accuracy);
  return (
    <div style={{
      display:      "flex",
      alignItems:   "center",
      gap:          20,
      padding:      "20px 24px",
      background:   "rgba(0,201,167,0.04)",
      border:       `1px solid rgba(0,201,167,0.18)`,
      borderLeft:   `4px solid ${C.teal}`,
      borderRadius: "0 14px 14px 0",
      marginBottom: 20,
    }}>
      {/* Eye icon */}
      <div style={{ flexShrink: 0 }}>
        <EyeIcon size={48} />
      </div>

      {/* Text */}
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize:     20,
          fontWeight:   800,
          color:        C.textPrimary,
          letterSpacing:"-0.03em",
          marginBottom: 7,
          display:      "flex",
          alignItems:   "center",
          gap:          8,
        }}>
          <span>This step powers your AI</span>
          <span style={{
            fontSize:     11,
            fontWeight:   700,
            background:   "rgba(0,201,167,0.12)",
            border:       `1px solid rgba(0,201,167,0.3)`,
            borderRadius: 20,
            padding:      "2px 10px",
            color:        C.teal,
            letterSpacing:"0.04em",
            textTransform:"uppercase",
          }}>Final step</span>
        </div>
        <p style={{
          fontSize:   14,
          color:      C.textSecondary,
          margin:     0,
          lineHeight: 1.6,
          maxWidth:   600,
        }}>
          The quality of your product images directly determines detection accuracy. Clear, well-lit images from all 4 angles give our AI the best chance of identifying your products on shelves and coolers.
        </p>
      </div>

      {/* Accuracy stat */}
      <div style={{
        flexShrink:   0,
        textAlign:    "center",
        padding:      "16px 24px",
        background:   C.card,
        border:       `1px solid ${C.cardBorder}`,
        borderRadius: 12,
        minWidth:     140,
      }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: C.textTertiary, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>
          Accuracy potential
        </div>
        <div style={{
          fontSize:     42,
          fontWeight:   800,
          color:        color,
          letterSpacing:"-0.04em",
          lineHeight:   1,
          marginBottom: 6,
          transition:   "color 0.4s ease",
        }}>
          {accuracy}%
        </div>
        <div style={{ fontSize: 11, color: C.textTertiary, lineHeight: 1.4 }}>
          Upload images for all{" "}
          <span style={{ color: C.textSecondary, fontWeight: 600 }}>{TOTAL_SKUS} SKUs</span>{" "}
          to reach maximum accuracy
        </div>
      </div>
    </div>
  );
}

// ─── Image requirements card ──────────────────────────────────────────────────
const REQUIREMENTS = [
  { icon: "✓", title: "4 angles per product",   desc: "Front, back, left side, right side" },
  { icon: "✓", title: "Clean background",        desc: "Plain white or light surface, no clutter" },
  { icon: "✓", title: "Good lighting",           desc: "Well-lit, no harsh shadows or glare" },
  { icon: "✓", title: "Min 640×480px",           desc: "Higher resolution = better detection" },
];

// Simple product silhouette for example view
function ProductSilhouette({ rotation = 0, label }) {
  return (
    <div style={{
      display:        "flex",
      flexDirection:  "column",
      alignItems:     "center",
      gap:            8,
    }}>
      <div style={{
        width:        90,
        height:       110,
        background:   C.overlay3,
        border:       `1.5px dashed rgba(0,201,167,0.3)`,
        borderRadius: 8,
        display:      "flex",
        alignItems:   "center",
        justifyContent:"center",
        overflow:     "hidden",
      }}>
        <svg
          width="38" height="80"
          viewBox="0 0 38 80"
          fill="none"
          style={{ transform: `rotate(${rotation}deg)`, transformOrigin: "center" }}
        >
          {/* Bottle / package silhouette */}
          <rect x="12" y="0" width="14" height="8" rx="3" fill="rgba(0,201,167,0.3)" />
          <rect x="8"  y="8" width="22" height="58" rx="5" fill="rgba(0,201,167,0.25)" />
          <rect x="12" y="66" width="14" height="14" rx="3" fill="rgba(0,201,167,0.2)" />
          {/* label lines */}
          <rect x="12" y="22" width="14" height="1.5" rx="1" fill="rgba(0,201,167,0.5)" />
          <rect x="12" y="27" width="10" height="1.5" rx="1" fill="rgba(0,201,167,0.4)" />
          <rect x="12" y="32" width="12" height="1.5" rx="1" fill="rgba(0,201,167,0.4)" />
        </svg>
      </div>
      <span style={{ fontSize: 11.5, fontWeight: 600, color: C.textSecondary }}>{label}</span>
    </div>
  );
}

function RequirementsCard() {
  const [showExample, setShowExample] = useState(false);
  return (
    <div style={{
      background:   C.card,
      border:       `1px solid ${C.cardBorder}`,
      borderRadius: 14,
      padding:      "20px 24px",
      marginBottom: 28,
    }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke={C.textSecondary} strokeWidth="1.5" />
          <path d="M8 7v5M8 5v.5" stroke={C.textSecondary} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
          Image requirements
        </span>
      </div>

      {/* 4 guideline items */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 16 }}>
        {REQUIREMENTS.map((r, i) => (
          <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <CheckCircleIcon size={20} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, marginBottom: 3, letterSpacing: "-0.01em" }}>
                {r.title}
              </div>
              <div style={{ fontSize: 12, color: C.textSecondary, lineHeight: 1.4 }}>{r.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* See example toggle */}
      <button
        onClick={() => setShowExample(v => !v)}
        style={{
          background: "none", border: "none", color: C.teal,
          fontSize: 13, fontWeight: 600, cursor: "pointer",
          fontFamily: "inherit", padding: 0,
          display: "flex", alignItems: "center", gap: 5,
          transition: "opacity 0.18s",
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
             style={{ transform: showExample ? "rotate(90deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
          <path d="M4 2l4 4-4 4" stroke={C.teal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {showExample ? "Hide example" : "See example →"}
      </button>

      {/* Example section */}
      {showExample && (
        <div className="fade-in" style={{
          marginTop:    16,
          padding:      "20px",
          background:   C.overlay2,
          border:       `1px solid var(--c-overlay-6)`,
          borderRadius: 10,
        }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 28, marginBottom: 14 }}>
            <ProductSilhouette label="Front"      rotation={0}   />
            <ProductSilhouette label="Back"       rotation={180} />
            <ProductSilhouette label="Left side"  rotation={-90} />
            <ProductSilhouette label="Right side" rotation={90}  />
          </div>
          <p style={{
            fontSize:   12.5,
            color:      C.textTertiary,
            textAlign:  "center",
            margin:     0,
            lineHeight: 1.55,
          }}>
            Each image should show only <strong style={{ color: C.textSecondary }}>ONE product</strong> against a clean background.
            No hands, no other products, no busy backgrounds.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Individual product card for the ZIP results grid ─────────────────────────
const SLOT_CHARS = ["F", "B", "L", "R"];

function ProductGridCard({ product, onUploadMissing }) {
  const filled   = product.slots.filter(Boolean).length;
  const isFull   = filled === 4;
  const isNone   = filled === 0;
  const statusColor = isFull ? C.success : isNone ? C.alert : "#FFB547";
  const borderAccent = isFull ? "transparent" : isNone ? "rgba(255,92,92,0.3)" : "rgba(255,181,71,0.3)";

  return (
    <div style={{
      background:   C.card,
      border:       `1px solid ${C.cardBorder}`,
      borderLeft:   isFull ? `1px solid ${C.cardBorder}` : `3px solid ${borderAccent}`,
      borderRadius: 12,
      padding:      "16px",
      transition:   "all 0.2s",
    }}>
      {/* Name + SKU */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.01em", marginBottom: 2 }}>
          {product.name}
        </div>
        <div style={{ fontSize: 11.5, color: C.textTertiary, fontFamily: "monospace" }}>{product.sku}</div>
      </div>

      {/* 4 image slots */}
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {product.slots.map((filled, i) => (
          <div key={i} style={{ flex: 1, textAlign: "center" }}>
            <div style={{
              position:       "relative",
              height:         44,
              borderRadius:   6,
              background:     filled ? "rgba(0,201,167,0.12)" : C.overlay2,
              border:         filled ? `1.5px solid rgba(0,201,167,0.4)` : `1.5px dashed var(--c-overlay-10)`,
              display:        "flex",
              alignItems:     "center",
              justifyContent: "center",
              marginBottom:   4,
            }}>
              {filled ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2.5 7l3 3 6-6" stroke={C.success} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {/* Tiny checkmark overlay */}
                  <div style={{
                    position: "absolute", top: 3, right: 3,
                    width: 10, height: 10, borderRadius: "50%",
                    background: C.success,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
                      <path d="M1 3l1.5 1.5L5 1.5" stroke="#001A14" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </>
              ) : (
                <span style={{ color: C.textTertiary, fontSize: 16, lineHeight: 1 }}>+</span>
              )}
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: filled ? C.textSecondary : C.textTertiary }}>
              {SLOT_CHARS[i]}
            </span>
          </div>
        ))}
      </div>

      {/* Status line */}
      <div style={{
        display:      "flex",
        alignItems:   "center",
        justifyContent:"space-between",
      }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: statusColor }}>
          {isFull ? `✓ 4/4 images` : `${filled}/4 images`}
          {isFull && " ✓"}
        </span>
        {!isFull && (
          <button
            onClick={() => onUploadMissing && onUploadMissing(product.sku)}
            style={{
              background: "none", border: "none", color: C.teal,
              fontSize: 11.5, fontWeight: 600, cursor: "pointer",
              fontFamily: "inherit", padding: 0,
            }}
          >
            Upload missing
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Bulk ZIP panel ───────────────────────────────────────────────────────────
function BulkZipPanel({ onDataReady }) {
  const [uploadState, setUploadState] = useState("idle"); // idle | processing | done
  const [progress,    setProgress]    = useState(0);
  const [simHov,      setSimHov]      = useState(false);
  const [dragOver,    setDragOver]    = useState(false);
  const timerRef = useRef(null);

  function startSimulate() {
    if (uploadState !== "idle") return;
    setUploadState("processing");
    setProgress(0);
    let p = 0;
    timerRef.current = setInterval(() => {
      p += Math.random() * 8 + 4;
      if (p >= 100) {
        p = 100;
        clearInterval(timerRef.current);
        setProgress(100);
        setTimeout(() => {
          setUploadState("done");
          onDataReady(true);
        }, 300);
      } else {
        setProgress(Math.floor(p));
      }
    }, 80);
  }

  useEffect(() => () => clearInterval(timerRef.current), []);

  if (uploadState === "idle") {
    return (
      <div>
        {/* The drop zone — more dramatic than previous steps */}
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); startSimulate(); }}
          onClick={startSimulate}
          style={{
            position:       "relative",
            border:         `2px dashed ${dragOver ? C.teal : "rgba(0,201,167,0.5)"}`,
            borderRadius:   16,
            height:         220,
            display:        "flex",
            flexDirection:  "column",
            alignItems:     "center",
            justifyContent: "center",
            gap:            10,
            cursor:         "pointer",
            background:     dragOver ? "rgba(0,201,167,0.05)" : "transparent",
            transition:     "all 0.2s ease",
            overflow:       "hidden",
            marginBottom:   20,
          }}
        >
          {/* Faint eye watermark */}
          <div style={{
            position:      "absolute",
            top:           "50%",
            left:          "50%",
            transform:     "translate(-50%,-50%)",
            pointerEvents: "none",
          }}>
            <EyeIcon size={160} opacity={0.04} />
          </div>

          {/* Content */}
          <UploadCloudIcon size={52} />
          <div style={{ fontSize: 18, fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.03em" }}>
            Drop your ZIP file here
          </div>
          <div style={{
            fontSize:   13,
            color:      C.teal,
            fontFamily: "monospace",
            background: "rgba(0,201,167,0.07)",
            border:     `1px solid rgba(0,201,167,0.2)`,
            borderRadius: 6,
            padding:    "4px 12px",
            letterSpacing: "0.01em",
          }}>
            /SKU-001/front.jpg &nbsp;·&nbsp; back.jpg &nbsp;·&nbsp; left.jpg &nbsp;·&nbsp; right.jpg
          </div>
          <div style={{ fontSize: 13, color: C.textTertiary }}>
            or{" "}
            <span style={{ color: C.teal, textDecoration: "underline" }}>click to browse</span>
          </div>
          <div style={{ fontSize: 11.5, color: C.textTertiary }}>ZIP file · Max 500MB</div>

          {/* Simulate button */}
          <button
            onClick={e => { e.stopPropagation(); startSimulate(); }}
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
      </div>
    );
  }

  if (uploadState === "processing") {
    return (
      <div className="fade-in" style={{
        border:     `2px solid rgba(0,201,167,0.3)`,
        borderRadius: 16,
        padding:    "40px 32px",
        textAlign:  "center",
        marginBottom: 20,
      }}>
        <div style={{ marginBottom: 20 }}>
          <EyeIcon size={52} />
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, marginBottom: 6, letterSpacing: "-0.02em" }}>
          Processing {TOTAL_SKUS} products...
        </div>
        <div style={{ fontSize: 12.5, color: C.textTertiary, marginBottom: 20 }}>
          Analysing folder structure and validating images
        </div>
        {/* Progress bar */}
        <div style={{
          height:       8,
          background:   C.overlay6,
          borderRadius: 4,
          overflow:     "hidden",
          marginBottom: 8,
        }}>
          <div style={{
            height:           "100%",
            width:            `${progress}%`,
            background:       `linear-gradient(90deg, ${C.teal}, #00DDB8)`,
            borderRadius:     4,
            transition:       "width 0.1s linear",
            boxShadow:        `0 0 8px rgba(0,201,167,0.5)`,
          }} />
        </div>
        <div style={{ fontSize: 12, color: C.teal, fontWeight: 600 }}>{progress}%</div>
      </div>
    );
  }

  // done
  return (
    <div className="scale-in">
      {/* Summary card */}
      <div style={{
        border:       `2px solid ${C.success}`,
        borderRadius: 14,
        padding:      "20px 24px",
        background:   "rgba(0,228,160,0.03)",
        marginBottom: 20,
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "rgba(0,228,160,0.12)",
              border: `2px solid ${C.success}`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8l4 4 6-7" stroke={C.success} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span style={{ fontSize: 16, fontWeight: 700, color: C.success, letterSpacing: "-0.02em" }}>
              {TOTAL_SKUS} products processed
            </span>
          </div>

          {/* Stat pills */}
          <div style={{ display: "flex", gap: 8 }}>
            {[
              { label: "72 complete",  sub: "4/4 images", color: C.success,       bg: "rgba(0,228,160,0.1)",  border: "rgba(0,228,160,0.3)" },
              { label: "11 partial",   sub: "1–3 images", color: "#FFB547",       bg: "rgba(255,181,71,0.1)", border: "rgba(255,181,71,0.3)" },
              { label: "4 missing",    sub: "0 images",   color: C.alert,         bg: "rgba(255,92,92,0.1)",  border: "rgba(255,92,92,0.3)"  },
            ].map(pill => (
              <div key={pill.label} style={{
                padding:      "8px 14px",
                background:   pill.bg,
                border:       `1px solid ${pill.border}`,
                borderRadius: 10,
                textAlign:    "center",
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: pill.color }}>{pill.label}</div>
                <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 1 }}>{pill.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div style={{ fontSize: 12, fontWeight: 700, color: C.textTertiary, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 12 }}>
          Product overview
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {GRID_PRODUCTS.map(p => (
            <ProductGridCard key={p.sku} product={p} />
          ))}
        </div>

        {/* View all link */}
        <button style={{
          display:    "block",
          marginTop:  14,
          background: "none",
          border:     "none",
          color:      C.teal,
          fontSize:   13,
          fontWeight: 600,
          cursor:     "pointer",
          fontFamily: "inherit",
          padding:    0,
        }}>
          View all {TOTAL_SKUS} products →
        </button>
      </div>
    </div>
  );
}

// ─── Per-product panel ────────────────────────────────────────────────────────
function PerProductPanel({ onDataReady }) {
  const [selectedSku,   setSelectedSku]   = useState("");
  const [slots,         setSlots]         = useState({}); // { [sku]: [bool,bool,bool,bool] }
  const [fillHov,       setFillHov]       = useState(false);
  const [saveHov,       setSaveHov]       = useState(false);
  const [searchOpen,    setSearchOpen]    = useState(false);
  const [savedProducts, setSavedProducts] = useState(new Set());

  const product = PER_PRODUCT_CATALOG.find(p => p.sku === selectedSku);
  const currentSlots = slots[selectedSku] || [false, false, false, false];
  const allFilled = currentSlots.every(Boolean);
  const completedCount = Object.values(slots).filter(s => s.every(Boolean)).length;
  const progressPct = Math.round((completedCount / TOTAL_SKUS) * 100);

  function fillDemo() {
    const updated = { ...slots, [selectedSku]: [true, true, true, true] };
    setSlots(updated);
    const count = Object.values(updated).filter(s => s.every(Boolean)).length;
    onDataReady(count > 0);
  }

  function saveAndNext() {
    if (!allFilled) return;
    setSavedProducts(prev => new Set([...prev, selectedSku]));
    // Advance to next product
    const idx = PER_PRODUCT_CATALOG.findIndex(p => p.sku === selectedSku);
    const next = PER_PRODUCT_CATALOG[(idx + 1) % PER_PRODUCT_CATALOG.length];
    setSelectedSku(next.sku);
  }

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      {/* Product selector */}
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 8, letterSpacing: "-0.01em" }}>
          Select a product
        </label>
        <div style={{ position: "relative" }}>
          <select
            value={selectedSku}
            onChange={e => setSelectedSku(e.target.value)}
            style={{
              width:        "100%",
              boxSizing:    "border-box",
              background:   "#1E293B",
              border:       `1.5px solid ${selectedSku ? C.teal : "#2A3A52"}`,
              borderRadius: 10,
              padding:      "12px 16px",
              color:        selectedSku ? C.textPrimary : C.textTertiary,
              fontSize:     14,
              fontFamily:   "inherit",
              outline:      "none",
              cursor:       "pointer",
              appearance:   "none",
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M3 4.5l3 3 3-3' stroke='%234A6584' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
              backgroundRepeat:   "no-repeat",
              backgroundPosition: "calc(100% - 14px) center",
              boxShadow:    selectedSku ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
              transition:   "all 0.18s",
            }}
          >
            <option value="" style={{ background: "#1E293B", color: C.textTertiary }}>
              — Choose a product from your catalogue —
            </option>
            {PER_PRODUCT_CATALOG.map(p => (
              <option key={p.sku} value={p.sku} style={{ background: "#1E293B", color: C.textPrimary }}>
                {p.name} ({p.sku})
                {savedProducts.has(p.sku) ? " ✓" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product details + upload slots */}
      {product && (
        <div className="scale-in">
          {/* Product info strip */}
          <div style={{
            display:      "flex",
            alignItems:   "center",
            gap:          12,
            padding:      "14px 18px",
            background:   C.card,
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 10,
            marginBottom: 20,
          }}>
            <div style={{
              width:          40, height: 40, borderRadius: 10,
              background:     "rgba(0,201,167,0.1)",
              border:         `1px solid rgba(0,201,167,0.2)`,
              display:        "flex", alignItems: "center", justifyContent: "center",
              fontSize:       18, flexShrink: 0,
            }}>📦</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
                {product.name}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11.5, color: C.textTertiary, fontFamily: "monospace" }}>{product.sku}</span>
                {[product.brand, product.category].map(tag => (
                  <span key={tag} style={{
                    fontSize: 11, fontWeight: 600,
                    color: C.textSecondary,
                    background: C.overlay4,
                    border: `1px solid ${C.cardBorder}`,
                    borderRadius: 6, padding: "1px 8px",
                  }}>{tag}</span>
                ))}
              </div>
            </div>
            {allFilled && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, color: C.success, fontSize: 13, fontWeight: 600 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="6" stroke={C.success} strokeWidth="1.5" />
                  <path d="M4 7l2 2 4-4" stroke={C.success} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Complete
              </div>
            )}
          </div>

          {/* 4 image upload slots */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 16 }}>
            {SLOT_LABELS.map((label, i) => {
              const filled = currentSlots[i];
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  {/* Slot square */}
                  <div style={{
                    width:          "100%",
                    aspectRatio:    "1",
                    maxHeight:      200,
                    borderRadius:   12,
                    border:         filled
                      ? `2px solid rgba(0,201,167,0.6)`
                      : `2px dashed rgba(0,201,167,0.35)`,
                    background:     filled ? "rgba(0,201,167,0.1)" : "rgba(0,201,167,0.02)",
                    display:        "flex",
                    flexDirection:  "column",
                    alignItems:     "center",
                    justifyContent: "center",
                    gap:            8,
                    cursor:         filled ? "default" : "pointer",
                    transition:     "all 0.2s",
                    position:       "relative",
                    overflow:       "hidden",
                  }}>
                    {filled ? (
                      <>
                        {/* Teal filled placeholder */}
                        <div style={{
                          width: "100%", height: "100%",
                          background: "rgba(0,201,167,0.12)",
                          display: "flex", flexDirection: "column",
                          alignItems: "center", justifyContent: "center", gap: 8,
                        }}>
                          <div style={{
                            width: 40, height: 40, borderRadius: "50%",
                            background: C.success,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            animation: "checkPop 0.35s cubic-bezier(.34,1.56,.64,1) both",
                          }}>
                            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                              <path d="M4 9l3.5 3.5L14 5" stroke="#001A14" strokeWidth="2.2"
                                    strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600, color: C.success }}>Uploaded</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                          <path d="M14 9a5 5 0 110 10A5 5 0 0114 9zM3 14s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                                stroke="rgba(0,201,167,0.4)" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                        <span style={{ fontSize: 12, color: "rgba(0,201,167,0.5)", fontWeight: 500 }}>
                          Click or drag
                        </span>
                      </>
                    )}
                  </div>

                  {/* Label + hint */}
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: filled ? C.teal : C.textSecondary, marginBottom: 2 }}>
                      {label}
                    </div>
                    <div style={{ fontSize: 11, color: C.textTertiary, lineHeight: 1.3 }}>
                      {SLOT_HINTS[i]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Status + action buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
            {allFilled ? (
              <div style={{ fontSize: 13.5, fontWeight: 600, color: C.success, display: "flex", alignItems: "center", gap: 6 }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke={C.success} strokeWidth="1.5" />
                  <path d="M5 8l2 2 4-4" stroke={C.success} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                4/4 images uploaded for <strong>{product.name}</strong>
              </div>
            ) : (
              <button
                onMouseEnter={() => setFillHov(true)}
                onMouseLeave={() => setFillHov(false)}
                onClick={fillDemo}
                style={{
                  background:   fillHov ? "rgba(0,201,167,0.12)" : "rgba(0,201,167,0.07)",
                  border:       `1.5px solid rgba(0,201,167,0.35)`,
                  borderRadius: 9,
                  color:        C.teal,
                  fontSize:     13,
                  fontWeight:   600,
                  padding:      "9px 18px",
                  cursor:       "pointer",
                  fontFamily:   "inherit",
                  transition:   "all 0.18s",
                  display:      "flex",
                  alignItems:   "center",
                  gap:          6,
                }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1.5" fill={C.teal} />
                  <rect x="8"   y="1.5" width="4.5" height="4.5" rx="1.5" fill={C.teal} />
                  <rect x="1.5" y="8"   width="4.5" height="4.5" rx="1.5" fill={C.teal} />
                  <rect x="8"   y="8"   width="4.5" height="4.5" rx="1.5" fill={C.teal} opacity="0.4" />
                </svg>
                Fill demo images
              </button>
            )}

            {allFilled && (
              <button
                onMouseEnter={() => setSaveHov(true)}
                onMouseLeave={() => setSaveHov(false)}
                onClick={saveAndNext}
                style={{
                  background:   saveHov ? "#00DDB8" : C.teal,
                  border:       "none",
                  borderRadius: 9,
                  color:        "#001A14",
                  fontSize:     13,
                  fontWeight:   700,
                  padding:      "9px 20px",
                  cursor:       "pointer",
                  fontFamily:   "inherit",
                  transition:   "all 0.18s",
                  display:      "flex",
                  alignItems:   "center",
                  gap:          6,
                  boxShadow:    saveHov ? `0 4px 16px rgba(0,201,167,0.35)` : "none",
                }}
              >
                Save & next product →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Progress tracker */}
      <div style={{
        padding:      "16px 20px",
        background:   C.card,
        border:       `1px solid ${C.cardBorder}`,
        borderRadius: 12,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary }}>
            {completedCount} of {TOTAL_SKUS} products have complete images
          </span>
          <span style={{ fontSize: 12, fontWeight: 700, color: completedCount > 0 ? C.teal : C.textTertiary }}>
            {progressPct}%
          </span>
        </div>
        <div style={{
          height:       6,
          background:   C.overlay6,
          borderRadius: 3,
          overflow:     "hidden",
        }}>
          <div style={{
            height:       "100%",
            width:        `${progressPct}%`,
            background:   `linear-gradient(90deg, ${C.teal}, #00DDB8)`,
            borderRadius: 3,
            transition:   "width 0.4s ease",
            boxShadow:    progressPct > 0 ? `0 0 6px rgba(0,201,167,0.4)` : "none",
          }} />
        </div>
      </div>
    </div>
  );
}

// ─── AI Scrape Panel ──────────────────────────────────────────────────────────
function AiScrapePanel({ onDataReady }) {
  const [scrapeStep,    setScrapeStep]    = useState(1); // 1 | 2 | 3
  const [filterMode,    setFilterMode]    = useState("missing"); // "missing" | "all" | "manual"
  const [checked,       setChecked]       = useState(new Set(AI_SCRAPE_PRODUCTS.map(p => p.sku)));
  const [searchState,   setSearchState]   = useState({}); // { [sku]: "searching"|"done"|"waiting" }
  const [progress,      setProgress]      = useState(0);
  const [logLines,      setLogLines]      = useState([]);
  const [logOpen,       setLogOpen]       = useState(true);
  const [slotApproval,  setSlotApproval]  = useState({}); // { [sku]: [bool,bool,bool,bool] }
  const [approved,      setApproved]      = useState(new Set());
  const [catalogAdded,  setCatalogAdded]  = useState(false);
  const [addingState,   setAddingState]   = useState("idle"); // idle | adding | done
  const logRef = useRef(null);
  const timerRef = useRef(null);

  // initialise slot approval from search results
  function initApproval() {
    const init = {};
    AI_SCRAPE_PRODUCTS.forEach(p => {
      const res = AI_SEARCH_RESULTS[p.sku];
      init[p.sku] = res ? [...res.slots] : [0,0,0,0];
    });
    setSlotApproval(init);
    const initApproved = new Set(AI_SCRAPE_PRODUCTS.map(p => p.sku));
    setApproved(initApproved);
    onDataReady(true);
  }

  function startSearch() {
    setScrapeStep(2);
    const state = {};
    AI_SCRAPE_PRODUCTS.forEach((p,i) => { state[p.sku] = i < 2 ? "searching" : "waiting"; });
    setSearchState(state);
    setProgress(5);
    let p = 5;
    // progress bar
    timerRef.current = setInterval(() => {
      p += Math.random() * 4 + 2;
      if (p >= 100) { p = 100; clearInterval(timerRef.current); }
      setProgress(Math.floor(p));
    }, 180);
    // log lines
    AI_LOG_LINES.forEach(line => {
      setTimeout(() => {
        setLogLines(prev => [...prev, line]);
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
      }, line.delay);
    });
  }

  function simulateComplete() {
    clearInterval(timerRef.current);
    setProgress(100);
    const done = {};
    AI_SCRAPE_PRODUCTS.forEach(p => { done[p.sku] = "done"; });
    setSearchState(done);
    setTimeout(() => { setScrapeStep(3); initApproval(); }, 700);
  }

  function toggleSlot(sku, idx) {
    setSlotApproval(prev => {
      const arr = [...(prev[sku] || [1,1,1,1])];
      arr[idx] = arr[idx] ? 0 : 1;
      return { ...prev, [sku]: arr };
    });
  }

  function approveAll() {
    const all = {};
    AI_SCRAPE_PRODUCTS.forEach(p => {
      const res = AI_SEARCH_RESULTS[p.sku];
      all[p.sku] = res ? [...res.slots] : [1,1,1,1];
    });
    setSlotApproval(all);
    setApproved(new Set(AI_SCRAPE_PRODUCTS.map(p => p.sku)));
  }

  function addToCatalog() {
    setAddingState("adding");
    setTimeout(() => { setAddingState("done"); setCatalogAdded(true); }, 2000);
  }

  useEffect(() => () => clearInterval(timerRef.current), []);

  const totalImgs = Object.values(slotApproval).reduce((s, arr) => s + arr.filter(Boolean).length, 0);
  const reviewProds = AI_SCRAPE_PRODUCTS.slice(0, 4);

  // ── STEP 1 ──────────────────────────────────────────────────────────────────
  if (scrapeStep === 1) {
    const displayList = filterMode === "all"
      ? [...AI_SCRAPE_PRODUCTS, ...PER_PRODUCT_CATALOG.filter(p => !AI_SCRAPE_PRODUCTS.find(a => a.sku === p.sku)).map(p => ({ ...p, filled:4, total:4, statusType:"complete" }))]
      : AI_SCRAPE_PRODUCTS;

    return (
      <div className="fade-up">
        {/* Mini step indicator */}
        <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:24 }}>
          {["Select products","AI searches","Review & approve"].map((label,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center" }}>
              <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                <div style={{
                  width:22, height:22, borderRadius:"50%",
                  background: i === 0 ? C.teal : C.overlay6,
                  border: i === 0 ? "none" : `1.5px solid var(--c-overlay-10)`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:10, fontWeight:700, color: i===0 ? "#001A14" : C.textTertiary,
                  flexShrink:0,
                }}>
                  {i < 0 ? "✓" : i+1}
                </div>
                <span style={{ fontSize:12, fontWeight: i===0 ? 700 : 500, color: i===0 ? C.teal : C.textTertiary, whiteSpace:"nowrap" }}>
                  {label}
                </span>
              </div>
              {i < 2 && <div style={{ width:32, height:1.5, background:C.overlay8, margin:"0 8px" }} />}
            </div>
          ))}
        </div>

        <h3 style={{ fontSize:18, fontWeight:800, color:C.textPrimary, letterSpacing:"-0.03em", margin:"0 0 6px" }}>
          Which products need images?
        </h3>
        <p style={{ fontSize:14, color:C.textSecondary, margin:"0 0 18px", lineHeight:1.55 }}>
          Select the products you want our AI to find images for. We'll search the web for the best matching product photos from multiple angles.
        </p>

        {/* Filter pills */}
        <div style={{ display:"flex", gap:8, marginBottom:16 }}>
          {[
            { key:"missing", label:"All products missing images (15)" },
            { key:"all",     label:"All products (87)" },
            { key:"manual",  label:"Select manually" },
          ].map(f => (
            <button key={f.key} onClick={() => setFilterMode(f.key)} style={{
              padding:"6px 14px", borderRadius:20,
              background: filterMode===f.key ? C.teal : "transparent",
              border: `1.5px solid ${filterMode===f.key ? C.teal : C.overlay12}`,
              color: filterMode===f.key ? "#001A14" : C.textSecondary,
              fontSize:12.5, fontWeight:600, cursor:"pointer", fontFamily:"inherit", transition:"all 0.18s",
            }}>{f.label}</button>
          ))}
        </div>

        {/* Product list */}
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, overflow:"hidden", marginBottom:18 }}>
          {displayList.slice(0,6).map((p, idx) => {
            const isChecked = checked.has(p.sku);
            const isMissing = p.statusType === "missing";
            const isPartial = p.statusType === "partial";
            const badgeColor = isMissing ? C.alert : isPartial ? "#FFB547" : C.success;
            const badgeBg    = isMissing ? "rgba(255,92,92,0.12)" : isPartial ? "rgba(255,181,71,0.12)" : "rgba(0,228,160,0.12)";
            const imageLabel = isMissing ? `0/4` : isPartial ? `${p.filled}/4` : "4/4";
            return (
              <div key={p.sku} onClick={() => {
                setChecked(prev => { const n = new Set(prev); n.has(p.sku) ? n.delete(p.sku) : n.add(p.sku); return n; });
              }} style={{
                display:"flex", alignItems:"center", gap:12, padding:"12px 16px",
                borderBottom: idx < 5 ? `1px solid ${C.cardBorder}` : "none",
                cursor:"pointer", transition:"background 0.15s",
                background: isChecked ? "rgba(0,201,167,0.03)" : "transparent",
              }}
                onMouseEnter={e => e.currentTarget.style.background = C.overlay3}
                onMouseLeave={e => e.currentTarget.style.background = isChecked ? "rgba(0,201,167,0.03)" : "transparent"}
              >
                {/* checkbox */}
                <div style={{
                  width:18, height:18, borderRadius:5, flexShrink:0,
                  background: isChecked ? C.teal : "transparent",
                  border: `2px solid ${isChecked ? C.teal : C.overlay20}`,
                  display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.15s",
                }}>
                  {isChecked && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5L8 2.5" stroke="#001A14" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <span style={{ fontSize:13.5, fontWeight:600, color:C.textPrimary }}>{p.name}</span>
                  <span style={{ fontSize:12, color:C.textTertiary, fontFamily:"monospace", marginLeft:8 }}>{p.sku}</span>
                </div>
                <span style={{ fontSize:11.5, color:C.textSecondary, marginRight:4 }}>{p.brand}</span>
                <span style={{ fontSize:11, fontWeight:600, color:C.textSecondary, background:C.overlay5, border:`1px solid ${C.cardBorder}`, borderRadius:5, padding:"2px 8px" }}>{p.category}</span>
                <span style={{ fontSize:11.5, fontWeight:700, color:badgeColor, background:badgeBg, border:`1px solid ${badgeColor}30`, borderRadius:6, padding:"2px 8px", minWidth:36, textAlign:"center" }}>
                  {imageLabel}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:13.5, fontWeight:700, color:C.teal }}>{checked.size} products selected for AI image search</span>
          <button onClick={startSearch} disabled={checked.size === 0} style={{
            display:"flex", alignItems:"center", gap:8,
            background: checked.size > 0 ? C.teal : C.overlay6,
            border:"none", borderRadius:10,
            color: checked.size > 0 ? "#001A14" : C.textTertiary,
            fontSize:14, fontWeight:800, padding:"11px 24px",
            cursor: checked.size > 0 ? "pointer" : "default",
            fontFamily:"inherit", transition:"all 0.18s",
            boxShadow: checked.size > 0 ? `0 6px 20px rgba(0,201,167,0.3)` : "none",
          }}>
            <span>✦</span> Start searching
          </button>
        </div>
      </div>
    );
  }

  // ── STEP 2 ──────────────────────────────────────────────────────────────────
  if (scrapeStep === 2) {
    const doneCount = Object.values(searchState).filter(s => s === "done").length;
    return (
      <div className="fade-up">
        {/* Mini step indicator */}
        <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:20 }}>
          {["Select products","AI searches","Review & approve"].map((label,i) => (
            <div key={i} style={{ display:"flex", alignItems:"center" }}>
              <div style={{ display:"flex", alignItems:"center", gap:7 }}>
                <div style={{
                  width:22, height:22, borderRadius:"50%",
                  background: i === 0 ? C.success : i===1 ? C.teal : C.overlay6,
                  border: i < 2 ? "none" : `1.5px solid var(--c-overlay-10)`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:10, fontWeight:700, color: i < 2 ? "#001A14" : C.textTertiary, flexShrink:0,
                }}>
                  {i === 0 ? "✓" : i+1}
                </div>
                <span style={{ fontSize:12, fontWeight: i===1 ? 700 : 500, color: i===0 ? C.success : i===1 ? C.teal : C.textTertiary, whiteSpace:"nowrap" }}>
                  {label}
                </span>
              </div>
              {i < 2 && <div style={{ width:32, height:1.5, background: i===0 ? `${C.teal}60` : C.overlay8, margin:"0 8px" }} />}
            </div>
          ))}
        </div>

        {/* Progress card */}
        <div style={{ background:"#0D1525", border:`1px solid rgba(0,201,167,0.3)`, borderTop:`2px solid ${C.teal}`, borderRadius:12, padding:"20px 22px", marginBottom:16 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
            <span style={{ fontSize:13.5, fontWeight:700, color:C.teal }}>Searching {doneCount} of {checked.size} products...</span>
            <span style={{ fontSize:12, color:C.textTertiary }}>Estimated time remaining: ~45 seconds</span>
          </div>
          <div style={{ height:6, background:C.overlay6, borderRadius:3, overflow:"hidden", marginBottom:4 }}>
            <div style={{ height:"100%", width:`${progress}%`, background:`linear-gradient(90deg,${C.teal},#00DDB8)`, borderRadius:3, transition:"width 0.2s linear", boxShadow:`0 0 8px rgba(0,201,167,0.5)` }} />
          </div>

          {/* Product rows */}
          <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:0 }}>
            {AI_SCRAPE_PRODUCTS.map((p, idx) => {
              const state = searchState[p.sku] || "waiting";
              const res   = AI_SEARCH_RESULTS[p.sku];
              const isDone = state === "done";
              const isSearching = state === "searching";
              const isWaiting = state === "waiting";
              const isPartialResult = res && res.found < 4;
              const resultColor = isDone ? (isPartialResult ? "#FFB547" : C.success) : C.textTertiary;
              return (
                <div key={p.sku} style={{
                  display:"flex", alignItems:"center", gap:10, padding:"10px 0",
                  borderBottom: idx < AI_SCRAPE_PRODUCTS.length-1 ? `1px solid var(--c-overlay-5)` : "none",
                }}>
                  {/* Status icon */}
                  <div style={{ width:22, height:22, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {isDone && (
                      <div style={{ width:20, height:20, borderRadius:"50%", background:`${resultColor}20`, border:`1.5px solid ${resultColor}`, display:"flex", alignItems:"center", justifyContent:"center" }}>
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5l2.5 2.5L8 2.5" stroke={resultColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    )}
                    {isSearching && (
                      <div style={{ width:18, height:18, borderRadius:"50%", border:`2px solid rgba(0,201,167,0.2)`, borderTopColor:C.teal, animation:"spin 0.8s linear infinite" }} />
                    )}
                    {isWaiting && (
                      <div style={{ width:10, height:10, borderRadius:"50%", background:C.overlay8 }} />
                    )}
                  </div>

                  <span style={{ flex:1, fontSize:13, fontWeight:600, color: isDone ? C.textPrimary : isSearching ? C.textSecondary : C.textTertiary }}>
                    {p.name}
                  </span>

                  {isDone && (
                    <>
                      <span style={{ fontSize:12, fontWeight:700, color:resultColor }}>
                        {res.found} images found {res.found === 4 ? "✓" : ""}
                      </span>
                      {isPartialResult && (
                        <span style={{ fontSize:11.5, color:"#FFB547", fontStyle:"italic" }}>{res.note}</span>
                      )}
                      {/* Image thumbnails */}
                      <div style={{ display:"flex", gap:3 }}>
                        {res.slots.map((filled, si) => (
                          <div key={si} style={{
                            width:20, height:20, borderRadius:4,
                            background: filled ? "rgba(0,201,167,0.2)" : "transparent",
                            border: filled ? `1px solid rgba(0,201,167,0.5)` : `1.5px dashed rgba(255,181,71,0.5)`,
                            display:"flex", alignItems:"center", justifyContent:"center",
                          }}>
                            {filled ? (
                              <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1.5 4.5l2 2L7.5 2" stroke={C.success} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            ) : (
                              <span style={{ fontSize:8, color:"#FFB547" }}>?</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  {isSearching && <span style={{ fontSize:12, color:C.teal, fontWeight:500 }}>Searching web...</span>}
                  {isWaiting && <span style={{ fontSize:12, color:C.textTertiary }}>Waiting...</span>}
                </div>
              );
            })}
            <div style={{ fontSize:12, color:C.textTertiary, marginTop:8 }}>...and 9 more in queue</div>
          </div>
        </div>

        {/* AI log */}
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:10, overflow:"hidden", marginBottom:14 }}>
          <button onClick={() => setLogOpen(v => !v)} style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px", background:"none", border:"none", cursor:"pointer", fontFamily:"inherit" }}>
            <span style={{ fontSize:11.5, fontWeight:600, color:C.textTertiary, letterSpacing:"0.04em", textTransform:"uppercase" }}>AI search log</span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ transform: logOpen ? "rotate(90deg)" : "rotate(0)", transition:"transform 0.2s" }}>
              <path d="M4 2l4 4-4 4" stroke={C.textTertiary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {logOpen && (
            <div ref={logRef} style={{ background:"#060B14", padding:"12px 14px", maxHeight:110, overflowY:"auto", display:"flex", flexDirection:"column", gap:4 }}>
              {logLines.map((line, i) => (
                <div key={i} style={{ fontSize:11, fontFamily:"monospace", color: line.done ? C.teal : "rgba(0,201,167,0.55)", lineHeight:1.5 }}>
                  {line.done ? "✓ " : "› "}{line.text}
                </div>
              ))}
              {logLines.length === 0 && <div style={{ fontSize:11, fontFamily:"monospace", color:"rgba(0,201,167,0.3)" }}>Initialising search engine...</div>}
            </div>
          )}
        </div>

        <div style={{ display:"flex", justifyContent:"flex-end" }}>
          <button onClick={simulateComplete} style={{
            background:"rgba(0,201,167,0.08)", border:`1px dashed rgba(0,201,167,0.35)`,
            borderRadius:8, color:C.teal, fontSize:12, fontWeight:600,
            padding:"7px 16px", cursor:"pointer", fontFamily:"inherit", transition:"all 0.18s",
          }}>
            Simulate search completion →
          </button>
        </div>
      </div>
    );
  }

  // ── STEP 3 ──────────────────────────────────────────────────────────────────
  const foundCount    = AI_SCRAPE_PRODUCTS.filter(p => AI_SEARCH_RESULTS[p.sku]?.found === 4).length;
  const partialCount  = AI_SCRAPE_PRODUCTS.filter(p => { const r = AI_SEARCH_RESULTS[p.sku]; return r && r.found > 0 && r.found < 4; }).length;

  if (addingState === "done") {
    return (
      <div className="fade-up" style={{ textAlign:"center", padding:"48px 24px" }}>
        <div style={{ width:72, height:72, borderRadius:"50%", background:"rgba(0,228,160,0.12)", border:`2.5px solid ${C.success}`, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px", boxShadow:`0 0 28px rgba(0,228,160,0.25)`, animation:"checkPop 0.5s cubic-bezier(.34,1.56,.64,1) both" }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M6 16l6 6L26 9" stroke={C.success} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <div style={{ fontSize:20, fontWeight:800, color:C.success, letterSpacing:"-0.03em", marginBottom:10 }}>
          {totalImgs} images added to your product catalog!
        </div>
        <div style={{ fontSize:14, color:C.textSecondary, marginBottom:28, lineHeight:1.6 }}>
          Detection accuracy improved by an estimated <strong style={{ color:C.teal }}>23%</strong>. Web-sourced images can be replaced with professional pack shots at any time.
        </div>
        <button onClick={() => onDataReady(true)} style={{
          background:C.teal, border:"none", borderRadius:10, color:"#001A14",
          fontSize:14, fontWeight:800, padding:"12px 28px", cursor:"pointer",
          fontFamily:"inherit", display:"inline-flex", alignItems:"center", gap:8,
          boxShadow:`0 6px 20px rgba(0,201,167,0.35)`,
        }}>
          Continue to next step →
        </button>
      </div>
    );
  }

  return (
    <div className="fade-up">
      {/* Mini step indicator */}
      <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:20 }}>
        {["Select products","AI searches","Review & approve"].map((label,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center" }}>
            <div style={{ display:"flex", alignItems:"center", gap:7 }}>
              <div style={{
                width:22, height:22, borderRadius:"50%",
                background: i < 2 ? C.success : C.teal,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:10, fontWeight:700, color:"#001A14", flexShrink:0,
              }}>
                {i < 2 ? "✓" : "3"}
              </div>
              <span style={{ fontSize:12, fontWeight: i===2 ? 700 : 500, color: i===2 ? C.teal : C.success, whiteSpace:"nowrap" }}>{label}</span>
            </div>
            {i < 2 && <div style={{ width:32, height:1.5, background:`${C.teal}60`, margin:"0 8px" }} />}
          </div>
        ))}
      </div>

      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:6, gap:12, flexWrap:"wrap" }}>
        <div>
          <h3 style={{ fontSize:18, fontWeight:800, color:C.textPrimary, letterSpacing:"-0.03em", margin:"0 0 5px" }}>Review AI-found images</h3>
          <p style={{ fontSize:13.5, color:C.textSecondary, margin:0, lineHeight:1.5 }}>
            Our AI found images for {foundCount + partialCount} of {AI_SCRAPE_PRODUCTS.length} products. Review and approve before adding to your catalog.
          </p>
        </div>
        {/* Summary pills + approve all */}
        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          {[
            { label:`${foundCount} complete (4/4)`, color:C.success, bg:"rgba(0,228,160,0.1)", border:"rgba(0,228,160,0.3)" },
            { label:`${partialCount} partial (3/4)`, color:"#FFB547", bg:"rgba(255,181,71,0.1)", border:"rgba(255,181,71,0.3)" },
            { label:"0 not found", color:C.textTertiary, bg:C.overlay4, border:C.overlay10 },
          ].map(pill => (
            <span key={pill.label} style={{ fontSize:12, fontWeight:700, color:pill.color, background:pill.bg, border:`1px solid ${pill.border}`, borderRadius:20, padding:"4px 12px" }}>
              {pill.label}
            </span>
          ))}
          <button onClick={approveAll} style={{
            background:C.teal, border:"none", borderRadius:8, color:"#001A14",
            fontSize:12.5, fontWeight:700, padding:"6px 14px", cursor:"pointer", fontFamily:"inherit",
          }}>Approve all ✓</button>
          <button style={{ background:"none", border:"none", color:C.textTertiary, fontSize:12, cursor:"pointer", fontFamily:"inherit", textDecoration:"underline" }}>
            Reject all
          </button>
        </div>
      </div>

      {/* Review cards grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:16 }}>
        {reviewProds.map(p => {
          const res = AI_SEARCH_RESULTS[p.sku];
          const slots = slotApproval[p.sku] || (res ? [...res.slots] : [1,1,1,1]);
          const approvedCount = slots.filter(Boolean).length;
          const isComplete = res && res.found === 4;
          const statusColor = isComplete ? C.success : "#FFB547";
          return (
            <div key={p.sku} style={{ background:"#111827", border:`1px solid ${C.cardBorder}`, borderRadius:14, padding:"16px", overflow:"hidden" }}>
              {/* Card header */}
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12, flexWrap:"wrap" }}>
                <span style={{ fontSize:13.5, fontWeight:700, color:C.textPrimary }}>{p.name}</span>
                <span style={{ fontSize:11, color:C.textTertiary, fontFamily:"monospace" }}>{p.sku}</span>
                <span style={{ fontSize:11, fontWeight:600, color:C.textSecondary, background:C.overlay5, border:`1px solid ${C.cardBorder}`, borderRadius:5, padding:"1px 7px" }}>{p.brand}</span>
                <span style={{ marginLeft:"auto", fontSize:12, fontWeight:700, color:statusColor, background:`${statusColor}15`, border:`1px solid ${statusColor}35`, borderRadius:6, padding:"2px 9px" }}>
                  {approvedCount}/4 found {isComplete ? "✓" : ""}
                </span>
              </div>

              {/* 4 image slots */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:6, marginBottom:10 }}>
                {SLOT_LABELS.map((label, si) => {
                  const isFilled = slots[si];
                  const isMissingSlot = res && !res.slots[si];
                  return (
                    <div key={si} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                      <span style={{ fontSize:10, fontWeight:600, color:C.textTertiary }}>{label}</span>
                      <div style={{
                        position:"relative", width:"100%", paddingBottom:"100%",
                        borderRadius:8,
                        background: isFilled ? "rgba(0,201,167,0.15)" : "transparent",
                        border: isFilled ? `1.5px solid rgba(0,201,167,0.4)` : isMissingSlot ? `1.5px dashed rgba(255,181,71,0.5)` : `1.5px dashed var(--c-overlay-10)`,
                        cursor: isFilled ? "pointer" : "default",
                        overflow:"hidden",
                      }}>
                        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:2 }}>
                          {isFilled ? (
                            <>
                              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7l3.5 3.5L12 3" stroke={C.success} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                              <span style={{ fontSize:9, color:C.textTertiary }}>Web source</span>
                              <span style={{ fontSize:9, color:C.textTertiary }}>1200×900</span>
                              {/* Hover actions */}
                              <div className="slot-actions" style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", gap:4, opacity:0, transition:"opacity 0.15s", borderRadius:6 }}>
                                <button onClick={() => toggleSlot(p.sku, si)} title="Reject" style={{ background:"rgba(255,92,92,0.2)", border:`1px solid ${C.alert}`, borderRadius:4, width:20, height:20, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
                                  <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1.5 1.5l5 5M6.5 1.5l-5 5" stroke={C.alert} strokeWidth="1.5" strokeLinecap="round"/></svg>
                                </button>
                              </div>
                            </>
                          ) : isMissingSlot ? (
                            <>
                              <span style={{ fontSize:9, color:"#FFB547", fontWeight:600 }}>Not found</span>
                              <button onClick={() => toggleSlot(p.sku, si)} style={{ fontSize:9, color:C.teal, background:"none", border:"none", cursor:"pointer", fontFamily:"inherit", textDecoration:"underline", padding:0 }}>Upload manually</button>
                            </>
                          ) : (
                            <span style={{ fontSize:9, color:C.textTertiary }}>—</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Source + actions */}
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:6 }}>
                <span style={{ fontSize:10.5, color:C.textTertiary }}>Source: Google Images, Amazon.in, brand website</span>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <button onClick={() => setApproved(prev => { const n = new Set(prev); n.add(p.sku); return n; })} style={{
                    background:"rgba(0,201,167,0.1)", border:`1px solid rgba(0,201,167,0.3)`, borderRadius:7,
                    color:C.teal, fontSize:11.5, fontWeight:700, padding:"5px 12px", cursor:"pointer", fontFamily:"inherit",
                  }}>Approve all {approvedCount} ✓</button>
                  <button style={{ background:"none", border:"none", color:C.textTertiary, fontSize:11.5, cursor:"pointer", fontFamily:"inherit", textDecoration:"underline" }}>Reject product</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <button style={{ background:"none", border:"none", color:C.teal, fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"inherit", marginBottom:16 }}>
        View all {foundCount + partialCount} products →
      </button>

      {/* Final action bar */}
      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, padding:"16px 20px", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, flexWrap:"wrap" }}>
        <span style={{ fontSize:14, fontWeight:700, color:C.textPrimary }}>
          {approved.size} products reviewed · {totalImgs} images ready to add
        </span>
        <button onClick={addToCatalog} style={{
          display:"flex", alignItems:"center", gap:8,
          background:C.teal, border:"none", borderRadius:10, color:"#001A14",
          fontSize:14, fontWeight:800, padding:"11px 24px", cursor:"pointer",
          fontFamily:"inherit", boxShadow:`0 6px 20px rgba(0,201,167,0.3)`, transition:"all 0.18s",
        }}>
          {addingState === "adding" ? (
            <>
              <div style={{ width:14, height:14, borderRadius:"50%", border:"2px solid rgba(0,26,20,0.3)", borderTopColor:"#001A14", animation:"spin 0.7s linear infinite" }} />
              Adding images and generating AI embeddings...
            </>
          ) : (
            <>Add approved images to catalog →</>
          )}
        </button>
      </div>
    </div>
  );
}

// ─── Interception modal ───────────────────────────────────────────────────────
function InterceptionModal({ stats, onFindImages, onComplete }) {
  // stats: { complete, partial, missing }
  const incomplete = stats.partial + stats.missing;
  return (
    <div
      onClick={onComplete}
      style={{
        position:       "fixed",
        inset:          0,
        background:     "rgba(0,0,0,0.70)",
        backdropFilter: "blur(6px)",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        zIndex:         300,
        animation:      "fadeIn 0.15s ease both",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background:   "#111827",
          borderRadius: 20,
          borderTop:    `3px solid ${C.teal}`,
          padding:      "32px 32px 28px",
          maxWidth:     520,
          width:        "90%",
          boxShadow:    "0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(0,201,167,0.12)",
          position:     "relative",
          animation:    "interceptPop 0.22s cubic-bezier(.34,1.3,.64,1) both",
        }}
      >
        {/* Close X */}
        <button
          onClick={onComplete}
          style={{
            position:   "absolute", top:16, right:16,
            background: C.overlay6,
            border:     `1px solid var(--c-overlay-10)`,
            borderRadius: "50%",
            width:32, height:32,
            display:"flex", alignItems:"center", justifyContent:"center",
            cursor:"pointer", color:C.textTertiary, transition:"all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background=C.overlay12; e.currentTarget.style.color=C.textSecondary; }}
          onMouseLeave={e => { e.currentTarget.style.background=C.overlay6; e.currentTarget.style.color=C.textTertiary; }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
        </button>

        {/* Sparkle icon */}
        <div style={{
          width:56, height:56, borderRadius:"50%",
          background:"rgba(0,201,167,0.12)",
          border:`2px solid rgba(0,201,167,0.4)`,
          display:"flex", alignItems:"center", justifyContent:"center",
          margin:"0 auto 22px",
          boxShadow:"0 0 24px rgba(0,201,167,0.2)",
          animation:"iconPulse 2s ease-in-out infinite",
        }}>
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
            <path d="M14 3l1.8 5.5L21 9.5l-4.5 3.5 1.5 5.5L14 15.5l-4 3 1.5-5.5L7 9.5l5.2-.9L14 3z"
              stroke={C.teal} strokeWidth="1.8" strokeLinejoin="round" fill="rgba(0,201,167,0.2)"/>
            <circle cx="22" cy="22" r="3" stroke={C.teal} strokeWidth="1.5"/>
            <path d="M19.5 19.5l2 2" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>

        {/* Heading */}
        <h2 style={{
          fontSize:22, fontWeight:800, color:C.textPrimary,
          letterSpacing:"-0.03em", textAlign:"center", margin:"0 0 10px", lineHeight:1.25,
        }}>
          We noticed {incomplete} products have missing images
        </h2>
        <p style={{
          fontSize:15, color:C.textSecondary, textAlign:"center",
          margin:"0 0 22px", lineHeight:1.6,
        }}>
          Products without complete images can't be accurately detected by our AI. This directly impacts your Vision task results.
        </p>

        {/* Stats row */}
        <div style={{ display:"flex", justifyContent:"center", gap:8, marginBottom:22 }}>
          {[
            { label:`${stats.complete} complete ✓`, color:C.success,   bg:"rgba(0,228,160,0.1)",  border:"rgba(0,228,160,0.3)"  },
            { label:`${stats.partial} partial`,      color:"#FFB547",   bg:"rgba(255,181,71,0.1)", border:"rgba(255,181,71,0.3)" },
            { label:`${stats.missing} missing`,      color:C.alert,     bg:"rgba(255,92,92,0.1)",  border:"rgba(255,92,92,0.3)"  },
          ].map(p => (
            <span key={p.label} style={{
              fontSize:12.5, fontWeight:700, color:p.color,
              background:p.bg, border:`1px solid ${p.border}`,
              borderRadius:20, padding:"5px 14px",
            }}>{p.label}</span>
          ))}
        </div>

        {/* AI suggestion card */}
        <div style={{
          background:"#0D1525",
          border:`1px solid rgba(0,201,167,0.2)`,
          borderLeft:`3px solid ${C.teal}`,
          borderRadius:12, padding:"18px 18px 14px",
          marginBottom:22,
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
            <span style={{ fontSize:16 }}>✦</span>
            <span style={{ fontSize:16, fontWeight:700, color:C.teal, letterSpacing:"-0.02em" }}>
              Let our AI handle it
            </span>
          </div>
          <p style={{ fontSize:14, color:C.textSecondary, margin:"0 0 14px", lineHeight:1.6 }}>
            We can search the web and find the missing images automatically. It takes about 2 minutes for {incomplete} products and costs nothing. You'll review every image before it's added.
          </p>
          <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
            {[
              "You approve every image before it's saved",
              "Replace with your own photos anytime later",
            ].map((point, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{
                  width:18, height:18, borderRadius:"50%", flexShrink:0,
                  background:`${C.success}20`, border:`1.5px solid ${C.success}`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                }}>
                  <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                    <path d="M1.5 4.5l2 2L7.5 2" stroke={C.success} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span style={{ fontSize:13, color:C.textSecondary }}>{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Primary button */}
        <button
          onClick={onFindImages}
          style={{
            width:"100%", height:48,
            background:C.teal, border:"none", borderRadius:12,
            color:"#001A14", fontSize:15, fontWeight:800,
            cursor:"pointer", fontFamily:"inherit",
            display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            boxShadow:`0 6px 24px rgba(0,201,167,0.35)`,
            transition:"all 0.18s", marginBottom:12, letterSpacing:"-0.01em",
          }}
          onMouseEnter={e => { e.currentTarget.style.background="#00DDB8"; e.currentTarget.style.transform="translateY(-1px)"; e.currentTarget.style.boxShadow="0 10px 32px rgba(0,201,167,0.45)"; }}
          onMouseLeave={e => { e.currentTarget.style.background=C.teal; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 6px 24px rgba(0,201,167,0.35)"; }}
        >
          <span style={{ fontSize:17 }}>✦</span>
          Yes, find my missing images
        </button>

        {/* Secondary link */}
        <div style={{ textAlign:"center" }}>
          <button
            onClick={onComplete}
            style={{
              background:"none", border:"none",
              color:C.textTertiary, fontSize:13.5, fontWeight:400,
              cursor:"pointer", fontFamily:"inherit",
              textDecoration:"underline", textDecorationStyle:"dashed",
              textUnderlineOffset:3, transition:"color 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.color=C.textSecondary}
            onMouseLeave={e => e.currentTarget.style.color=C.textTertiary}
          >
            No thanks, complete onboarding anyway
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Celebration modal ────────────────────────────────────────────────────────
function CelebrationModal({ onGo, hasIncomplete }) {
  return (
    <div style={{
      position:       "fixed",
      inset:          0,
      background:     "rgba(0,0,0,0.75)",
      backdropFilter: "blur(8px)",
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      zIndex:         200,
      animation:      "fadeIn 0.3s ease both",
    }}>
      <div className="scale-in" style={{
        background:   C.card,
        border:       `1.5px solid rgba(0,201,167,0.3)`,
        borderRadius: 24,
        padding:      "48px 48px 40px",
        maxWidth:     520,
        width:        "90%",
        textAlign:    "center",
        boxShadow:    `0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,201,167,0.1)`,
        position:     "relative",
        overflow:     "hidden",
      }}>
        {/* Glow */}
        <div style={{
          position:    "absolute",
          top:         -60,
          left:        "50%",
          transform:   "translateX(-50%)",
          width:       300,
          height:      200,
          background:  "radial-gradient(ellipse, rgba(0,201,167,0.15) 0%, transparent 70%)",
          pointerEvents:"none",
        }} />

        {/* Large checkmark */}
        <div style={{
          width:          80,
          height:         80,
          borderRadius:   "50%",
          background:     "rgba(0,201,167,0.12)",
          border:         `2.5px solid ${C.teal}`,
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          margin:         "0 auto 20px",
          animation:      "checkPop 0.5s cubic-bezier(.34,1.56,.64,1) both",
          boxShadow:      `0 0 32px rgba(0,201,167,0.3)`,
        }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path d="M6 18l8 8L30 10" stroke={C.teal} strokeWidth="3"
                  strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div style={{ fontSize: 32, marginBottom: 12 }}>🎉</div>

        <h2 style={{
          fontSize:     26,
          fontWeight:   800,
          color:        C.textPrimary,
          letterSpacing:"-0.03em",
          margin:       "0 0 14px",
          lineHeight:   1.2,
        }}>
          Onboarding complete!
        </h2>

        <p style={{
          fontSize:   15,
          color:      C.textSecondary,
          margin:     "0 0 16px",
          lineHeight: 1.65,
        }}>
          You've uploaded{" "}
          <strong style={{ color: C.textPrimary }}>87 products</strong>,{" "}
          <strong style={{ color: C.textPrimary }}>56 sales reps</strong>, and{" "}
          <strong style={{ color: C.textPrimary }}>72 product image sets</strong>.
          Your Vision Engine is ready to create tasks.
        </p>

        {/* Amber tip — only when products have incomplete images */}
        {hasIncomplete && (
          <div style={{
            display:"flex", alignItems:"flex-start", gap:10,
            background:"rgba(255,181,71,0.07)",
            border:`1px solid rgba(255,181,71,0.25)`,
            borderLeft:`3px solid #FFB547`,
            borderRadius:"0 10px 10px 0",
            padding:"12px 14px",
            marginBottom:22,
            textAlign:"left",
          }}>
            <span style={{ fontSize:15, flexShrink:0, marginTop:1 }}>⚠</span>
            <p style={{ fontSize:13, color:"#FFB547", margin:0, lineHeight:1.55 }}>
              <strong>Tip:</strong> 15 products still need images. Visit{" "}
              <strong style={{ color:C.textPrimary }}>Data Manager → Product Images</strong> to upload them later.{" "}
              <span style={{ color:C.teal, textDecoration:"underline", cursor:"pointer", fontWeight:600 }}>
                Fix now →
              </span>
            </p>
          </div>
        )}

        {/* Stat row */}
        <div style={{
          display:             "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap:                 10,
          marginBottom:        32,
        }}>
          {[
            { label: "Outlets",       val: "142",  icon: "🏪" },
            { label: "Products",      val: "87",   icon: "📦" },
            { label: "Sales reps",    val: "56",   icon: "👤" },
            { label: "Image sets",    val: "72",   icon: "📸" },
          ].map(s => (
            <div key={s.label} style={{
              background:   C.overlay3,
              border:       `1px solid ${C.cardBorder}`,
              borderRadius: 10,
              padding:      "12px 8px",
            }}>
              <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.teal, letterSpacing: "-0.03em" }}>{s.val}</div>
              <div style={{ fontSize: 10.5, color: C.textTertiary, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <button
          onClick={onGo}
          style={{
            background:   C.teal,
            border:       "none",
            borderRadius: 12,
            color:        "#001A14",
            fontSize:     16,
            fontWeight:   800,
            padding:      "14px 36px",
            cursor:       "pointer",
            fontFamily:   "inherit",
            letterSpacing:"-0.02em",
            display:      "inline-flex",
            alignItems:   "center",
            gap:          10,
            boxShadow:    `0 8px 28px rgba(0,201,167,0.4)`,
            transition:   "all 0.18s",
            width:        "100%",
            justifyContent:"center",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "#00DDB8"; e.currentTarget.style.transform = "translateY(-1px)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = C.teal; e.currentTarget.style.transform = "translateY(0)"; }}
        >
          <span>✦</span>
          Go to Dashboard →
        </button>
      </div>
    </div>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ProductImageOnboarding() {
  const navigate = useNavigate();

  const [method,           setMethod]          = useState("zip");
  const [hasData,          setHasData]         = useState(false);
  const [showCelebration,  setShowCelebration] = useState(false);
  const [showInterception, setShowInterception]= useState(false);
  const [incompleteStats,  setIncompleteStats] = useState({ complete:0, partial:0, missing:0 });
  const [accuracy,         setAccuracy]        = useState(0);
  const [hovBack,          setHovBack]         = useState(false);
  const [hovComplete,      setHovComplete]     = useState(false);
  const [hovSkip,          setHovSkip]         = useState(false);

  // Inject keyframes + ai card pulse
  useEffect(() => {
    const id = "img-onboarding-kf";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = KEYFRAMES + `
        @keyframes aiCardPulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(0,201,167,0.0), 0 0 20px rgba(0,201,167,0.07); border-color: rgba(0,201,167,0.30); }
          50%     { box-shadow: 0 0 0 3px rgba(0,201,167,0.08), 0 0 28px rgba(0,201,167,0.14); border-color: rgba(0,201,167,0.60); }
        }
        @keyframes interceptPop {
          from { opacity:0; transform:scale(0.95) translateY(6px); }
          to   { opacity:1; transform:scale(1)    translateY(0);   }
        }
        @keyframes iconPulse {
          0%,100% { transform:scale(1.0); }
          50%     { transform:scale(1.05); }
        }
        .slot-actions { opacity: 0 !important; }
        div:hover > div > .slot-actions { opacity: 1 !important; }
      `;
      document.head.appendChild(s);
    }
  }, []);

  // Reset on method change
  useEffect(() => { setHasData(false); }, [method]);

  function handleDataReady(ready) {
    setHasData(ready);
    if (ready) {
      if (method === "zip") {
        setAccuracy(calcAccuracy(72, 11));           // → 83%
        setIncompleteStats({ complete:72, partial:11, missing:4 });
      } else if (method === "perproduct") {
        setAccuracy(prev => Math.min(100, prev + calcAccuracy(1, 0)));
        setIncompleteStats({ complete:1, partial:0, missing:86 });
      } else {
        // ai-scrape completed — assume all found
        setAccuracy(calcAccuracy(86, 1));
        setIncompleteStats({ complete:86, partial:1, missing:0 });
      }
    }
  }

  function handleCompleteClick() {
    if (!hasData) return;
    const { partial, missing } = incompleteStats;
    if (partial > 0 || missing > 0) {
      setShowInterception(true);
    } else {
      setShowCelebration(true);
    }
  }

  function handleInterceptionFindImages() {
    setShowInterception(false);
    setMethod("ai-scrape");
    // scroll to top of content
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleInterceptionComplete() {
    setShowInterception(false);
    setShowCelebration(true);
  }

  const METHODS = [
    {
      key:         "zip",
      recommended: true,
      title:       "Bulk upload via ZIP",
      desc:        "Create a ZIP with folders named by SKU code. Each folder contains 4 images: front.jpg, back.jpg, left.jpg, right.jpg",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : "#0A2E28",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="9" height="9" rx="2" stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8" />
            <rect x="12" y="3" width="9" height="9" rx="2" stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8" />
            <rect x="3" y="12" width="9" height="9" rx="2" stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8" />
            <rect x="12" y="12" width="9" height="9" rx="2" stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8" opacity="0.4" />
          </svg>
        </div>
      ),
    },
    {
      key:         "ai-scrape",
      recommended: false,
      title:       "Auto-find from web",
      desc:        "Don't have product images? Just give us your product list — our AI will search the web, find the best matching product images from all 4 angles, and populate your catalog automatically.",
      icon: (active) => (
        <div style={{
          width: 56, height: 56, borderRadius: 14,
          background: active ? "rgba(0,201,167,0.18)" : "rgba(0,201,167,0.08)",
          border: `1.5px solid ${active ? "rgba(0,201,167,0.6)" : "rgba(0,201,167,0.2)"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "all 0.2s",
        }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 3l1.8 5.5L21 9.5l-4.5 3.5 1.5 5.5L14 15.5l-4 3 1.5-5.5L7 9.5l5.2-.9L14 3z" stroke={C.teal} strokeWidth="1.8" strokeLinejoin="round" fill={active ? "rgba(0,201,167,0.2)" : "none"}/>
            <circle cx="22" cy="22" r="3" stroke={C.teal} strokeWidth="1.5"/>
            <path d="M19.5 19.5l2 2" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
      ),
    },
    {
      key:         "perproduct",
      recommended: false,
      title:       "Upload per product",
      desc:        "Select a product from your catalogue and upload 4 images individually. Best for small catalogues or filling in missing images.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : C.overlay4,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <EyeIcon size={24} color={active ? C.teal : C.textTertiary} />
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
      {showInterception && (
        <InterceptionModal
          stats={incompleteStats}
          onFindImages={handleInterceptionFindImages}
          onComplete={handleInterceptionComplete}
        />
      )}
      {showCelebration && (
        <CelebrationModal
          onGo={() => navigate("/home")}
          hasIncomplete={incompleteStats.partial + incompleteStats.missing > 0}
        />
      )}

      <AppNavBar activePage="dashboard" />

      {/* All 4 steps — step 4 active, steps 1-3 done */}
      <ProgressStepper currentStep={2} onSkip={() => navigate("/home")} />

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", paddingBottom: 100 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px 24px" }}>

          {/* Hero importance banner */}
          <div className="fade-up">
            <HeroBanner accuracy={accuracy} />
          </div>

          {/* Image requirements card */}
          <div className="fade-up" style={{ animationDelay: "0.05s" }}>
            <RequirementsCard />
          </div>

          {/* Upload heading */}
          <div className="fade-up" style={{ animationDelay: "0.08s", marginBottom: 6 }}>
            <h2 style={{
              fontSize:     18,
              fontWeight:   800,
              color:        C.textPrimary,
              letterSpacing:"-0.03em",
              margin:       "0 0 6px",
            }}>
              Upload your product images
            </h2>
            <p style={{ fontSize: 14, color: C.textSecondary, margin: "0 0 20px", lineHeight: 1.5 }}>
              Match images to the {TOTAL_SKUS} products from your product master.
            </p>
          </div>

          {/* Method cards — 3 wide */}
          <div className="fade-up" style={{
            display:             "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap:                 14,
            marginBottom:        28,
            animationDelay:      "0.1s",
          }}>
            {METHODS.map(m => {
              const active   = method === m.key;
              const isAi     = m.key === "ai-scrape";
              return (
                <div
                  key={m.key}
                  onClick={() => setMethod(m.key)}
                  className={isAi ? "ai-method-card" : ""}
                  style={{
                    position:   "relative",
                    background: isAi ? (active ? "rgba(0,201,167,0.06)" : "rgba(0,201,167,0.03)") : C.card,
                    border:     isAi
                      ? `1.5px solid ${active ? C.teal : "rgba(0,201,167,0.35)"}`
                      : `1.5px solid ${active ? C.teal : "#1E293B"}`,
                    borderRadius: 14,
                    padding:    "20px 18px 18px",
                    cursor:     "pointer",
                    transition: "all 0.2s ease",
                    boxShadow:  active
                      ? `0 0 0 1px rgba(0,201,167,0.3), 0 8px 24px rgba(0,201,167,0.15)`
                      : isAi ? `0 0 20px rgba(0,201,167,0.07)` : "none",
                    userSelect: "none",
                    animation:  isAi && !active ? "aiCardPulse 2s ease-in-out infinite" : "none",
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.borderColor = "rgba(0,201,167,0.5)";
                      e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,201,167,0.12)";
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active && !isAi) {
                      e.currentTarget.style.borderColor = "#1E293B";
                      e.currentTarget.style.boxShadow = "none";
                    } else if (!active && isAi) {
                      e.currentTarget.style.borderColor = "rgba(0,201,167,0.35)";
                      e.currentTarget.style.boxShadow = "0 0 20px rgba(0,201,167,0.07)";
                    }
                  }}
                >
                  {/* Badges row */}
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom: m.recommended || isAi ? 10 : 6 }}>
                    {m.recommended && (
                      <div style={{
                        background: "rgba(0,201,167,0.12)", border:`1px solid rgba(0,201,167,0.3)`,
                        borderRadius:6, padding:"2px 8px",
                        fontSize:10, fontWeight:700, color:C.teal, letterSpacing:"0.05em", textTransform:"uppercase",
                      }}>Recommended</div>
                    )}
                    {isAi && (
                      <div style={{
                        background:"rgba(0,201,167,0.15)", border:`1px solid rgba(0,201,167,0.4)`,
                        borderRadius:20, padding:"2px 9px",
                        fontSize:9.5, fontWeight:800, color:C.teal, letterSpacing:"0.08em", textTransform:"uppercase",
                        display:"flex", alignItems:"center", gap:4,
                      }}>
                        <span>✦</span> AI POWERED
                      </div>
                    )}
                  </div>

                  {/* Radio */}
                  <div style={{
                    position: "absolute", top: 12, right: 12,
                    width: 20, height: 20, borderRadius: "50%",
                    border: `2px solid ${active ? C.teal : C.overlay12}`,
                    background: active ? C.teal : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.2s",
                  }}>
                    {active && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5L8 3" stroke="#001A14" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                  </div>

                  <div style={{ marginBottom: 12 }}>{m.icon(active)}</div>

                  <div style={{ fontSize: isAi ? 17 : 15, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em", marginBottom: 7 }}>
                    {m.title}
                  </div>
                  <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.55, marginBottom: isAi ? 12 : m.key === "zip" ? 14 : 0 }}>
                    {m.desc}
                  </div>

                  {/* AI stats row */}
                  {isAi && (
                    <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:14 }}>
                      {[
                        "✦ Works for 90%+ of popular CPG products",
                        "✦ Takes ~2 minutes for 50 SKUs",
                        "✦ Completely free",
                      ].map((stat,i) => (
                        <span key={i} style={{ fontSize:12, color:C.teal, fontWeight:600 }}>{stat}</span>
                      ))}
                    </div>
                  )}

                  {/* AI CTA or ZIP template link */}
                  {isAi && (
                    <button
                      onClick={e => { e.stopPropagation(); setMethod("ai-scrape"); }}
                      style={{
                        width:"100%", padding:"10px 0",
                        background: active ? C.teal : "rgba(0,201,167,0.15)",
                        border: `1.5px solid ${active ? C.teal : "rgba(0,201,167,0.4)"}`,
                        borderRadius:9, color: active ? "#001A14" : C.teal,
                        fontSize:13, fontWeight:800, cursor:"pointer", fontFamily:"inherit",
                        transition:"all 0.18s", display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                        boxShadow: active ? `0 4px 16px rgba(0,201,167,0.3)` : "none",
                      }}>
                      <span>✦</span> Start AI scrape
                    </button>
                  )}
                  {m.key === "zip" && (
                    <button onClick={e => e.stopPropagation()} style={{
                      background:"transparent", border:`1px solid ${active ? "rgba(0,201,167,0.4)" : C.cardBorder}`,
                      borderRadius:8, color: active ? C.teal : C.textTertiary,
                      fontSize:12, fontWeight:600, padding:"6px 13px",
                      cursor:"pointer", fontFamily:"inherit", transition:"all 0.18s",
                    }}>
                      Download folder structure template ↓
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Dynamic content panel */}
          <div key={method}>
            {method === "zip"        && <BulkZipPanel    onDataReady={handleDataReady} />}
            {method === "perproduct" && <PerProductPanel onDataReady={handleDataReady} />}
            {method === "ai-scrape"  && <AiScrapePanel   onDataReady={handleDataReady} />}
          </div>

          {/* Persistent quality disclaimer */}
          <div style={{
            marginTop:    24,
            padding:      "14px 18px",
            background:   "#111827",
            border:       `1px solid ${C.cardBorder}`,
            borderLeft:   `3px solid ${C.blue}`,
            borderRadius: "0 10px 10px 0",
            display:      "flex",
            alignItems:   "flex-start",
            gap:          10,
          }}>
            <span style={{ fontSize:16, flexShrink:0, marginTop:1 }}>ℹ</span>
            <p style={{ fontSize:12, color:C.textSecondary, margin:0, lineHeight:1.6 }}>
              <strong style={{ color:C.textPrimary }}>Web-sourced images are AI-selected best matches.</strong>{" "}
              We recommend reviewing each image for accuracy. For maximum detection precision, replace web images with your own professional pack shots when available.
            </p>
          </div>
        </div>
      </div>

      {/* Fixed bottom bar */}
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
          onClick={() => navigate("/onboarding/products")}
          style={{
            background:   hovBack ? C.overlay5 : "transparent",
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 10, color: C.textSecondary,
            fontSize: 13.5, fontWeight: 600, padding: "10px 22px",
            cursor: "pointer", fontFamily: "inherit",
            transition: "all 0.18s", letterSpacing: "-0.01em",
          }}
        >
          ← Back
        </button>

        {/* Skip — more descriptive on this last step */}
        <button
          onMouseEnter={() => setHovSkip(true)}
          onMouseLeave={() => setHovSkip(false)}
          onClick={() => navigate("/home")}
          style={{
            background: "none", border: "none",
            color: hovSkip ? C.textSecondary : C.textTertiary,
            fontSize: 12.5, fontWeight: 500,
            cursor: "pointer", fontFamily: "inherit",
            transition: "color 0.18s", letterSpacing: "-0.01em",
          }}
        >
          Skip for now
        </button>

        {/* Continue to Outlets */}
        <button
          onMouseEnter={() => setHovComplete(true)}
          onMouseLeave={() => setHovComplete(false)}
          onClick={() => navigate("/onboarding/outlets")}
          style={{
            background:   hovComplete ? "#00DDB8" : C.teal,
            border:       "none",
            borderRadius: 10,
            color:        "#001A14",
            fontSize:     14,
            fontWeight:   800,
            padding:      "10px 32px",
            cursor:       "pointer",
            fontFamily:   "inherit",
            transition:   "all 0.18s",
            letterSpacing:"-0.01em",
            display:      "flex",
            alignItems:   "center",
            gap:          8,
            boxShadow:    hovComplete ? `0 4px 24px rgba(0,201,167,0.45)` : "none",
          }}
        >
          Continue to Outlets →
        </button>
      </div>
    </div>
  );
}
