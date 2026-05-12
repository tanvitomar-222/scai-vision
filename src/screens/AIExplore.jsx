import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { C, KEYFRAMES } from "../tokens";
import IconSidebar from "../components/IconSidebar";
import { comingSoon } from "../utils/comingSoon";

// ─── Static data ─────────────────────────────────────────────────────────────
const CARDS_DATA = [
  {
    id: 1,
    category: "coverage",
    categoryLabel: "Coverage gap",
    categoryColor: C.teal,
    isNew: true,
    impact: 95,
    timestamp: null,
    title: "Cooler audit for South region",
    desc: "127 outlets in your South territory (Chennai + Bangalore) have HCCB branded coolers but zero active audit tasks. This is your largest uncovered segment. Competitors may be infiltrating unmonitored coolers.",
    evidence: [
      { label: "127 outlets",          color: C.teal    },
      { label: "0 active tasks",        color: C.alert   },
      { label: "Est. 15-20 violations", color: C.warning },
    ],
    primaryBtn: { label: "Create this task →", bg: C.teal, color: "#000", isCreate: true },
    extraBtns:  [{ label: "Dismiss", isDismiss: true }, { label: "Save for later", isSave: true }],
  },
  {
    id: 2,
    category: "competitive",
    categoryLabel: "Competitive threat",
    categoryColor: C.alert,
    isNew: true,
    impact: 91,
    timestamp: null,
    title: "Pepsi new launch — shelf impact tracking",
    desc: "Market intelligence detected 2 new Pepsi SKUs (Pepsi Black 330ml, 7Up Revive 500ml) appearing in 34 stores across NCR this week. Set up competitive shelf share tracking before they establish shelf presence.",
    evidence: [
      { label: "2 new SKUs",         color: C.alert   },
      { label: "34 stores affected", color: C.warning },
      { label: "NCR region",         color: C.textSecondary },
    ],
    primaryBtn: { label: "Create this task →", bg: C.teal, color: "#000", isCreate: true },
    extraBtns:  [{ label: "Dismiss", isDismiss: true }, { label: "Save for later", isSave: true }],
  },
  {
    id: 3,
    category: "performance",
    categoryLabel: "Performance boost",
    categoryColor: C.blue,
    isNew: true,
    impact: 88,
    timestamp: null,
    title: "Increase shelf tracking frequency to weekly",
    desc: "Your current 'Shelf Share — MT South' task runs monthly. Analysis of 47 similar tasks across our platform shows weekly tracking improves detection accuracy by 23% and catches stock-outs 4x faster.",
    evidence: [
      { label: "23% accuracy boost",      color: C.success },
      { label: "4x faster OOS detection", color: C.teal   },
      { label: "187 outlets",             color: C.textSecondary },
    ],
    primaryBtn: { label: "Upgrade to weekly →", bg: C.blue, color: "#fff", isCreate: true },
    extraBtns:  [{ label: "Keep monthly", isKeep: true }, { label: "Learn more", isLearn: true }],
  },
  {
    id: 4,
    category: "coverage",
    categoryLabel: "Coverage gap",
    categoryColor: C.teal,
    isNew: false,
    impact: 85,
    timestamp: "Suggested 2 days ago",
    title: "General Trade planogram compliance",
    desc: "890 General Trade outlets have no planogram compliance tracking. GT outlets have 31% lower shelf compliance than Modern Trade — the gap represents potential sales loss.",
    evidence: [
      { label: "890 GT outlets",                 color: C.teal    },
      { label: "31% compliance gap",             color: C.warning },
      { label: "Est. ₹2.4L monthly sales impact", color: C.alert  },
    ],
    primaryBtn: { label: "Create this task →", bg: C.teal, color: "#000", isCreate: true },
    extraBtns:  [{ label: "Dismiss", isDismiss: true }, { label: "Save for later", isSave: true }],
  },
  {
    id: 5,
    category: "seasonal",
    categoryLabel: "Seasonal",
    categoryColor: C.warning,
    isNew: false,
    impact: 82,
    timestamp: "Suggested 1 day ago",
    title: "Summer cooler surge — increase audit frequency",
    desc: "April–June sees 40% higher cooler violations due to retailers adding competitor beverages to meet summer demand. Proactively increase cooler audit frequency for this period across all regions.",
    evidence: [
      { label: "40% more violations in summer", color: C.warning },
      { label: "Historical 3-year trend",        color: C.textSecondary },
      { label: "Apr–Jun window",                 color: C.textSecondary },
    ],
    primaryBtn: { label: "Create seasonal task →", bg: C.warning, color: "#000", isCreate: true },
    extraBtns:  [{ label: "Dismiss", isDismiss: true }, { label: "Remind in April", isRemind: true }],
  },
  {
    id: 6,
    category: "performance",
    categoryLabel: "Performance boost",
    categoryColor: C.blue,
    isNew: false,
    impact: 79,
    timestamp: "Suggested 3 days ago",
    title: "Enable competitor detection on NCR cooler audit",
    desc: "Your running 'Cooler Purity Audit — NCR' currently detects only your products. Enabling competitor detection would reveal which specific brands are infiltrating your coolers — data you can use in trade negotiations.",
    evidence: [
      { label: "23 violations found",         color: C.warning },
      { label: "Unknown competitor products", color: C.textSecondary },
      { label: "Free to enable",              color: C.success },
    ],
    primaryBtn: { label: "Enable on existing task →", bg: C.blue, color: "#fff", isCreate: true },
    extraBtns:  [{ label: "Dismiss", isDismiss: true }, { label: "Learn more", isLearn: true }],
  },
];

