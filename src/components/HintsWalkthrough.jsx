import { useState, useEffect, useCallback, useRef } from "react";
import { C } from "../tokens";

// ─── Walkthrough steps for SCAI Vision portal ──────────────────────────────
// Each step targets a DOM element via data-hint-id attribute.
// position: where the tooltip appears relative to the target element.
const STEPS = [
  {
    id: "home",
    targetId: "hint-home-title",
    title: "Your Vision Home",
    description:
      "This is your command center. See live tasks, compliance scores, and outlet coverage at a glance.",
    position: "bottom",
  },
  {
    id: "create-task",
    targetId: "hint-create-task",
    title: "Create Tasks",
    description:
      "Launch shelf checks, share-of-shelf audits, cooler inspections, and display programs from here.",
    position: "bottom",
  },
  {
    id: "quick-start",
    targetId: "hint-quick-start",
    title: "Quick Start Templates",
    description:
      "One-click templates to spin up common tasks instantly. Pick a template and you're live in seconds.",
    position: "top",
  },
  {
    id: "tasks-nav",
    targetId: "hint-nav-tasks",
    title: "Your Tasks",
    description:
      "View, filter, and manage all your active tasks. Track progress and compliance across outlets.",
    position: "right",
  },
  {
    id: "credits",
    targetId: "hint-credits",
    title: "Credits & Usage",
    description:
      "Monitor your remaining credits and expiry date. Each photo scan uses one credit.",
    position: "bottom",
  },
];

// ─── Connector line (dashed) from tooltip to target ─────────────────────────
function ConnectorLine({ from, to }) {
  if (!from || !to) return null;

  const fromX = from.x;
  const fromY = from.y;
  const toX = to.x;
  const toY = to.y;

  return (
    <svg
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 10001,
      }}
    >
      <line
        x1={fromX}
        y1={fromY}
        x2={toX}
        y2={toY}
        stroke={C.teal}
        strokeWidth="1.5"
        strokeDasharray="6 4"
        opacity="0.6"
      />
    </svg>
  );
}

