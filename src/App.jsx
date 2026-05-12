import { Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider }        from "./ThemeContext";
import PageTransition           from "./components/PageTransition";

// Public / onboarding
import LandingPage              from "./screens/LandingPage";
import VisionIntro              from "./screens/VisionIntro";
import ProductSelection         from "./screens/ProductSelection";
import ProductOnboarding        from "./screens/ProductOnboarding";
import ProductImageOnboarding   from "./screens/ProductImageOnboarding";
import OutletOnboarding         from "./screens/OutletOnboarding";

// Day-0 portal
import Home                     from "./screens/Home";
import TaskDetail               from "./screens/TaskDetail";
// OutletsList removed — outlet data now managed via Data Management screen
import Insights                 from "./screens/Insights";
import DataManagerScreen        from "./screens/DataManagerScreen";
import Settings                 from "./screens/Settings";

// 5-step create-task wizard
import CreateVisionTask         from "./screens/CreateVisionTask";
import ConfigureVisionTask      from "./screens/ConfigureVisionTask";
import TargetOutlets            from "./screens/TargetOutlets";
import ScheduleAssign           from "./screens/ScheduleAssign";
import ReviewPublish            from "./screens/ReviewPublish";

// Display programs
import DisplayPrograms          from "./screens/DisplayPrograms";
import CreateDisplayProgram     from "./screens/CreateDisplayProgram";
import DisplayProgramDetail     from "./screens/DisplayProgramDetail";

// Deferred "Coming in Day 15" stubs
import ComingSoon               from "./screens/ComingSoon";

export default function App() {
  return (
    <ThemeProvider>
      <PageTransition>
        <Routes>
          {/* ── Public / onboarding ────────────────────────────────────── */}
          <Route path="/"                       element={<LandingPage />} />
          <Route path="/intro"                  element={<VisionIntro />} />

          {/* ── Day-0 portal ───────────────────────────────────────────── */}
          <Route path="/home"                   element={<Home />} />
          <Route path="/tasks"                  element={<Home />} />
          <Route path="/task/:id"               element={<TaskDetail />} />
          {/* Outlet routes removed — outlet data now lives under /data (Data Management) */}
          <Route path="/data"                   element={<DataManagerScreen />} />
          <Route path="/settings"               element={<Settings />} />

          {/* ── Create-task wizard ─────────────────────────────────────── */}
          <Route path="/create"                 element={<CreateVisionTask />} />
          <Route path="/create-task/configure"  element={<ConfigureVisionTask />} />
          <Route path="/create-task/outlets"    element={<TargetOutlets />} />
          <Route path="/create-task/schedule"   element={<ScheduleAssign />} />
          <Route path="/create-task/review"     element={<ReviewPublish />} />

          {/* ── Display programs ──────────────────────────────────────────── */}
          <Route path="/displays"               element={<DisplayPrograms />} />
          <Route path="/displays/create"        element={<CreateDisplayProgram />} />
          <Route path="/displays/:id"           element={<DisplayProgramDetail />} />

          {/* ── Insights (Day 0) ─────────────────────────────────────────── */}
          <Route path="/insights"               element={<Insights />} />

          {/* ── Coming-soon stubs (Day 15) ─────────────────────────────── */}
          <Route path="/templates" element={
            <ComingSoon
              activeItem="templates"
              title="Template library"
              tagline="Save reusable task recipes so your next audit is one click, not fifteen."
              bullets={[
                "Save any published task as a template",
                "Share templates across teammates",
                "Pre-built industry starter packs",
              ]}
            />
          } />
          <Route path="/explore"   element={
            <ComingSoon
              activeItem="explore"
              title="AI Explore"
              tagline="Ask plain-English questions of your field imagery and get instant answers, powered by DINOv2."
              bullets={[
                "Natural-language queries across all photos",
                "Auto-clustered anomalies",
                "Vector-similarity search",
              ]}
            />
          } />

          {/* ── Legacy paths → redirects into the new IA ───────────────── */}
          <Route path="/dashboard"                   element={<Navigate to="/home" replace />} />
          <Route path="/my-tasks"                    element={<Navigate to="/home" replace />} />
          <Route path="/select-product"              element={<ProductSelection />} />
          <Route path="/onboarding/products"         element={<ProductOnboarding />} />
          <Route path="/onboarding/product-images"   element={<ProductImageOnboarding />} />
          <Route path="/onboarding/outlets"          element={<OutletOnboarding />} />
          <Route path="/data-manager"                element={<Navigate to="/data" replace />} />

          {/* ── Catch-all ──────────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageTransition>
    </ThemeProvider>
  );
}
