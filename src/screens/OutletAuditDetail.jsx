import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import Sidebar   from "../components/Sidebar";
import { C, KEYFRAMES } from "../tokens";

// ─── Outlet Data ───────────────────────────────────────────────────────────────
const OUTLET_DB = {
  1: {
    id:          1,
    name:        "Reliance Fresh — Sector 62",
    addr:        "B-12, Sector 62, Noida",
    channel:     "Modern Trade",
    route:       "NCR — Noida",
    repInitials: "AS",
    repName:     "Amit Sharma",
    repPhone:    "+91 98100 45231",
    status:      "Completed",
    visitDate:   "Mar 22, 2024",
    checkIn:     "10:15 AM",
    checkOut:    "10:38 AM",
    purityScore: 98,
    violations:  0,
    coolerCount: 1,
    coolerAssetId: "CLR-NDA-062-01",
    barcodeScanned: true,
    planogramCompliance: 87,
    facingTotal: 26,
    facingFront: 24,
    coolerTemp:  4.2,
    doorCondition: "Clean",
    lightingStatus: "Functional",
    visibilityScore: 96,
    task:        "Cooler Purity Audit — NCR",
    taskId:      "TASK-2024-0318",
  },
};

// ─── AI Image Slots ────────────────────────────────────────────────────────────
const AI_IMAGES = [
  { id: 1, label: "Front View — Full Cooler",   angle: "primary",  tags: ["23 SKUs detected", "High confidence"],       thumb: null, ai: true, confidence: 97 },
  { id: 2, label: "Mid-shelf Close-up",          angle: "close",    tags: ["8 SKUs in frame", "Facing analysis"],         thumb: null, ai: true, confidence: 94 },
  { id: 3, label: "Door Panel — Left Side",      angle: "door",     tags: ["Door products", "Cold chain check"],          thumb: null, ai: true, confidence: 96 },
  { id: 4, label: "Barcode Scan — Asset Tag",    angle: "barcode",  tags: ["Asset confirmed", "CLR-NDA-062-01"],          thumb: null, ai: true, confidence: 100 },
];

// ─── Products Data ─────────────────────────────────────────────────────────────
const MATCHED_PRODUCTS = [
  { sku: "CC-300-RGLR",  name: "Coca-Cola Classic",    size: "300ml",  brand: "HCCB", shelf: "Mid",  facing: 4, isFocus: true,  barcodeOk: true  },
  { sku: "TU-600-RGLR",  name: "Thums Up Strong",      size: "600ml",  brand: "HCCB", shelf: "Mid",  facing: 3, isFocus: true,  barcodeOk: true  },
  { sku: "LM-300-RGLR",  name: "Limca",                size: "300ml",  brand: "HCCB", shelf: "Low",  facing: 3, isFocus: false, barcodeOk: true  },
  { sku: "SP-300-RGLR",  name: "Sprite",               size: "300ml",  brand: "HCCB", shelf: "Mid",  facing: 3, isFocus: false, barcodeOk: true  },
  { sku: "MZ-200-MANGO", name: "Maaza Mango",          size: "200ml",  brand: "HCCB", shelf: "Top",  facing: 4, isFocus: false, barcodeOk: true  },
  { sku: "KW-1L-STILL",  name: "Kinley Water",         size: "1L",     brand: "HCCB", shelf: "Low",  facing: 4, isFocus: false, barcodeOk: true  },
  { sku: "KS-300-SODA",  name: "Kinley Soda",          size: "300ml",  brand: "HCCB", shelf: "Low",  facing: 3, isFocus: false, barcodeOk: false },
];

const MISSING_PRODUCTS = [
  { sku: "SP-300-ZERO",  name: "Sprite Zero",          size: "300ml",  brand: "HCCB", planogramSlot: "Mid — Slot 3",  isFocus: false },
  { sku: "CC-300-DIET",  name: "Diet Coke",            size: "300ml",  brand: "HCCB", planogramSlot: "Top — Slot 2",  isFocus: false },
];

const FOREIGN_PRODUCTS = [];  // Clean audit!