// ─── Per-card pre-fill configs ────────────────────────────────────────────────
const CARD_PREFILL = {
  // Card 1 — Cooler audit for South region
  1: {
    toastMsg: "Loading AI configuration: Cooler audit — South region...",
    navState: { selectedIntent: "cooler" },
    prefill: {
      taskName:           "Cooler Purity Audit — South Region",
      priority:           "high",
      photosPerOutlet:    1,
      captureType:        "single",
      detectionMode:      "ours",
      minPurity:          95,
      minFacing:          8,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "640x480",
      selectedCategories: ["beverages"],
      bannerText: "✦ AI pre-filled from Explore suggestion: 127 outlets in South territory (Chennai + Bangalore) have HCCB coolers with zero active audits. All fields editable.",
    },
  },
  // Card 2 — Pepsi new launch — shelf impact tracking
  2: {
    toastMsg: "Loading AI configuration: Competitive tracking — Pepsi NCR...",
    navState: { selectedIntent: "competitive" },
    prefill: {
      taskName:           "Competitive Tracking — Pepsi New SKUs — NCR",
      priority:           "high",
      photosPerOutlet:    2,
      captureType:        "multi",
      detectionMode:      "everything",
      minPurity:          80,
      minFacing:          6,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "1280x720",
      selectedCategories: ["beverages"],
      bannerText: "✦ 2 new Pepsi SKUs (Pepsi Black 330ml, 7Up Revive 500ml) detected in 34 stores. Track shelf impact before they establish presence.",
    },
  },
  // Card 3 — Increase shelf tracking frequency (upgrade action)
  3: {
    toastMsg: "Loading AI configuration: Shelf share — weekly tracking...",
    navState: { selectedIntent: "shelf" },
    prefill: {
      taskName:           "Weekly Shelf Share — MT South",
      priority:           "normal",
      photosPerOutlet:    2,
      captureType:        "multi",
      detectionMode:      "ours-competitors",
      minPurity:          80,
      minFacing:          6,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "1280x720",
      selectedCategories: ["beverages", "snacks"],
      bannerText: "✦ AI recommends upgrading your existing monthly shelf tracking to weekly frequency. This configuration is optimised for 187 Modern Trade outlets.",
    },
  },
  // Card 4 — General Trade planogram compliance
  4: {
    toastMsg: "Loading AI configuration: Planogram compliance — GT...",
    navState: { selectedIntent: "planogram" },
    prefill: {
      taskName:           "Planogram Compliance — General Trade",
      priority:           "normal",
      photosPerOutlet:    2,
      captureType:        "multi",
      detectionMode:      "ours",
      minPurity:          80,
      minFacing:          6,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "1280x720",
      selectedCategories: ["beverages", "snacks"],
      bannerText: "✦ 890 GT outlets have no planogram tracking. 31% compliance gap vs Modern Trade detected. Estimated ₹2.4L monthly sales impact from non-compliance.",
    },
  },
  // Card 5 — Summer cooler surge — seasonal
  5: {
    toastMsg: "Loading AI configuration: Summer cooler surge...",
    navState: { selectedIntent: "cooler" },
    prefill: {
      taskName:           "Summer Cooler Surge — All Regions",
      priority:           "high",
      photosPerOutlet:    1,
      captureType:        "single",
      detectionMode:      "ours-competitors",
      minPurity:          90,
      minFacing:          8,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "640x480",
      selectedCategories: ["beverages"],
      bannerText: "✦ Seasonal task: April–June sees 40% higher cooler violations historically. This task runs across all regions with increased frequency to catch summer infiltration early.",
    },
  },
  // Card 6 — Enable competitor detection on NCR cooler audit
  6: {
    toastMsg: "Loading AI configuration: Competitor detection — NCR cooler...",
    navState: { selectedIntent: "cooler" },
    prefill: {
      taskName:           "Cooler Purity Audit — NCR (with Competitor Detection)",
      priority:           "normal",
      photosPerOutlet:    1,
      captureType:        "single",
      detectionMode:      "ours-competitors",
      minPurity:          95,
      minFacing:          8,
      blurDetection:      true,
      lightingCheck:      true,
      minResolution:      "640x480",
      selectedCategories: ["beverages"],
      bannerText: "✦ Your existing NCR cooler audit upgraded with competitor detection. 23 violations found with unknown competitor products — now you'll know exactly which brands are infiltrating.",
    },
  },
};

