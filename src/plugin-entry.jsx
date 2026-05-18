// ============================================
// SCAI Vision Plugin Entry — Shell Bundle Contract
// ============================================
// This file is the ONLY entry point for the plugin build.
// Built via: npm run build:plugin → dist-plugin/scai-vision-plugin.js
//
// Shell expects exactly three named exports:
//   manifest  — sidebar structure consumed by the shell
//   mount()   — called when user navigates to this product
//   unmount() — called when user leaves this product

import ReactDOM from "react-dom/client";
import PluginApp from "./plugin/PluginApp";
import "./plugin-styles.css";

// ── Sidebar Definition ────────────────────────────────────────────────────────
// Keep in sync with: Salescode-self-serve/src/lib/registry/catalog.ts (id: "agent-vision")

const SIDEBAR_GROUPS = [
  {
    group: "VISION",
    groupLabel: "Vision",
    items: [
      { slug: "home",     name: "Home",            icon: "home"         },
      { slug: "tasks",    name: "Tasks",            icon: "check-square" },
      { slug: "displays", name: "Display Programs", icon: "monitor"      },
    ],
  },
  {
    group: "MANAGE",
    groupLabel: "Manage",
    items: [
      { slug: "insights", name: "Insights",         icon: "bar-chart-3" },
      { slug: "data",     name: "Data Management",  icon: "database"    },
      { slug: "settings", name: "Settings",         icon: "settings"    },
    ],
  },
];

// ── Manifest ──────────────────────────────────────────────────────────────────

export const manifest = {
  id: "agent-vision",
  name: "SCAI - AI Vision",
  version: "1.0.0",
  defaultSidebarSlug: "home",
  sidebar: SIDEBAR_GROUPS,
};

// ── Mount / Unmount ───────────────────────────────────────────────────────────

export async function mount(container, ctx) {
  // Wrapper div: CSS scope root + theme target
  const wrapper = document.createElement("div");

  const applyTheme = (t) => {
    wrapper.className = "scai-vision-scope";
    wrapper.setAttribute("data-theme", t);
  };
  applyTheme(ctx.theme);
  wrapper.style.height = "100%";
  container.appendChild(wrapper);

  // Auto-scope portals (modals, popovers, toasts) that render into document.body
  const portalObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      m.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node === wrapper) return;
        if (node.parentElement !== document.body) return;
        if (node.classList.contains("scai-vision-scope")) return;
        node.classList.add("scai-vision-scope");
        node.setAttribute("data-theme", wrapper.getAttribute("data-theme") || "dark");
      });
    }
  });
  portalObserver.observe(document.body, { childList: true });

  // Keep theme in sync when shell toggles dark/light
  const themeHandler = (e) => {
    const detail = e.detail;
    if (detail?.theme) applyTheme(detail.theme);
  };
  window.addEventListener("shell:theme-changed", themeHandler);

  const root = ReactDOM.createRoot(wrapper);
  root.render(<PluginApp ctx={ctx} />);

  return { root, wrapper, themeHandler, portalObserver };
}

export async function unmount(state) {
  const { root, wrapper, themeHandler, portalObserver } = await state;
  window.removeEventListener("shell:theme-changed", themeHandler);
  portalObserver.disconnect();
  root.unmount();
  wrapper.remove();
}