// ─── Metric Widgets Data ───────────────────────────────────────────────────────
const FOCUS_PRODUCTS_CHECKLIST = [
  { name: "Coca-Cola Classic 300ml",  detected: true,  facing: 4, shelfOk: true  },
  { name: "Thums Up Strong 600ml",    detected: true,  facing: 3, shelfOk: true  },
  { name: "Kinley Water 1L",          detected: true,  facing: 4, shelfOk: true  },
  { name: "Sprite 300ml",             detected: true,  facing: 3, shelfOk: true  },
];

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
  ${KEYFRAMES}

  @keyframes scorePulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(0,201,167,0.15); }
    50%       { box-shadow: 0 0 0 14px rgba(0,201,167,0); }
  }
  @keyframes scanLine {
    0%   { top: 6%; opacity: 0.7; }
    50%  { top: 88%; opacity: 0.9; }
    100% { top: 6%; opacity: 0.7; }
  }
  @keyframes shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  @keyframes tagBlink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.5; }
  }

  .detail-card {
    background: ${C.card}; border: 1px solid ${C.cardBorder};
    border-radius: 14px; overflow: hidden;
  }
  .detail-card-hover {
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .detail-card-hover:hover {
    border-color: ${C.subtleBorder};
    box-shadow: 0 6px 28px rgba(0,0,0,0.3);
  }

  .product-row {
    display: grid;
    grid-template-columns: 1fr 70px 60px 70px 56px 48px;
    align-items: center; gap: 0;
    border-bottom: 1px solid rgba(30,41,59,0.6);
    padding: 10px 16px;
    transition: background 0.14s;
    cursor: default;
  }
  .product-row:last-child { border-bottom: none; }
  .product-row:hover { background: var(--c-overlay-3); }

  .missing-row {
    display: grid;
    grid-template-columns: 1fr 90px 110px;
    align-items: center; gap: 0;
    border-bottom: 1px solid rgba(30,41,59,0.6);
    padding: 10px 16px;
    transition: background 0.14s;
    cursor: default;
  }
  .missing-row:last-child { border-bottom: none; }
  .missing-row:hover { background: rgba(255,92,92,0.04); }

  .image-card {
    flex: 1; min-width: 0;
    background: #0C1524;
    border: 1px solid ${C.cardBorder};
    border-radius: 12px; overflow: hidden;
    position: relative; cursor: pointer;
    transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
  }
  .image-card:hover {
    border-color: rgba(0,201,167,0.4);
    transform: translateY(-2px);
    box-shadow: 0 10px 32px rgba(0,0,0,0.45);
  }

  .confidence-badge {
    position: absolute; top: 8px; right: 8px; z-index: 5;
    background: rgba(0,0,0,0.7); backdrop-filter: blur(6px);
    border: 1px solid rgba(0,201,167,0.3);
    border-radius: 6px; padding: 3px 8px;
    font-size: 10px; font-weight: 700; color: ${C.teal};
    font-family: "SF Mono", "Fira Code", monospace;
  }

  .ai-tag {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 10px; font-weight: 600; padding: 2px 7px;
    border-radius: 4px; white-space: nowrap;
    background: rgba(0,201,167,0.1); color: ${C.teal};
    border: 1px solid rgba(0,201,167,0.2);
  }

  .scan-line {
    position: absolute; left: 0; right: 0; height: 1.5px;
    background: linear-gradient(90deg, transparent 0%, ${C.teal} 30%, rgba(0,201,167,0.9) 50%, ${C.teal} 70%, transparent 100%);
    animation: scanLine 2.4s ease-in-out infinite;
    box-shadow: 0 0 8px rgba(0,201,167,0.6);
    pointer-events: none;
  }

  .metric-mini {
    background: var(--c-overlay-3); border: 1px solid ${C.cardBorder};
    border-radius: 10px; padding: 14px 16px;
    transition: border-color 0.2s;
  }
  .metric-mini:hover { border-color: ${C.subtleBorder}; }

  .focus-row {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 0; border-bottom: 1px solid rgba(30,41,59,0.5);
  }
  .focus-row:last-child { border-bottom: none; }

  .section-label {
    font-size: 10.5px; font-weight: 700; text-transform: uppercase;
    letter-spacing: 0.09em; color: ${C.textTertiary};
    margin-bottom: 12px;
  }

  .breadcrumb-btn {
    background: none; border: none; cursor: pointer;
    font-family: inherit; font-size: 13px; font-weight: 500;
    color: ${C.textTertiary}; padding: 0; transition: color 0.15s;
  }
  .breadcrumb-btn:hover { color: ${C.textSecondary}; }

  .tab-btn {
    padding: 8px 16px; border-radius: 8px; cursor: pointer;
    font-size: 13px; font-weight: 600; font-family: inherit;
    border: 1px solid; transition: all 0.18s;
    white-space: nowrap;
  }
`;

// ─── Score Ring SVG ────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const R   = 46;
  const circ = 2 * Math.PI * R;
  const fill = (score / 100) * circ;
  const color = score >= 95 ? C.teal : score >= 80 ? C.warning : C.alert;

  return (
    <div style={{ position: "relative", width: 116, height: 116, flexShrink: 0 }}>
      <svg width="116" height="116" viewBox="0 0 116 116">
        <circle cx="58" cy="58" r={R} fill="none" stroke={C.overlay6} strokeWidth="7" />
        <circle
          cx="58" cy="58" r={R}
          fill="none" stroke={color} strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={`${fill} ${circ}`}
          strokeDashoffset={circ * 0.25}
          style={{ filter: `drop-shadow(0 0 6px ${color}60)`, transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontSize: 26, fontWeight: 800, color, lineHeight: 1, letterSpacing: "-0.03em" }}>
          {score}
        </div>
        <div style={{ fontSize: 9, fontWeight: 700, color: C.textTertiary, letterSpacing: "0.1em", marginTop: 2 }}>
          PURITY
        </div>
      </div>
    </div>
  );
}

// ─── Mock Cooler Image ─────────────────────────────────────────────────────────
function MockCoolerImage({ type, scanning }) {
  const CFG = {
    primary: { accent: C.teal,    bg: "#071018", label: "AI·SCAN",   detections: 6 },
    close:   { accent: "#0A84FF", bg: "#060D16", label: "CLOSE·UP",  detections: 3 },
    door:    { accent: "#A168FF", bg: "#07060F", label: "DOOR·CAM",  detections: 4 },
    barcode: { accent: C.warning, bg: "#0A0A06", label: "BARCODE",   detections: 1 },
  };
  const { accent, bg, label } = CFG[type] || CFG.primary;

  // Shelf layout: 3 rows × up to 6 slots
  const SHELF_ROWS = [
    // [color, heightFraction, hasLabel, labelText]
    type === "barcode"
      ? [["#888","#888","#888"]]  // barcode view is different
      : [
          ["#D32F2F","#D32F2F","#1B8C3E","#1B8C3E","#E65100","#1565C0"],  // top shelf
          ["#D32F2F","#D32F2F","#1B8C3E","#2E7D32","#E65100","#1565C0"],  // mid shelf
          ["#D32F2F","#1B8C3E","#1565C0","#1565C0"],                       // bottom shelf
        ]
  ][0];

  const W = 260, H = 148;

  if (type === "barcode") {
    // Barcode scan view — asset tag close-up
    return (
      <div style={{ width: "100%", height: H, background: bg, position: "relative", overflow: "hidden" }}>
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <radialGradient id="bcGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor={accent} stopOpacity="0.12"/>
              <stop offset="100%" stopColor={accent} stopOpacity="0"/>
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill={bg}/>
          <ellipse cx={W/2} cy={H/2} rx={90} ry={55} fill="url(#bcGlow)"/>
          {/* Asset tag rectangle */}
          <rect x={62} y={32} width={136} height={82} rx="5" fill="#0F1A24" stroke={`${accent}55`} strokeWidth="1.5"/>
          {/* Barcode stripes */}
          {[76,82,90,95,102,108,114,120,128,134,140,146,153,159,165,172,178].map((x, i) => (
            <rect key={x} x={x} y={46} width={i % 3 === 0 ? 4 : 2} height={52} rx="0.5"
              fill={accent} opacity={i % 4 === 0 ? 0.9 : 0.55}/>
          ))}
          {/* Numbers under barcode */}
          <text x={W/2} y={113} textAnchor="middle" fontSize="8" fill={`${accent}99`} fontFamily="monospace" letterSpacing="3">
            CLR-NDA-062-01
          </text>
          {/* Corner brackets */}
          {[[55,26],[195,26],[55,110],[195,110]].map(([bx,by], qi) => {
            const dx = qi % 2 === 0 ? 1 : -1, dy = qi < 2 ? 1 : -1;
            return <g key={qi}>
              <line x1={bx} y1={by} x2={bx + dx*10} y2={by}         stroke={accent} strokeWidth="2" strokeLinecap="round"/>
              <line x1={bx} y1={by} x2={bx}          y2={by + dy*10} stroke={accent} strokeWidth="2" strokeLinecap="round"/>
            </g>;
          })}
          {/* Scan line */}
          {scanning && <rect x={62} y={60} width={136} height={2} rx="1" fill={accent} opacity="0.9"
            style={{ animation: "scanLine 2.4s ease-in-out infinite" }}/>}
          {/* Confirmed badge */}
          <rect x={90} y={118} width={80} height={16} rx="4" fill={`${accent}20`} stroke={`${accent}40`} strokeWidth="1"/>
          <text x={W/2} y={129.5} textAnchor="middle" fontSize="8.5" fill={accent} fontWeight="700" fontFamily="inherit">
            ✓ ASSET CONFIRMED
          </text>
        </svg>
        <div style={{ position:"absolute", bottom:8, left:8, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(4px)", border:`1px solid ${accent}35`, borderRadius:5, padding:"2px 7px", fontSize:9, fontWeight:700, color:accent, letterSpacing:"0.06em", fontFamily:"monospace" }}>
          {label}
        </div>
      </div>
    );
  }

  // Normal cooler view
  const slotW = 28, slotGap = 5;
  const shelfY = [20, 58, 95];   // top of each shelf row (product base)
  const shelfH = [30, 30, 28];

  // For "close" type only show middle shelf zoomed in
  const rows    = type === "close" ? [SHELF_ROWS[1]] : SHELF_ROWS;
  const rowYs   = type === "close" ? [34]            : shelfY;
  const rowHs   = type === "close" ? [46]            : shelfH;
  const startXs = type === "close" ? [18]            : [10, 10, 26];
  // door view: only bottom two rows visible
  const dispRows  = type === "door" ? rows.slice(1)  : rows;
  const dispYs    = type === "door" ? rowYs.slice(1) : rowYs;
  const dispHs    = type === "door" ? rowHs.slice(1) : rowHs;
  const dispXs    = type === "door" ? startXs.slice(1): startXs;

  return (
    <div style={{ width: "100%", height: H, background: bg, position: "relative", overflow: "hidden" }}>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`topGlow-${type}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={accent} stopOpacity="0.1"/>
            <stop offset="100%" stopColor={accent} stopOpacity="0"/>
          </linearGradient>
          <linearGradient id={`shelfGrad-${type}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="var(--c-overlay-12)"/>
            <stop offset="100%" stopColor={C.overlay4}/>
          </linearGradient>
        </defs>

        {/* Background */}
        <rect width={W} height={H} fill={bg}/>

        {/* Cooler outer frame */}
        <rect x="8" y="5" width={W-16} height={H-10} rx="6"
          fill="none" stroke={C.overlay7} strokeWidth="1.5"/>

        {/* Inner glass area */}
        <rect x="16" y="11" width={W-32} height={H-22} rx="4"
          fill={C.overlay1} stroke={C.overlay5} strokeWidth="1"/>

        {/* Top glow */}
        <rect x="16" y="11" width={W-32} height={36} rx="4"
          fill={`url(#topGlow-${type})`}/>

        {/* Shelf rails */}
        {(type === "close" ? [82] : [52, 89, H - 20]).map((y, si) => (
          <g key={si}>
            <rect x="18" y={y} width={W-36} height="3" rx="1.5"
              fill={`url(#shelfGrad-${type})`}/>
            <rect x="18" y={y+3} width={W-36} height="1" rx="0.5"
              fill="rgba(0,0,0,0.4)"/>
          </g>
        ))}

        {/* Products on shelves */}
        {dispRows.map((row, ri) => {
          const baseY = dispYs[ri];
          const bH    = dispHs[ri];
          const startX = dispXs[ri];
          return row.map((col, ci) => {
            const bx = startX + ci * (slotW + slotGap);
            const by = baseY;
            const isDetected = type !== "door" || ci < 3;
            // Bottle shape via path
            const bw = slotW - 2;
            const capH = 5, neckW = bw * 0.42, bodyW = bw;
            const nx = bx + (bodyW - neckW) / 2;
            return (
              <g key={`${ri}-${ci}`}>
                {/* Bottle body */}
                <rect x={bx+1} y={by + capH + 4} width={bw} height={bH - capH - 4} rx="2"
                  fill={col} opacity="0.82"/>
                {/* Bottle neck */}
                <rect x={nx} y={by + capH} width={neckW} height={8} rx="1"
                  fill={col} opacity="0.7"/>
                {/* Bottle cap */}
                <rect x={nx + 1} y={by} width={neckW - 2} height={capH} rx="1.5"
                  fill={C.overlay25}/>
                {/* Highlight stripe */}
                <rect x={bx + bw * 0.62} y={by + capH + 6} width={3} height={bH - capH - 10} rx="1.5"
                  fill="var(--c-overlay-20)"/>
                {/* Label band */}
                <rect x={bx+1} y={by + bH * 0.38} width={bw} height={bH * 0.28} rx="0"
                  fill="var(--c-overlay-10)"/>
                {/* AI bounding box */}
                {isDetected && (
                  <rect x={bx - 1} y={by - 1} width={bw + 4} height={bH + 3} rx="2"
                    fill="none" stroke={accent} strokeWidth="1"
                    opacity={scanning ? 0.9 : 0.5}
                    strokeDasharray={scanning ? "none" : "3,2"}/>
                )}
                {/* Detection dot */}
                {isDetected && (
                  <circle cx={bx + bw - 2} cy={by} r="3" fill={accent} opacity="0.85"/>
                )}
              </g>
            );
          });
        })}

        {/* Scan line overlay */}
        {scanning && (
          <line x1="16" x2={W-16} y1="40" y2="40"
            stroke={accent} strokeWidth="1.5" opacity="0.75"
            style={{ animation: "scanLine 2.4s ease-in-out infinite" }}/>
        )}

        {/* Temperature readout — top right corner */}
        <rect x={W - 46} y={14} width={36} height={16} rx="4"
          fill="rgba(0,0,0,0.5)" stroke={`${accent}30`} strokeWidth="1"/>
        <text x={W - 28} y={25.5} textAnchor="middle" fontSize="8.5"
          fill={accent} fontWeight="700" fontFamily="monospace">
          4.2°C
        </text>
      </svg>

      {/* Type badge */}
      <div style={{
        position: "absolute", bottom: 8, left: 8,
        background: "rgba(0,0,0,0.72)", backdropFilter: "blur(4px)",
        border: `1px solid ${accent}35`, borderRadius: 5,
        padding: "2px 7px", fontSize: 9, fontWeight: 700,
        color: accent, letterSpacing: "0.06em", fontFamily: "monospace",
      }}>
        {label}
      </div>
    </div>
  );
}

// ─── Shelf Dot Grid — facing visualiser ───────────────────────────────────────
function ShelfDotGrid({ total, front }) {
  // Two shelf rows
  const perRow = Math.ceil(total / 2);
  const dots = Array.from({ length: total }, (_, i) => i < front);
  return (
    <div>
      {[0, 1].map(row => (
        <div key={row} style={{ display: "flex", gap: 5, marginBottom: row === 0 ? 6 : 0 }}>
          {dots.slice(row * perRow, row * perRow + perRow).map((ok, i) => (
            <div key={i} style={{
              width: 16, height: 20, borderRadius: 3, flexShrink: 0,
              background: ok
                ? `linear-gradient(180deg, ${C.teal} 0%, #00A888 100%)`
                : "rgba(255,181,71,0.18)",
              border: `1.5px solid ${ok ? "rgba(0,201,167,0.5)" : "rgba(255,181,71,0.45)"}`,
              boxShadow: ok ? `0 0 6px rgba(0,201,167,0.25)` : "none",
              position: "relative", overflow: "hidden",
            }}>
              {ok && (
                <div style={{
                  position: "absolute", top: 0, left: "35%", width: "20%", height: "100%",
                  background: "var(--c-overlay-20)", borderRadius: 1,
                }} />
              )}
            </div>
          ))}
        </div>
      ))}
      <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 10, height: 12, borderRadius: 2, background: C.teal, opacity: 0.85 }} />
          <span style={{ fontSize: 10.5, color: C.textTertiary, fontWeight: 500 }}>Facing front ({front})</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 10, height: 12, borderRadius: 2, background: "rgba(255,181,71,0.18)", border: `1px solid rgba(255,181,71,0.45)` }} />
          <span style={{ fontSize: 10.5, color: C.textTertiary, fontWeight: 500 }}>Not fronted ({total - front})</span>
        </div>
      </div>
    </div>
  );
}

