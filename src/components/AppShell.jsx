import { useState } from "react";
import Sidebar from "./Sidebar";
import TopBar  from "./TopBar";
import OnboardingStepper from "./OnboardingStepper";
import HintsWalkthrough from "./HintsWalkthrough";
import { C, KEYFRAMES } from "../tokens";
import { usePluginMode } from "../plugin/PluginModeContext";

// Single wrapper used by every portal screen. Keeps nav consistent.
// Children render inside <main>; AppShell handles sidebar + topbar + padding.
export default function AppShell({ activeItem, title, subtitle, right, children }) {
  const [hintsActive, setHintsActive] = useState(false);
  const isPlugin = usePluginMode();

  // In plugin mode the shell (salescode-self-serve) provides the sidebar;
  // we still render our own TopBar + OnboardingStepper so the page header
  // (title, Quick Start, credits, notifications) matches the standalone app.
  if (isPlugin) {
    return (
      <>
        <style>{KEYFRAMES}</style>
        <div
          style={{
            display:       "flex",
            flexDirection: "column",
            height:        "100%",
            overflow:      "hidden",
            background:    C.bg,
            color:         C.textPrimary,
            fontFamily:    "-apple-system, BlinkMacSystemFont, 'SF Pro Display', system-ui, sans-serif",
          }}
        >
          <TopBar
            title={title}
            subtitle={subtitle}
            right={right}
            onHintsClick={() => setHintsActive(true)}
          />
          <OnboardingStepper />
          <main
            style={{
              flex:      1,
              padding:   "28px 36px 48px",
              overflowY: "auto",
              minWidth:  0,
            }}
          >
            {children}
          </main>
        </div>

        <HintsWalkthrough
          active={hintsActive}
          onClose={() => setHintsActive(false)}
        />
      </>
    );
  }

  return (
    <>
      <style>{KEYFRAMES}</style>
      <div
        style={{
          display:        "flex",
          height:         "100vh",
          overflow:       "hidden",
          background:     C.bg,
          color:          C.textPrimary,
          fontFamily:     "-apple-system, BlinkMacSystemFont, 'SF Pro Display', system-ui, sans-serif",
        }}
      >
        <Sidebar activeItem={activeItem} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <TopBar
            title={title}
            subtitle={subtitle}
            right={right}
            onHintsClick={() => setHintsActive(true)}
          />
          <OnboardingStepper />
          <main
            style={{
              flex:       1,
              padding:    "28px 36px 48px",
              overflowY:  "auto",
              minWidth:   0,
            }}
          >
            {children}
          </main>
        </div>
      </div>

      {/* Hints walkthrough overlay */}
      <HintsWalkthrough
        active={hintsActive}
        onClose={() => setHintsActive(false)}
      />
    </>
  );
}
