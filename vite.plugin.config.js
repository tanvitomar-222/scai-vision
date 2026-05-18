// ============================================
// SCAI Vision Plugin Build Config
// ============================================
// Produces an ESM bundle for embedding in the Salescode shell.
// Output: dist-plugin/scai-vision-plugin.[hash].js
//
// Two-build strategy:
//   vite.config.js         → standalone SPA (hosted independently)
//   vite.plugin.config.js  → ESM library (embedded in salescode-self-serve shell)
//
// Shell contract: bundle must export { manifest, mount, unmount }

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";
import cssInjectedByJsPlugin from "vite-plugin-css-injected-by-js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig({
  plugins: [
    react(),
    // Inline all CSS into the JS bundle — no separate .css file needed.
    cssInjectedByJsPlugin(),
  ],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  // Replace process.env — React and many deps reference it at build time.
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    "process.env": JSON.stringify({}),
  },

  build: {
    lib: {
      entry: path.resolve(__dirname, "src/plugin-entry.jsx"),
      formats: ["es"],
    },
    outDir: "dist-plugin",
    rollupOptions: {
      // Self-contained single-file bundle — all dynamic imports inlined so
      // chunks don't resolve relative to the shell's origin at runtime.
      output: {
        entryFileNames: "scai-vision-plugin.[hash].js",
        inlineDynamicImports: true,
      },
    },
    sourcemap: true,
  },
});