// ─── Sparkline — visit history trend ──────────────────────────────────────────
const VISIT_HISTORY = [
  { label: "Mar 1",  score: 91 },
  { label: "Mar 6",  score: 94 },
  { label: "Mar 10", score: 92 },
  { label: "Mar 14", score: 96 },
  { label: "Mar 17", score: 95 },
  { label: "Mar 20", score: 97 },
  { label: "Mar 22", score: 98 },
];

function SparklineTrend() {
  const W = 248, H = 72;
  const PAD = { t: 8, b: 18, l: 6, r: 6 };
  const iW = W - PAD.l - PAD.r;
  const iH = H - PAD.t - PAD.b;
  const minV = 88, maxV = 100;

  const pts = VISIT_HISTORY.map((d, i) => ({
    x: PAD.l + (i / (VISIT_HISTORY.length - 1)) * iW,
    y: PAD.t + (1 - (d.score - minV) / (maxV - minV)) * iH,
    score: d.score,
    label: d.label,
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${pts[pts.length - 1].x},${H - PAD.b} L${pts[0].x},${H - PAD.b} Z`;

  return (
    <div style={{ position: "relative" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", display: "block" }}>
        <defs>
          <linearGradient id="sparkArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={C.teal} stopOpacity="0.22" />
            <stop offset="100%" stopColor={C.teal} stopOpacity="0"    />
          </linearGradient>
        </defs>
        {/* Horizontal guide lines */}
        {[92, 96, 100].map(v => {
          const gy = PAD.t + (1 - (v - minV) / (maxV - minV)) * iH;
          return (
            <g key={v}>
              <line x1={PAD.l} y1={gy} x2={W - PAD.r} y2={gy} stroke={C.overlay5} strokeWidth="1" strokeDasharray="3,4" />
              <text x={W - PAD.r + 4} y={gy + 3.5} fontSize="8" fill={C.textTertiary} fontFamily="monospace">{v}</text>
            </g>
          );
        })}
        {/* Area fill */}
        <path d={areaPath} fill="url(#sparkArea)" />
        {/* Line */}
        <path d={linePath} fill="none" stroke={C.teal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          style={{ filter: "drop-shadow(0 0 3px rgba(0,201,167,0.5))" }} />
        {/* Dots */}
        {pts.map((p, i) => {
          const isLast = i === pts.length - 1;
          return (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={isLast ? 5 : 3}
                fill={isLast ? C.teal : "#111827"}
                stroke={C.teal} strokeWidth={isLast ? 0 : 1.5}
                style={isLast ? { filter: "drop-shadow(0 0 5px rgba(0,201,167,0.7))" } : {}}
              />
              {/* X-axis labels — only first, mid, last */}
              {(i === 0 || i === 3 || i === pts.length - 1) && (
                <text x={p.x} y={H - 3} textAnchor="middle" fontSize="8.5" fill={i === pts.length - 1 ? C.teal : C.textTertiary} fontFamily="inherit" fontWeight={i === pts.length - 1 ? "700" : "400"}>
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
        {/* Tooltip for latest point */}
        {(() => {
          const last = pts[pts.length - 1];
          return (
            <g>
              <rect x={last.x - 16} y={last.y - 20} width={32} height={15} rx="4"
                fill="rgba(0,0,0,0.75)" stroke="rgba(0,201,167,0.35)" strokeWidth="1" />
              <text x={last.x} y={last.y - 9} textAnchor="middle" fontSize="9" fill={C.teal} fontWeight="700" fontFamily="monospace">
                {last.score}
              </text>
            </g>
          );
        })()}
      </svg>
      <div style={{ fontSize: 10, color: C.textTertiary, marginTop: 2 }}>Last 7 visits — purity score trend</div>
    </div>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function OutletAuditDetail() {
  const navigate = useNavigate();
  const { outletId } = useParams();
  const outlet = OUTLET_DB[outletId || 1] || OUTLET_DB[1];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [productTab,     setProductTab    ] = useState("matched"); // matched | missing | foreign
  const [showRepNotes,   setShowRepNotes  ] = useState(false);

  const facingPct = Math.round((outlet.facingFront / outlet.facingTotal) * 100);
  const matchedCount = MATCHED_PRODUCTS.length;
  const missingCount = MISSING_PRODUCTS.length;
  const foreignCount = FOREIGN_PRODUCTS.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: C.bg, color: C.textPrimary, fontFamily: "'Inter', system-ui, sans-serif", overflow: "hidden" }}>
      <style>{CSS}</style>
      <AppNavBar activePage="analytics" />

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar activePage="dashboard" />

        {/* ── Main scroll area ────────────────────────────────────────── */}
        <main style={{ flex: 1, overflowY: "auto", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}>

          {/* ── Breadcrumb ────────────────────────────────────────────── */}
          <div className="fade-up" style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <button className="breadcrumb-btn" onClick={() => navigate("/dashboard")}>My Tasks</button>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 2.5l3.5 3.5L4 9.5" stroke={C.cardBorder} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <button className="breadcrumb-btn" onClick={() => navigate("/task/1")}>Cooler Purity Audit — NCR</button>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 2.5l3.5 3.5L4 9.5" stroke={C.cardBorder} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <button className="breadcrumb-btn" onClick={() => navigate("/outlets")}>All Outlets</button>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 2.5l3.5 3.5L4 9.5" stroke={C.cardBorder} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{outlet.name}</span>
          </div>

          {/* ── Hero Banner ───────────────────────────────────────────── */}
          <div className="fade-up detail-card" style={{ animationDelay: "0.05s", padding: "20px 24px", background: "linear-gradient(135deg, #111827 0%, #0E1B2E 100%)", borderColor: C.subtleBorder, position: "relative", overflow: "hidden" }}>
            {/* Faint grid */}
            <div className="bg-grid" style={{ position: "absolute", inset: 0, opacity: 0.4, pointerEvents: "none" }} />

            <div style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 24, flexWrap: "wrap" }}>
              {/* Left: outlet meta */}
              <div style={{ flex: 1, minWidth: 280 }}>
                {/* Status pill */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    background: "rgba(0,228,160,0.1)", border: "1.5px solid rgba(0,228,160,0.3)",
                    borderRadius: 20, padding: "3px 10px",
                    fontSize: 11, fontWeight: 700, color: C.success,
                  }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.success, animation: "pulseDot 2s ease-in-out infinite" }} />
                    Audit Completed
                  </div>
                  <div style={{ fontSize: 11, color: C.textTertiary, fontWeight: 500 }}>{outlet.visitDate} · {outlet.checkIn} – {outlet.checkOut}</div>
                </div>

                <h1 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800, letterSpacing: "-0.03em", color: C.textPrimary, lineHeight: 1.2 }}>
                  {outlet.name}
                </h1>
                <div style={{ fontSize: 13, color: C.textTertiary, marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1a3.5 3.5 0 013.5 3.5C9.5 7.5 6 11 6 11S2.5 7.5 2.5 4.5A3.5 3.5 0 016 1z" stroke={C.textTertiary} strokeWidth="1.2"/><circle cx="6" cy="4.5" r="1.2" fill={C.textTertiary}/></svg>
                  {outlet.addr}
                </div>

                {/* Tags row */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 18 }}>
                  {[
                    { label: outlet.channel,     color: "#0A84FF", bg: "rgba(10,132,255,0.1)",  border: "rgba(10,132,255,0.25)" },
                    { label: outlet.route,        color: C.textSecondary, bg: C.overlay5, border: C.subtleBorder },
                    { label: `Task: ${outlet.taskId}`, color: C.textTertiary, bg: "transparent", border: C.cardBorder },
                  ].map(t => (
                    <span key={t.label} style={{
                      fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 6,
                      color: t.color, background: t.bg, border: `1px solid ${t.border}`,
                    }}>{t.label}</span>
                  ))}
                </div>

                {/* Rep info */}
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: `linear-gradient(135deg, ${C.teal}, #00A888)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 800, fontSize: 12, color: "#001A14",
                    boxShadow: `0 0 12px rgba(0,201,167,0.3)`, flexShrink: 0,
                  }}>
                    {outlet.repInitials}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{outlet.repName}</div>
                    <div style={{ fontSize: 11, color: C.textTertiary }}>{outlet.repPhone} · Field Representative</div>
                  </div>
                  <button
                    onClick={() => setShowRepNotes(!showRepNotes)}
                    style={{
                      marginLeft: "auto",
                      background: showRepNotes ? "rgba(0,201,167,0.1)" : C.overlay4,
                      border: `1px solid ${showRepNotes ? "rgba(0,201,167,0.3)" : C.cardBorder}`,
                      borderRadius: 8, padding: "6px 12px", cursor: "pointer",
                      fontSize: 12, fontWeight: 600, color: showRepNotes ? C.teal : C.textSecondary,
                      fontFamily: "inherit", transition: "all 0.18s", display: "flex", alignItems: "center", gap: 5,
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 3.5h9M2 6.5h6M2 9.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                    Field Notes
                  </button>
                </div>

                {/* Rep notes panel */}
                {showRepNotes && (
                  <div style={{
                    marginTop: 14, padding: "12px 14px", borderRadius: 10,
                    background: "rgba(0,201,167,0.05)", border: `1px solid rgba(0,201,167,0.15)`,
                    animation: "fadeInUp 0.3s ease both",
                  }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: C.teal, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                      Rep Field Notes — Amit Sharma
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>
                      "Cooler was clean and well-organised. Store manager confirmed cooler is checked every morning. Two SKUs (Sprite Zero, Diet Coke) were out of stock at warehouse level — not store negligence. Barcode scanned successfully. Cooler temperature nominal at 4.2°C."
                    </p>
                    <div style={{ marginTop: 8, fontSize: 11, color: C.textTertiary }}>Submitted: Mar 22, 10:38 AM</div>
                  </div>
                )}
              </div>

              {/* Right: score cluster */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, flexShrink: 0 }}>
                <ScoreRing score={outlet.purityScore} />
                <div style={{
                  display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: 200,
                }}>
                  {[
                    { label: "Violations",    value: outlet.violations,   good: outlet.violations === 0, fmt: v => v === 0 ? "None" : v },
                    { label: "Planogram",     value: outlet.planogramCompliance, good: true, fmt: v => `${v}%` },
                    { label: "Facing",        value: facingPct,            good: facingPct >= 90,         fmt: v => `${v}%` },
                    { label: "Cooler Temp",   value: outlet.coolerTemp,    good: true,                    fmt: v => `${v}°C` },
                  ].map(m => (
                    <div key={m.label} style={{
                      background: C.overlay4, border: `1px solid ${C.cardBorder}`,
                      borderRadius: 9, padding: "9px 10px", textAlign: "center",
                    }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: m.good ? C.teal : C.warning, letterSpacing: "-0.02em" }}>
                        {m.fmt(m.value)}
                      </div>
                      <div style={{ fontSize: 10, color: C.textTertiary, fontWeight: 500, marginTop: 2 }}>{m.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── AI Captured Images ────────────────────────────────────── */}
          <div className="fade-up" style={{ animationDelay: "0.1s" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, marginBottom: 2 }}>AI-Captured Evidence</div>
                <div style={{ fontSize: 12, color: C.textTertiary }}>{AI_IMAGES.length} images processed by Vision Engine · <span style={{ color: C.teal }}>All frames analysed</span></div>
              </div>
              {/* AI badge */}
              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "rgba(0,201,167,0.08)", border: "1px solid rgba(0,201,167,0.2)",
                borderRadius: 8, padding: "5px 11px",
              }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.teal, animation: "pulseDot 2s ease-in-out infinite" }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: C.teal }}>AI VISION ENGINE</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              {AI_IMAGES.map((img, i) => (
                <div key={img.id}
                  className="image-card"
                  onClick={() => setActiveImageIdx(i)}
                  style={{ borderColor: activeImageIdx === i ? "rgba(0,201,167,0.5)" : C.cardBorder }}
                >
                  <MockCoolerImage type={img.angle} scanning={activeImageIdx === i} />

                  {/* Confidence badge */}
                  <div className="confidence-badge">{img.confidence}%</div>

                  {/* Bottom info */}
                  <div style={{ padding: "10px 12px", background: "#0A1220" }}>
                    <div style={{ fontSize: 11.5, fontWeight: 600, color: C.textPrimary, marginBottom: 6, lineHeight: 1.3 }}>
                      {img.label}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {img.tags.map(t => (
                        <span key={t} className="ai-tag">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Two-column: Product Analysis + Metrics ────────────────── */}
          <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 16, animationDelay: "0.15s" }}>

            {/* ── Left: Product Analysis ─────────────────────────────── */}
            <div className="detail-card">
              {/* Header */}
              <div style={{ padding: "16px 18px 0", borderBottom: `1px solid ${C.cardBorder}` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary, marginBottom: 2 }}>Product Analysis</div>
                    <div style={{ fontSize: 11.5, color: C.textTertiary }}>AI detection results vs. planogram</div>
                  </div>
                  {/* Summary pills */}
                  <div style={{ display: "flex", gap: 7 }}>
                    {[
                      { label: `${matchedCount} matched`, color: C.success,  bg: "rgba(0,228,160,0.1)",  border: "rgba(0,228,160,0.25)"  },
                      { label: `${missingCount} missing`,  color: C.warning,  bg: "rgba(255,181,71,0.1)", border: "rgba(255,181,71,0.25)" },
                      { label: `${foreignCount} foreign`, color: foreignCount === 0 ? C.textTertiary : C.alert,
                        bg: foreignCount === 0 ? C.overlay4 : "rgba(255,92,92,0.1)",
                        border: foreignCount === 0 ? C.cardBorder : "rgba(255,92,92,0.25)" },
                    ].map(p => (
                      <span key={p.label} style={{
                        fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20,
                        color: p.color, background: p.bg, border: `1px solid ${p.border}`,
                      }}>{p.label}</span>
                    ))}
                  </div>
                </div>

                {/* Tabs */}
                <div style={{ display: "flex", gap: 4, paddingBottom: 0 }}>
                  {[
                    { key: "matched", label: `Matched (${matchedCount})`,  color: C.success },
                    { key: "missing", label: `Missing (${missingCount})`,  color: C.warning },
                    { key: "foreign", label: `Foreign (${foreignCount})`,  color: foreignCount === 0 ? C.textTertiary : C.alert },
                  ].map(tab => {
                    const active = productTab === tab.key;
                    return (
                      <button key={tab.key}
                        onClick={() => setProductTab(tab.key)}
                        style={{
                          background: "none", border: "none", cursor: "pointer",
                          fontFamily: "inherit", padding: "6px 14px",
                          fontSize: 12.5, fontWeight: active ? 700 : 500,
                          color: active ? tab.color : C.textTertiary,
                          borderBottom: `2px solid ${active ? tab.color : "transparent"}`,
                          transition: "all 0.18s",
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Table header */}
              {productTab === "matched" && (
                <>
                  <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 70px 60px 70px 56px 48px",
                    padding: "7px 16px", background: "#0C1220",
                    borderBottom: `1px solid ${C.cardBorder}`,
                  }}>
                    {["Product", "Size", "Shelf", "Facing", "Focus", "Scan"].map(h => (
                      <div key={h} style={{ fontSize: 10, fontWeight: 700, color: C.textTertiary, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</div>
                    ))}
                  </div>
                  {MATCHED_PRODUCTS.map(p => (
                    <div key={p.sku} className="product-row">
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary, marginBottom: 1 }}>{p.name}</div>
                        <div style={{ fontSize: 10.5, color: C.textTertiary, fontFamily: "monospace" }}>{p.sku}</div>
                      </div>
                      <div style={{ fontSize: 12, color: C.textSecondary }}>{p.size}</div>
                      <div style={{ fontSize: 11, color: C.textTertiary }}>{p.shelf}</div>
                      <div style={{ fontSize: 12, color: C.teal, fontWeight: 700 }}>{p.facing}×</div>
                      <div>
                        {p.isFocus ? (
                          <div style={{
                            width: 18, height: 18, borderRadius: "50%",
                            background: "rgba(0,201,167,0.15)", border: `1.5px solid ${C.teal}`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}>
                            <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1.5 4.5l2 2 4-4" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </div>
                        ) : <div style={{ width: 18, height: 18, borderRadius: "50%", background: C.overlay4, border: `1px solid ${C.cardBorder}` }} />}
                      </div>
                      <div>
                        {p.barcodeOk ? (
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <rect x="1" y="3" width="2" height="10" rx="0.5" fill={C.teal} opacity="0.9"/>
                            <rect x="4" y="3" width="1" height="10" rx="0.5" fill={C.teal} opacity="0.7"/>
                            <rect x="6" y="3" width="2" height="10" rx="0.5" fill={C.teal} opacity="0.9"/>
                            <rect x="9" y="3" width="1" height="10" rx="0.5" fill={C.teal} opacity="0.7"/>
                            <rect x="11" y="3" width="2" height="10" rx="0.5" fill={C.teal} opacity="0.9"/>
                            <rect x="14" y="3" width="1" height="10" rx="0.5" fill={C.teal} opacity="0.7"/>
                          </svg>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3l8 8M11 3l-8 8" stroke={C.warning} strokeWidth="1.5" strokeLinecap="round"/></svg>
                        )}
                      </div>
                    </div>
                  ))}
                </>
              )}

              {productTab === "missing" && (
                <>
                  <div style={{ padding: "12px 16px", background: "rgba(255,181,71,0.04)", borderBottom: `1px solid ${C.cardBorder}` }}>
                    <div style={{ fontSize: 12, color: C.warning, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1L13 12H1L7 1z" stroke={C.warning} strokeWidth="1.4" strokeLinejoin="round"/><path d="M7 5.5v3M7 10h.01" stroke={C.warning} strokeWidth="1.4" strokeLinecap="round"/></svg>
                      {missingCount} SKUs from planogram not detected in cooler
                    </div>
                    <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 3 }}>
                      Rep notes: both items are out of stock at warehouse level — not an in-store violation.
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 110px", padding: "7px 16px", background: "#0C1220", borderBottom: `1px solid ${C.cardBorder}` }}>
                    {["Product", "Size", "Planogram Slot"].map(h => (
                      <div key={h} style={{ fontSize: 10, fontWeight: 700, color: C.textTertiary, textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</div>
                    ))}
                  </div>
                  {MISSING_PRODUCTS.map(p => (
                    <div key={p.sku} className="missing-row">
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: C.textPrimary, marginBottom: 1 }}>{p.name}</div>
                        <div style={{ fontSize: 10.5, color: C.textTertiary, fontFamily: "monospace" }}>{p.sku}</div>
                      </div>
                      <div style={{ fontSize: 12, color: C.textSecondary }}>{p.size}</div>
                      <div style={{ fontSize: 11.5, color: C.warning, fontWeight: 500 }}>{p.planogramSlot}</div>
                    </div>
                  ))}
                </>
              )}

              {productTab === "foreign" && (
                <div style={{ padding: "48px 24px", textAlign: "center" }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: "50%",
                    background: "rgba(0,228,160,0.1)", border: `2px solid rgba(0,228,160,0.3)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 14px", animation: "scorePulse 2.5s ease-in-out infinite",
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke={C.success} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.success, marginBottom: 6 }}>Zero Foreign Products</div>
                  <div style={{ fontSize: 13, color: C.textTertiary, maxWidth: 280, margin: "0 auto" }}>
                    No competitor or unauthorised products detected in the cooler. This is what drives the 98% purity score.
                  </div>
                </div>
              )}
            </div>

            {/* ── Right: Metrics Panel ───────────────────────────────── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Cooler Asset */}
              <div className="detail-card detail-card-hover" style={{ padding: "16px 18px" }}>
                <div className="section-label">Cooler Asset</div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 9, flexShrink: 0,
                    background: outlet.barcodeScanned ? "rgba(0,201,167,0.12)" : "rgba(255,92,92,0.1)",
                    border: `1.5px solid ${outlet.barcodeScanned ? "rgba(0,201,167,0.35)" : "rgba(255,92,92,0.3)"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <rect x="1" y="4" width="2.5" height="10" rx="0.5" fill={outlet.barcodeScanned ? C.teal : C.alert}/>
                      <rect x="4.5" y="4" width="1.5" height="10" rx="0.5" fill={outlet.barcodeScanned ? C.teal : C.alert} opacity="0.7"/>
                      <rect x="7" y="4" width="2.5" height="10" rx="0.5" fill={outlet.barcodeScanned ? C.teal : C.alert}/>
                      <rect x="10.5" y="4" width="1.5" height="10" rx="0.5" fill={outlet.barcodeScanned ? C.teal : C.alert} opacity="0.7"/>
                      <rect x="13" y="4" width="2.5" height="10" rx="0.5" fill={outlet.barcodeScanned ? C.teal : C.alert}/>
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: outlet.barcodeScanned ? C.success : C.alert }}>
                      {outlet.barcodeScanned ? "Barcode Scanned ✓" : "Not Scanned"}
                    </div>
                    <div style={{ fontSize: 10.5, color: C.textTertiary, fontFamily: "monospace", marginTop: 2 }}>{outlet.coolerAssetId}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[
                    { label: "Door Condition",  value: outlet.doorCondition,   ok: true  },
                    { label: "Lighting",        value: outlet.lightingStatus,  ok: true  },
                    { label: "Temperature",     value: `${outlet.coolerTemp}°C`, ok: true  },
                    { label: "Coolers audited", value: outlet.coolerCount,     ok: true  },
                  ].map(m => (
                    <div key={m.label} style={{
                      background: C.overlay3, borderRadius: 8,
                      padding: "8px 10px", border: `1px solid ${C.cardBorder}`,
                    }}>
                      <div style={{ fontSize: 10, color: C.textTertiary, marginBottom: 3, fontWeight: 500 }}>{m.label}</div>
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: m.ok ? C.textPrimary : C.alert }}>{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Focus Products */}
              <div className="detail-card detail-card-hover" style={{ padding: "16px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div className="section-label" style={{ margin: 0 }}>Focus Products</div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 20,
                    color: C.teal, background: "rgba(0,201,167,0.1)", border: `1px solid rgba(0,201,167,0.2)`,
                  }}>
                    {FOCUS_PRODUCTS_CHECKLIST.filter(f => f.detected).length}/{FOCUS_PRODUCTS_CHECKLIST.length} detected
                  </span>
                </div>
                {FOCUS_PRODUCTS_CHECKLIST.map(fp => (
                  <div key={fp.name} className="focus-row">
                    <div style={{
                      width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                      background: fp.detected ? "rgba(0,201,167,0.15)" : "rgba(255,92,92,0.1)",
                      border: `1.5px solid ${fp.detected ? C.teal : C.alert}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {fp.detected ? (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5 4-4" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      ) : (
                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1.5 1.5l5 5M6.5 1.5l-5 5" stroke={C.alert} strokeWidth="1.4" strokeLinecap="round"/></svg>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fp.name}</div>
                    </div>
                    <div style={{ fontSize: 12, color: C.teal, fontWeight: 700, flexShrink: 0 }}>{fp.facing}× facing</div>
                  </div>
                ))}
              </div>

              {/* Facing Count */}
              <div className="detail-card detail-card-hover" style={{ padding: "16px 18px" }}>
                <div className="section-label">Product Facing</div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: C.teal, letterSpacing: "-0.03em" }}>
                      {outlet.facingFront}<span style={{ fontSize: 14, color: C.textTertiary, fontWeight: 400 }}>/{outlet.facingTotal}</span>
                    </div>
                    <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 1 }}>products facing front</div>
                  </div>
                  <div style={{
                    width: 52, height: 52, borderRadius: "50%", flexShrink: 0, position: "relative",
                    background: `conic-gradient(${C.teal} 0% ${facingPct}%, var(--c-overlay-6) ${facingPct}% 100%)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <div style={{
                      width: 38, height: 38, borderRadius: "50%", background: C.card,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 800, color: C.teal,
                    }}>{facingPct}%</div>
                  </div>
                </div>
                <ShelfDotGrid total={outlet.facingTotal} front={outlet.facingFront} />
              </div>

              {/* Visibility Score */}
              <div className="detail-card detail-card-hover" style={{ padding: "16px 18px" }}>
                <div className="section-label">Visibility Score</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: C.teal, letterSpacing: "-0.03em", marginBottom: 4 }}>
                  {outlet.visibilityScore}<span style={{ fontSize: 14, color: C.textTertiary, fontWeight: 400 }}>/100</span>
                </div>
                <div style={{ fontSize: 11.5, color: C.textTertiary, marginBottom: 12 }}>Purity trend across last 7 visits</div>
                <SparklineTrend />
              </div>
            </div>
          </div>

          {/* ── Purity Score Breakdown ────────────────────────────────── */}
          <div className="fade-up detail-card" style={{ animationDelay: "0.2s", padding: "18px 22px" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.textPrimary, marginBottom: 4 }}>Cooler Purity Score Breakdown</div>
            <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 18 }}>How the 98/100 purity score was calculated by the Vision Engine</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
              {[
                { label: "No foreign products",      score: 40,  max: 40, color: C.success, icon: "🧊",
                  detail: "Zero competitor or non-HCCB products detected" },
                { label: "SKU compliance",           score: 30,  max: 34, color: C.warning, icon: "📦",
                  detail: "2 SKUs missing from planogram (warehouse OOS)" },
                { label: "Facing & visibility",      score: 16,  max: 16, color: C.success, icon: "👁️",
                  detail: "24/26 products correctly fronted" },
                { label: "Asset & documentation",    score: 12,  max: 10, color: C.teal,   icon: "📱",
                  detail: "Barcode scanned, rep notes submitted on time" },
              ].map(s => (
                <div key={s.label} style={{
                  background: C.overlay3, border: `1px solid ${C.cardBorder}`,
                  borderRadius: 12, padding: "14px 16px",
                  borderTop: `3px solid ${s.color}`,
                }}>
                  <div style={{ fontSize: 20, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: s.color, letterSpacing: "-0.03em", marginBottom: 2 }}>
                    {s.score}<span style={{ fontSize: 12, color: C.textTertiary, fontWeight: 400 }}>/{s.max}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.textPrimary, marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: C.textTertiary, lineHeight: 1.5 }}>{s.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Bottom: Intent Briefing ───────────────────────────────── */}
          <div className="fade-up detail-card" style={{ animationDelay: "0.25s", padding: "18px 22px", borderColor: "rgba(0,201,167,0.15)", marginBottom: 8 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                background: "rgba(0,201,167,0.12)", border: `1.5px solid rgba(0,201,167,0.3)`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <circle cx="9" cy="9" r="7" stroke={C.teal} strokeWidth="1.5"/>
                  <path d="M9 6v4M9 12h.01" stroke={C.teal} strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.teal, marginBottom: 6 }}>Outlet Audit Intent</div>
                <p style={{ margin: "0 0 10px", fontSize: 13, color: C.textSecondary, lineHeight: 1.65 }}>
                  This audit was conducted as part of the <strong style={{ color: C.textPrimary }}>Cooler Purity Initiative — NCR Quarter 1</strong>, targeting Modern Trade accounts in the Noida corridor. The primary objective was to ensure HCCB coolers remain free from competitor products, with high product visibility and accurate planogram execution.
                </p>
                <p style={{ margin: "0 0 10px", fontSize: 13, color: C.textSecondary, lineHeight: 1.65 }}>
                  <strong style={{ color: C.textPrimary }}>Reliance Fresh — Sector 62</strong> is a high-priority Modern Trade outlet with strong foot traffic (Category A). Maintaining cooler purity here directly impacts brand share of throat during peak sales hours. Rep <strong style={{ color: C.textPrimary }}>Amit Sharma</strong> has maintained a 100% visit rate for this outlet this quarter.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[
                    { label: "No violations",         color: C.success, bg: "rgba(0,228,160,0.1)",  border: "rgba(0,228,160,0.25)"  },
                    { label: "Category A outlet",     color: C.blue,    bg: "rgba(10,132,255,0.1)", border: "rgba(10,132,255,0.25)" },
                    { label: "Q1 purity: maintained", color: C.teal,    bg: "rgba(0,201,167,0.1)",  border: "rgba(0,201,167,0.25)"  },
                    { label: "2 SKUs OOS (warehouse)",color: C.warning, bg: "rgba(255,181,71,0.1)", border: "rgba(255,181,71,0.25)" },
                  ].map(t => (
                    <span key={t.label} style={{
                      fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 20,
                      color: t.color, background: t.bg, border: `1px solid ${t.border}`,
                    }}>{t.label}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