// Extra count on top of visible cards per category
const BASE_EXTRA = { all: 8, coverage: 3, performance: 2, competitive: 2, seasonal: 1 };

const TABS = [
  { key: "all",         label: "All suggestions"    },
  { key: "coverage",    label: "Coverage gaps"       },
  { key: "performance", label: "Performance boosts"  },
  { key: "competitive", label: "Competitive threats" },
  { key: "seasonal",    label: "Seasonal / timely"   },
];


// ─── Sub-components ───────────────────────────────────────────────────────────
function ImpactBadge({ score }) {
  const color = score >= 85 ? C.success : score >= 70 ? C.warning : C.textTertiary;
  const bg    = score >= 85 ? "rgba(0,228,160,0.12)" : score >= 70 ? "rgba(255,181,71,0.12)" : C.overlay5;
  return (
    <div style={{ width: 36, height: 36, borderRadius: "50%",
      background: bg, border: `2px solid ${color}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0 }}>
      <span style={{ fontSize: 11, fontWeight: 800, color }}>{score}</span>
    </div>
  );
}

function BookmarkIcon({ filled }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24"
      fill={filled ? C.teal : "none"}
      stroke={filled ? C.teal : C.textTertiary}
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
    </svg>
  );
}

function SuggestionCard({ card, fading, collapsing, onDismiss, onSave, onPrimary, saved }) {
  return (
    <div style={{
      opacity: fading ? 0 : 1,
      maxHeight: collapsing ? 0 : 900,
      overflow: "hidden",
      marginBottom: collapsing ? 0 : 16,
      transition: "opacity 0.3s ease, max-height 0.25s ease 0.3s, margin-bottom 0.25s ease 0.3s",
    }}>
      <div style={{
        background: C.card,
        border: `1px solid ${C.cardBorder}`,
        borderRadius: 16,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}>
        {/* Card header */}
        <div style={{ padding: "16px 18px 12px", display: "flex",
          alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
            {/* Top row: category pill + NEW/timestamp + impact */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: "3px 9px",
                  borderRadius: 20, letterSpacing: "0.04em",
                  background: `${card.categoryColor}18`,
                  color: card.categoryColor,
                  border: `1px solid ${card.categoryColor}33`,
                }}>
                  {card.categoryLabel.toUpperCase()}
                </span>
                {card.isNew ? (
                  <span style={{
                    fontSize: 9, fontWeight: 800, padding: "2px 7px",
                    borderRadius: 20, background: "rgba(0,201,167,0.15)",
                    color: C.teal, border: `1px solid rgba(0,201,167,0.3)`,
                    letterSpacing: "0.08em",
                  }}>NEW</span>
                ) : (
                  <span style={{ fontSize: 11, color: C.textTertiary }}>{card.timestamp}</span>
                )}
              </div>
              <ImpactBadge score={card.impact}/>
            </div>

            {/* Title */}
            <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, lineHeight: 1.35 }}>
              {card.title}
            </div>

            {/* Description */}
            <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6 }}>
              {card.desc}
            </div>
          </div>
        </div>

        {/* Evidence band */}
        <div style={{
          background: "#0D1525",
          borderTop: `1px solid ${C.cardBorder}`,
          borderBottom: `1px solid ${C.cardBorder}`,
          padding: "10px 18px",
          display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap",
        }}>
          {card.evidence.map((ev, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: ev.color, flexShrink: 0 }}/>
              <span style={{ fontSize: 12, fontWeight: 600, color: ev.color }}>{ev.label}</span>
            </div>
          ))}
        </div>

        {/* Action buttons */}
        <div style={{ padding: "12px 18px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {/* Primary button */}
          <button onClick={onPrimary} style={{
            padding: "7px 14px", borderRadius: 8, border: "none",
            background: card.primaryBtn.bg, color: card.primaryBtn.color,
            fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            {card.primaryBtn.label}
          </button>

          {/* Secondary buttons */}
          <div style={{ display: "flex", alignItems: "center", gap: 2, marginLeft: "auto" }}>
            {card.extraBtns.map((btn, i) => {
              if (btn.isSave) {
                return (
                  <button key={i} onClick={() => onSave(card.id)} style={{
                    padding: "7px 10px", borderRadius: 8, border: "none",
                    background: "transparent", cursor: "pointer", fontFamily: "inherit",
                    display: "flex", alignItems: "center", gap: 5,
                    color: saved ? C.teal : C.textTertiary,
                    fontSize: 12, fontWeight: 600,
                  }}>
                    <BookmarkIcon filled={saved}/>
                    {saved ? "Saved ✓" : "Save for later"}
                  </button>
                );
              }
              if (btn.isDismiss) {
                return (
                  <button key={i} onClick={onDismiss} style={{
                    padding: "7px 10px", borderRadius: 8, border: "none",
                    background: "transparent", cursor: "pointer", fontFamily: "inherit",
                    color: C.textTertiary, fontSize: 12, fontWeight: 500,
                  }}>
                    Dismiss
                  </button>
                );
              }
              // other btns (Keep monthly, Learn more, Remind in April)
              return (
                <button key={i} onClick={() => onPrimary(btn.label)} style={{
                  padding: "7px 10px", borderRadius: 8, border: "none",
                  background: "transparent", cursor: "pointer", fontFamily: "inherit",
                  color: C.textTertiary, fontSize: 12, fontWeight: 500,
                }}>
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function AIExplore() {
  const navigate = useNavigate();
  const [activeTab,   setActiveTab]   = useState("all");
  const [fadingIds,   setFadingIds]   = useState(new Set());
  const [collapsedIds,setCollapsedIds]= useState(new Set());
  const [dismissedIds,setDismissedIds]= useState(new Set());
  const [savedIds,    setSavedIds]    = useState(new Set([4, 5]));
  const [toasts,      setToasts]      = useState([]);
  const [showFeedback,setShowFeedback]= useState(false);
  const [feedbackText,setFeedbackText]= useState("");
  const [feedbackSent,setFeedbackSent]= useState(false);

  // toast helper
  const toastIdRef = useRef(0);
  const addToast = useCallback((message, undoId = null) => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { id, message, undoId }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  // dismiss card with animation
  const dismissCard = useCallback((cardId) => {
    setFadingIds(prev => new Set(prev).add(cardId));
    setTimeout(() => {
      setCollapsedIds(prev => new Set(prev).add(cardId));
      setTimeout(() => {
        setDismissedIds(prev => new Set(prev).add(cardId));
        setFadingIds(prev => { const n = new Set(prev); n.delete(cardId); return n; });
        setCollapsedIds(prev => { const n = new Set(prev); n.delete(cardId); return n; });
      }, 280);
    }, 320);
    addToast("Suggestion dismissed.", cardId);
  }, [addToast]);

  // undo dismiss
  const undoCard = useCallback((cardId) => {
    setFadingIds(prev => { const n = new Set(prev); n.delete(cardId); return n; });
    setCollapsedIds(prev => { const n = new Set(prev); n.delete(cardId); return n; });
    setDismissedIds(prev => { const n = new Set(prev); n.delete(cardId); return n; });
    setToasts(prev => prev.filter(t => t.undoId !== cardId));
  }, []);

  // save / unsave
  const toggleSave = useCallback((cardId) => {
    setSavedIds(prev => {
      const n = new Set(prev);
      if (n.has(cardId)) {
        n.delete(cardId);
        addToast("Removed from bookmarks.");
      } else {
        n.add(cardId);
        addToast("Saved to your bookmarks.");
      }
      return n;
    });
  }, [addToast]);

  // primary action
  const handlePrimary = useCallback((card, extraLabel = null) => {
    // ── Extra-button actions ───────────────────────────────────────────────
    if (extraLabel === "Keep monthly") {
      addToast("Keeping monthly frequency for this task.");
      return;
    }
    if (extraLabel === "Remind in April") {
      addToast("We'll remind you when April begins.");
      return;
    }
    if (extraLabel === "Learn more") {
      addToast("Opening detailed analysis...");
      return;
    }

    // ── Primary create / upgrade / enable action ───────────────────────────
    const cfg = CARD_PREFILL[card.id];
    if (cfg) {
      // Show loading toast, then navigate after 1 second
      addToast(cfg.toastMsg);
      setTimeout(() => {
        navigate("/create-task/configure", {
          state: {
            ...cfg.navState,
            aiSuggestionApplied: card.title,
            prefilledConfig: cfg.prefill,
          },
        });
      }, 1000);
    } else {
      // Fallback for any card without an explicit config
      addToast(`Navigating to Configure with pre-filled values for: "${card.title}"`);
      setTimeout(() => {
        comingSoon(card.title);
      }, 400);
    }
  }, [addToast, navigate]);

  // derived: non-dismissed cards
  const visibleCards = useMemo(() =>
    CARDS_DATA.filter(c => !dismissedIds.has(c.id))
  , [dismissedIds]);

  // tab counts
  const tabCounts = useMemo(() => ({
    all:         visibleCards.length + BASE_EXTRA.all,
    coverage:    visibleCards.filter(c => c.category === "coverage").length    + BASE_EXTRA.coverage,
    performance: visibleCards.filter(c => c.category === "performance").length + BASE_EXTRA.performance,
    competitive: visibleCards.filter(c => c.category === "competitive").length + BASE_EXTRA.competitive,
    seasonal:    visibleCards.filter(c => c.category === "seasonal").length    + BASE_EXTRA.seasonal,
  }), [visibleCards]);

  // filtered cards for current tab
  const filteredCards = useMemo(() =>
    activeTab === "all"
      ? visibleCards
      : visibleCards.filter(c => c.category === activeTab)
  , [visibleCards, activeTab]);

  // saved card details for sidebar
  const savedCardDetails = useMemo(() =>
    CARDS_DATA.filter(c => savedIds.has(c.id) && !dismissedIds.has(c.id))
  , [savedIds, dismissedIds]);

  // ─── CSS ────────────────────────────────────────────────────────────────
  const CSS = `
    ${KEYFRAMES}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: ${C.bg}; }

    @keyframes livePulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(0,228,160,0.6); }
      50%       { box-shadow: 0 0 0 5px rgba(0,228,160,0); }
    }
    @keyframes toastSlideUp {
      from { opacity:0; transform: translateY(10px) scale(0.96); }
      to   { opacity:1; transform: translateY(0) scale(1); }
    }
    @keyframes refreshSpin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }

    .live-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: ${C.success};
      animation: livePulse 2s ease-in-out infinite;
      flex-shrink: 0;
    }

    .tab-pill {
      display: flex; align-items: center; gap: 7px;
      padding: 7px 14px; border-radius: 20px;
      font-size: 13px; font-weight: 600;
      cursor: pointer; border: 1.5px solid ${C.subtleBorder};
      background: transparent; color: ${C.textSecondary};
      font-family: inherit; transition: all 0.18s; white-space: nowrap;
    }
    .tab-pill:hover { border-color: rgba(0,201,167,0.4); color: ${C.textPrimary}; }
    .tab-pill.active {
      background: ${C.teal}; border-color: ${C.teal};
      color: #000;
    }

    .count-badge {
      font-size: 10px; font-weight: 800; padding: 1px 6px;
      border-radius: 10px; line-height: 1.5;
    }
    .tab-pill.active .count-badge {
      background: rgba(0,0,0,0.2); color: #000;
    }
    .tab-pill:not(.active) .count-badge {
      background: var(--c-overlay-8); color: ${C.textTertiary};
    }

    .sidebar-item {
      width: 100%; height: 40px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      position: relative; border-radius: 10px; margin: 2px 0;
      transition: background 0.15s;
    }
    .sidebar-item:hover { background: var(--c-overlay-4); }
    .sidebar-item.active {
      background: rgba(0,201,167,0.1);
      box-shadow: inset 3px 0 0 ${C.teal};
      border-radius: 0 10px 10px 0;
    }

    .right-card {
      background: ${C.card};
      border: 1px solid ${C.cardBorder};
      border-radius: 12px;
      padding: 16px 16px;
      margin-bottom: 12px;
    }

    .coverage-bar-track {
      height: 8px; border-radius: 4px; background: ${C.subtleBorder};
      position: relative; overflow: visible;
    }

    .teal-link {
      color: ${C.teal}; font-size: 12px; font-weight: 600;
      cursor: pointer; text-decoration: none;
    }
    .teal-link:hover { text-decoration: underline; }

    .gray-link {
      color: ${C.textTertiary}; font-size: 12px; font-weight: 500;
      cursor: pointer; text-decoration: none;
    }
    .gray-link:hover { color: ${C.textSecondary}; }

    .toast-item {
      background: ${C.card};
      border: 1px solid ${C.subtleBorder};
      border-radius: 10px;
      padding: 11px 16px;
      font-size: 13px;
      color: ${C.textSecondary};
      display: flex; align-items: center; gap: 10;
      animation: toastSlideUp 0.25s cubic-bezier(.22,1,.36,1);
      box-shadow: 0 4px 20px rgba(0,0,0,0.4);
      min-width: 240px;
    }

    .form-input {
      width: 100%;
      background: #0D1626;
      border: 1px solid ${C.subtleBorder};
      border-radius: 8px;
      color: ${C.textPrimary};
      font-size: 13px;
      padding: 9px 12px;
      outline: none;
      transition: border-color 0.2s;
      font-family: inherit;
      resize: vertical;
    }
    .form-input:focus { border-color: ${C.teal}; }

    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.72);
      display: flex; align-items: center; justify-content: center;
      z-index: 1000; animation: fadeIn 0.2s ease;
    }
    .modal-box {
      background: ${C.card}; border: 1px solid ${C.cardBorder};
      border-radius: 16px; padding: 28px; width: 400px;
      animation: scaleIn 0.25s cubic-bezier(.22,1,.36,1);
    }

    .empty-state {
      text-align: center; padding: 48px 24px;
      color: ${C.textTertiary}; font-size: 14px;
    }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${C.subtleBorder}; border-radius: 2px; }
  `;

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.bg,
      fontFamily: "'Inter', sans-serif" }}>
      <style>{CSS}</style>

      <IconSidebar activeLabel="Explore" />

      {/* ── Main ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        {/* Top nav */}
        <div style={{ height: 56, borderBottom: `1px solid ${C.cardBorder}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 28px", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8,
              background: "rgba(0,201,167,0.1)",
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill={C.teal}>
                <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74z"/>
              </svg>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary }}>SCAI Vision</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: C.elevated,
              display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke={C.textSecondary} strokeWidth={2} strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: C.elevated,
              display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke={C.textSecondary} strokeWidth={2} strokeLinecap="round">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
            </div>
            <div style={{ width: 30, height: 30, borderRadius: "50%",
              background: "linear-gradient(135deg,#0A84FF,#00C9A7)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700, color: "#000", cursor: "pointer" }}>S</div>
          </div>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "28px 28px 40px" }}>
          <div style={{ maxWidth: 1200, margin: "0 auto" }}>

            {/* ── Page header ── */}
            <div className="fade-up" style={{ display: "flex", alignItems: "flex-start",
              justifyContent: "space-between", marginBottom: 24 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12,
                    background: "rgba(0,201,167,0.12)",
                    display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill={C.teal}>
                      <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74z"/>
                    </svg>
                  </div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, color: C.textPrimary, letterSpacing: "-0.02em" }}>
                    AI Explore
                  </h1>
                  <div className="live-dot"/>
                </div>
                <p style={{ fontSize: 15, color: C.textSecondary, lineHeight: 1.5 }}>
                  Personalized task suggestions based on your outlet network, product catalog, and performance data.
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12,
                flexShrink: 0, marginTop: 4 }}>
                <span style={{ fontSize: 13, color: C.textTertiary }}>Last refreshed: 2 hours ago</span>
                <span className="teal-link" style={{ display: "flex", alignItems: "center", gap: 5 }}
                  onClick={() => addToast("Refreshing AI suggestions...")}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                    stroke={C.teal} strokeWidth={2.5} strokeLinecap="round">
                    <path d="M23 4v6h-6M1 20v-6h6"/>
                    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
                  </svg>
                  Refresh now
                </span>
              </div>
            </div>

            {/* ── Two-column layout ── */}
            <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>

              {/* ── Left: filter tabs + cards ── */}
              <div style={{ flex: 1, minWidth: 0 }}>

                {/* Filter tabs */}
                <div className="fade-up" style={{ display: "flex", gap: 8,
                  flexWrap: "wrap", marginBottom: 24 }}>
                  {TABS.map(tab => (
                    <button key={tab.key}
                      className={`tab-pill${activeTab === tab.key ? " active" : ""}`}
                      onClick={() => setActiveTab(tab.key)}>
                      {tab.label}
                      <span className="count-badge">{tabCounts[tab.key]}</span>
                    </button>
                  ))}
                </div>

                {/* Cards grid (2 columns) */}
                {filteredCards.length === 0 ? (
                  <div className="empty-state fade-up">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                      stroke={C.textTertiary} strokeWidth={1.5} strokeLinecap="round"
                      style={{ margin: "0 auto 12px", display: "block" }}>
                      <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74z"/>
                    </svg>
                    <div style={{ fontSize: 16, fontWeight: 600, color: C.textSecondary, marginBottom: 8 }}>
                      No suggestions in this category
                    </div>
                    <div>All dismissed or not yet generated for this filter.</div>
                  </div>
                ) : (
                  <div style={{ columns: 2, columnGap: 16 }}>
                    {filteredCards.map(card => (
                      <div key={card.id} style={{ breakInside: "avoid", marginBottom: 0 }}>
                        <SuggestionCard
                          card={card}
                          fading={fadingIds.has(card.id)}
                          collapsing={collapsedIds.has(card.id)}
                          saved={savedIds.has(card.id)}
                          onDismiss={() => dismissCard(card.id)}
                          onSave={() => toggleSave(card.id)}
                          onPrimary={(extraLabel) => handlePrimary(card, extraLabel)}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Bottom of page */}
                {filteredCards.length > 0 && (
                  <div className="fade-up" style={{ textAlign: "center",
                    padding: "32px 0 8px", borderTop: `1px solid ${C.cardBorder}`,
                    marginTop: 8 }}>
                    <div style={{ fontSize: 14, color: C.textTertiary, marginBottom: 6 }}>
                      That's all for now
                    </div>
                    <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 14 }}>
                      AI suggestions refresh every 6 hours based on new data.
                    </div>
                    <span className="teal-link" style={{ fontSize: 13 }}
                      onClick={() => setShowFeedback(true)}>
                      Have a task idea AI should suggest? Tell us →
                    </span>
                  </div>
                )}
              </div>

              {/* ── Right sidebar panel (280px, sticky) ── */}
              <div style={{ width: 280, flexShrink: 0,
                position: "sticky", top: 0, alignSelf: "flex-start" }}>

                {/* Card 1: Your coverage */}
                <div className="right-card fade-right">
                  <div style={{ fontSize: 13, fontWeight: 700,
                    color: C.textPrimary, marginBottom: 14 }}>Your coverage</div>
                  <div style={{ fontSize: 11, color: C.textTertiary,
                    marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Outlets with active Vision tasks
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline",
                    gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 22, fontWeight: 800,
                      color: C.textPrimary, lineHeight: 1 }}>142 / 284</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.teal, marginBottom: 12 }}>
                    50% coverage
                  </div>

                  {/* Progress bar */}
                  <div className="coverage-bar-track" style={{ marginBottom: 6 }}>
                    <div style={{ height: "100%", borderRadius: 4,
                      background: `linear-gradient(90deg, ${C.teal}, ${C.success})`,
                      width: "50%", transition: "width 0.8s ease" }}/>
                    {/* 80% goal marker */}
                    <div style={{ position: "absolute", top: -4, left: "80%",
                      transform: "translateX(-50%)", pointerEvents: "none" }}>
                      <div style={{ width: 2, height: 16, background: C.warning, borderRadius: 1 }}/>
                    </div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontSize: 10, color: C.textTertiary }}>0%</span>
                    <span style={{ fontSize: 10, color: C.warning, fontWeight: 600 }}>Goal: 80%</span>
                    <span style={{ fontSize: 10, color: C.textTertiary }}>100%</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: C.warning }}>
                    142 outlets need Vision tasks
                  </div>
                </div>

                {/* Card 2: Saved suggestions */}
                <div className="right-card fade-right" style={{ animationDelay: "0.08s" }}>
                  <div style={{ display: "flex", alignItems: "center",
                    justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>
                      Saved suggestions
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 600,
                      color: savedCardDetails.length > 0 ? C.textSecondary : C.textTertiary }}>
                      {savedCardDetails.length} saved
                    </span>
                  </div>
                  {savedCardDetails.length === 0 ? (
                    <div style={{ fontSize: 12, color: C.textTertiary, fontStyle: "italic" }}>
                      No saved suggestions
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      {savedCardDetails.map(card => (
                        <div key={card.id} style={{ display: "flex",
                          alignItems: "center", justifyContent: "space-between",
                          padding: "6px 0", borderBottom: `1px solid var(--c-overlay-4)` }}>
                          <span style={{ fontSize: 12, color: C.textSecondary,
                            flex: 1, marginRight: 8,
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {card.title}
                          </span>
                          <span className="gray-link" style={{ flexShrink: 0, fontSize: 11 }}
                            onClick={() => toggleSave(card.id)}>Remove</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div style={{ marginTop: 10 }}>
                    <span className="teal-link">View saved →</span>
                  </div>
                </div>

                {/* Card 3: Dismissed */}
                <div className="right-card fade-right" style={{ animationDelay: "0.14s" }}>
                  <div style={{ fontSize: 13, fontWeight: 700,
                    color: C.textPrimary, marginBottom: 8 }}>Dismissed</div>
                  <div style={{ fontSize: 13, color: C.textSecondary, marginBottom: 4 }}>
                    {5 + dismissedIds.size} dismissed this month
                  </div>
                  <div style={{ fontSize: 12, color: C.textTertiary, lineHeight: 1.5, marginBottom: 10 }}>
                    AI won't suggest similar tasks for 30 days.
                  </div>
                  <span className="gray-link">View dismissed →</span>
                </div>

                {/* Card 4: How AI works */}
                <div className="right-card fade-right" style={{ animationDelay: "0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center",
                    gap: 7, marginBottom: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: C.textPrimary }}>
                      How AI suggestions work
                    </span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={C.textTertiary} strokeWidth={2} strokeLinecap="round">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                  </div>
                  <div style={{ fontSize: 12, color: C.textTertiary, lineHeight: 1.65,
                    marginBottom: 12 }}>
                    Suggestions are generated from: your outlet attributes, product catalog coverage,
                    historical task performance, competitor market signals, and seasonal patterns.
                    Suggestions refresh every 6 hours.
                  </div>
                  <span className="teal-link"
                    onClick={() => addToast("Opening feedback panel...")}>
                    Give feedback on suggestions →
                  </span>
                </div>

              </div>{/* end right sidebar */}
            </div>
          </div>
        </div>
      </div>

      {/* ── Toast stack ── */}
      <div style={{ position: "fixed", bottom: 24, left: "50%",
        transform: "translateX(-50%)",
        display: "flex", flexDirection: "column", gap: 8,
        zIndex: 999, pointerEvents: "none" }}>
        {toasts.map(toast => (
          <div key={toast.id} className="toast-item" style={{ pointerEvents: "all" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke={C.teal} strokeWidth={2.5} strokeLinecap="round">
              {toast.undoId
                ? <><path d="M9 14L4 9l5-5"/><path d="M4 9h11a6 6 0 010 12h-1"/></>
                : <polyline points="20 6 9 17 4 12"/>
              }
            </svg>
            <span style={{ flex: 1 }}>{toast.message}</span>
            {toast.undoId && (
              <span style={{ color: C.teal, fontWeight: 700, cursor: "pointer", fontSize: 13 }}
                onClick={() => undoCard(toast.undoId)}>
                Undo
              </span>
            )}
          </div>
        ))}
      </div>

      {/* ── Feedback modal ── */}
      {showFeedback && (
        <div className="modal-overlay" onClick={() => setShowFeedback(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center",
              justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8,
                  background: "rgba(0,201,167,0.12)",
                  display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill={C.teal}>
                    <path d="M12 2l2.09 6.26L20 10l-5.91 1.74L12 18l-2.09-6.26L4 10l5.91-1.74z"/>
                  </svg>
                </div>
                <span style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary }}>
                  Suggest a task idea
                </span>
              </div>
              <div onClick={() => { setShowFeedback(false); setFeedbackSent(false); }}
                style={{ cursor: "pointer", color: C.textTertiary, padding: 4 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </div>
            </div>

            {feedbackSent ? (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%",
                  background: "rgba(0,228,160,0.12)", border: `2px solid ${C.success}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "0 auto 14px", animation: "checkPop 0.5s cubic-bezier(.22,1,.36,1)" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke={C.success} strokeWidth={2.5} strokeLinecap="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.textPrimary, marginBottom: 8 }}>
                  Thanks for your feedback!
                </div>
                <div style={{ fontSize: 13, color: C.textSecondary }}>
                  AI will evaluate your idea and may surface it as a suggestion.
                </div>
              </div>
            ) : (
              <>
                <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.6, marginBottom: 14 }}>
                  Describe a task idea and AI will evaluate whether it's relevant to your network.
                </div>
                <textarea
                  className="form-input"
                  rows={4}
                  placeholder="e.g. Track how many refrigerators have our branding visible from the entrance..."
                  value={feedbackText}
                  onChange={e => setFeedbackText(e.target.value)}
                  style={{ marginBottom: 14 }}
                />
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setShowFeedback(false)} style={{
                    flex: 1, padding: "9px 0", background: "transparent",
                    border: `1px solid ${C.subtleBorder}`, borderRadius: 8,
                    color: C.textSecondary, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: "inherit",
                  }}>Cancel</button>
                  <button
                    disabled={!feedbackText.trim()}
                    onClick={() => {
                      setFeedbackSent(true);
                      setFeedbackText("");
                    }} style={{
                    flex: 1, padding: "9px 0",
                    background: feedbackText.trim() ? C.teal : C.subtleBorder,
                    border: "none", borderRadius: 8,
                    color: feedbackText.trim() ? "#000" : C.textTertiary,
                    fontSize: 13, fontWeight: 700,
                    cursor: feedbackText.trim() ? "pointer" : "not-allowed",
                    fontFamily: "inherit", transition: "all 0.15s",
                  }}>Submit idea</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
