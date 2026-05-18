// ============================================
// PluginApp — Shell-embedded SCAI Vision App
// ============================================
// Receives ShellContext from mount(), renders the matching screen via
// MemoryRouter. Shell renders the sidebar from the manifest; plugin
// listens to shell:navigate to switch routes.

import { useState, useEffect, useRef } from "react";
import { MemoryRouter, Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { ThemeContext } from "../ThemeContext";
import { PluginModeContext } from "./PluginModeContext";

// Static screen imports — no lazy splitting so bundle stays self-contained
import Home                   from "../screens/Home";
import TaskDetail             from "../screens/TaskDetail";
import Insights               from "../screens/Insights";
import DataManagerScreen      from "../screens/DataManagerScreen";
import Settings               from "../screens/Settings";
import CreateVisionTask       from "../screens/CreateVisionTask";
import ConfigureVisionTask    from "../screens/ConfigureVisionTask";
import TargetOutlets          from "../screens/TargetOutlets";
import ScheduleAssign         from "../screens/ScheduleAssign";
import ReviewPublish          from "../screens/ReviewPublish";
import DisplayPrograms        from "../screens/DisplayPrograms";
import CreateDisplayProgram   from "../screens/CreateDisplayProgram";
import DisplayProgramDetail   from "../screens/DisplayProgramDetail";
import ComingSoon             from "../screens/ComingSoon";

// Sidebar slug → MemoryRouter path (default landing path for that section)
const SLUG_TO_PATH = {
  "home":     "/home",
  "tasks":    "/tasks",
  "displays": "/displays",
  "insights": "/insights",
  "data":     "/data",
  "settings": "/settings",
};

// MemoryRouter path → owning shell slug. Sub-routes (e.g. the create-task
// wizard, task detail, display program detail) belong to a parent section
// so the shell sidebar can highlight the right item.
function pathToSlug(pathname) {
  if (pathname.startsWith("/home"))     return "home";
  if (pathname.startsWith("/tasks"))    return "tasks";
  if (pathname.startsWith("/task/"))    return "tasks";
  if (pathname.startsWith("/create"))   return "tasks";
  if (pathname.startsWith("/displays")) return "displays";
  if (pathname.startsWith("/insights")) return "insights";
  if (pathname.startsWith("/data"))     return "data";
  if (pathname.startsWith("/settings")) return "settings";
  return null;
}

// When the shell tells us to switch slugs, jump to that section's landing
// path — but only if the current path doesn't already belong to that slug
// (otherwise an internal nav to /create would get bounced back to /tasks).
//
// navigate is stored in a ref so a new function identity from react-router
// (which changes on every location update in v7) doesn't re-fire the effect
// and accidentally override a valid internal navigation.
function SlugNavigator({ slug }) {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  useEffect(() => { navigateRef.current = navigate; });

  const location = useLocation();
  const locationRef = useRef(location);
  useEffect(() => { locationRef.current = location; });

  useEffect(() => {
    const target = SLUG_TO_PATH[slug];
    if (!target) return;
    const pathname = locationRef.current.pathname;
    if (pathToSlug(pathname) === slug) return;
    navigateRef.current(target, { replace: true });
  }, [slug]); // only re-run when the shell pushes a new slug
  return null;
}

// Mirrors the plugin's internal MemoryRouter path back to the shell URL so
// the shell sidebar highlights the correct item (e.g. "Tasks" while in the
// create-task wizard). Only reacts to pathname changes — not slug changes —
// to avoid racing the SlugNavigator and triggering a loop.
function ShellSync({ ctx, slugRef }) {
  const location = useLocation();
  useEffect(() => {
    const derived = pathToSlug(location.pathname);
    if (!derived) return;
    if (derived === slugRef.current) return;
    try { ctx.navigate?.(derived); } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);
  return null;
}

export default function PluginApp({ ctx }) {
  const initialPath = SLUG_TO_PATH[ctx.sidebar.slug] ?? "/home";
  const [slug, setSlug] = useState(ctx.sidebar.slug);
  const slugRef = useRef(slug);

  // Keep slugRef current so ShellSync can read the latest shell slug without
  // it being a reactive dep (which would cause the ShellSync effect to loop).
  useEffect(() => { slugRef.current = slug; }, [slug]);

  // Shell dispatches shell:navigate instead of remounting — keeps React/state alive
  useEffect(() => {
    const onNavigate = (e) => {
      const detail = e.detail;
      if (!detail?.slug) return;
      if (detail.productSlug && detail.productSlug !== ctx.product.slug) return;
      setSlug(detail.slug);
    };
    window.addEventListener("shell:navigate", onNavigate);
    return () => window.removeEventListener("shell:navigate", onNavigate);
  }, [ctx.product.slug]);

  // Provide shell theme to any component calling useTheme(); setTheme is a no-op
  const themeValue = {
    theme:         ctx.theme,
    setTheme:      () => {},
    resolvedTheme: ctx.theme,
  };

  return (
    <PluginModeContext.Provider value={true}>
      <ThemeContext.Provider value={themeValue}>
        <MemoryRouter initialEntries={[initialPath]}>
          <SlugNavigator slug={slug} />
          <ShellSync ctx={ctx} slugRef={slugRef} />
          <Routes>
            <Route path="/home"                   element={<Home />} />
            <Route path="/tasks"                  element={<Home />} />
            <Route path="/task/:id"               element={<TaskDetail />} />
            <Route path="/data"                   element={<DataManagerScreen />} />
            <Route path="/settings"               element={<Settings />} />
            <Route path="/create"                 element={<CreateVisionTask />} />
            <Route path="/create-task/configure"  element={<ConfigureVisionTask />} />
            <Route path="/create-task/outlets"    element={<TargetOutlets />} />
            <Route path="/create-task/schedule"   element={<ScheduleAssign />} />
            <Route path="/create-task/review"     element={<ReviewPublish />} />
            <Route path="/displays"               element={<DisplayPrograms />} />
            <Route path="/displays/create"        element={<CreateDisplayProgram />} />
            <Route path="/displays/:id"           element={<DisplayProgramDetail />} />
            <Route path="/insights"               element={<Insights />} />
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
            <Route path="/explore" element={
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
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </MemoryRouter>
      </ThemeContext.Provider>
    </PluginModeContext.Provider>
  );
}