// ─── Main walkthrough component ─────────────────────────────────────────────
export default function HintsWalkthrough({ active, onClose }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const [connectorPoints, setConnectorPoints] = useState({ from: null, to: null });
  const tooltipRef = useRef(null);

  const step = STEPS[currentStep];

  // Find and measure the target element
  const measureTarget = useCallback(() => {
    if (!step || !active) return;
    const el = document.querySelector(`[data-hint-id="${step.targetId}"]`);
    if (!el) return;

    const rect = el.getBoundingClientRect();
    setTargetRect(rect);

    // Calculate tooltip position
    const tooltipW = 320;
    const tooltipH = 180;
    const gap = 16;
    let top, left;

    switch (step.position) {
      case "bottom":
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2 - tooltipW / 2;
        break;
      case "top":
        top = rect.top - tooltipH - gap;
        left = rect.left + rect.width / 2 - tooltipW / 2;
        break;
      case "right":
        top = rect.top + rect.height / 2 - tooltipH / 2;
        left = rect.right + gap;
        break;
      case "left":
        top = rect.top + rect.height / 2 - tooltipH / 2;
        left = rect.left - tooltipW - gap;
        break;
      default:
        top = rect.bottom + gap;
        left = rect.left;
    }

    // Clamp to viewport
    left = Math.max(12, Math.min(left, window.innerWidth - tooltipW - 12));
    top = Math.max(12, Math.min(top, window.innerHeight - tooltipH - 12));

    setTooltipPos({ top, left });

    // Connector points: from tooltip edge to target center
    const targetCenterX = rect.left + rect.width / 2;
    const targetCenterY = rect.top + rect.height / 2;
    let fromX, fromY;

    switch (step.position) {
      case "bottom":
        fromX = left + tooltipW / 2;
        fromY = top;
        break;
      case "top":
        fromX = left + tooltipW / 2;
        fromY = top + tooltipH;
        break;
      case "right":
        fromX = left;
        fromY = top + tooltipH / 2;
        break;
      case "left":
        fromX = left + tooltipW;
        fromY = top + tooltipH / 2;
        break;
      default:
        fromX = left + tooltipW / 2;
        fromY = top;
    }

    setConnectorPoints({
      from: { x: fromX, y: fromY },
      to: { x: targetCenterX, y: targetCenterY },
    });
  }, [step, active]);

  useEffect(() => {
    if (active) {
      setCurrentStep(0);
    }
  }, [active]);

  useEffect(() => {
    measureTarget();
    window.addEventListener("resize", measureTarget);
    return () => window.removeEventListener("resize", measureTarget);
  }, [measureTarget, currentStep]);

  if (!active || !step) return null;

  const isLast = currentStep === STEPS.length - 1;

  function handleNext() {
    if (isLast) {
      onClose();
    } else {
      setCurrentStep((s) => s + 1);
    }
  }

  function handleSkip() {
    onClose();
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={handleSkip}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.55)",
          zIndex: 10000,
        }}
      />

      {/* Target highlight cutout */}
      {targetRect && (
        <div
          style={{
            position: "fixed",
            top: targetRect.top - 6,
            left: targetRect.left - 6,
            width: targetRect.width + 12,
            height: targetRect.height + 12,
            borderRadius: 10,
            border: `1.5px dashed rgba(0,201,167,0.5)`,
            background: "rgba(0,201,167,0.04)",
            zIndex: 10002,
            pointerEvents: "none",
            transition: "all 0.35s cubic-bezier(.22,1,.36,1)",
          }}
        />
      )}

      {/* Connector line */}
      <ConnectorLine from={connectorPoints.from} to={connectorPoints.to} />

      {/* Tooltip card */}
      <div
        ref={tooltipRef}
        style={{
          position: "fixed",
          top: tooltipPos.top,
          left: tooltipPos.left,
          width: 320,
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 14,
          padding: "20px 22px 18px",
          zIndex: 10003,
          boxShadow: "0 16px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,201,167,0.1)",
          transition: "top 0.35s cubic-bezier(.22,1,.36,1), left 0.35s cubic-bezier(.22,1,.36,1)",
        }}
      >
        {/* HINTS badge */}
        <div
          style={{
            display: "inline-block",
            padding: "4px 10px",
            borderRadius: 6,
            background: C.overlay8,
            border: `1px solid ${C.cardBorder}`,
            fontSize: 10.5,
            fontWeight: 800,
            letterSpacing: "0.08em",
            color: C.textPrimary,
            marginBottom: 14,
          }}
        >
          HINTS
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: C.textPrimary,
            marginBottom: 8,
            lineHeight: 1.3,
          }}
        >
          {step.title}
        </div>

        {/* Description */}
        <div
          style={{
            fontSize: 13,
            color: C.textSecondary,
            lineHeight: 1.55,
            marginBottom: 20,
          }}
        >
          {step.description}
        </div>

        {/* Footer: Skip + Next / step counter */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button
            onClick={handleSkip}
            style={{
              padding: "7px 16px",
              borderRadius: 8,
              background: "transparent",
              border: `1px solid ${C.cardBorder}`,
              color: C.textSecondary,
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = C.textSecondary;
              e.currentTarget.style.color = C.textPrimary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = C.cardBorder;
              e.currentTarget.style.color = C.textSecondary;
            }}
          >
            Skip
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* Step dots */}
            <div style={{ display: "flex", gap: 5 }}>
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === currentStep ? 16 : 6,
                    height: 6,
                    borderRadius: 3,
                    background: i === currentStep ? C.teal : C.overlay12,
                    transition: "all 0.25s",
                  }}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "7px 16px",
                borderRadius: 8,
                background: C.teal,
                border: "none",
                color: "#001A14",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
                transition: "transform 0.15s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {isLast ? "Done" : "Next"}
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <path
                  d="M6 3l5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
