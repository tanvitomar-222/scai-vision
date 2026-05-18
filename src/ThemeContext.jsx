import { createContext, useContext, useState, useEffect } from "react";

// ─── Theme Context ─────────────────────────────────────────────────────────────
export const ThemeContext = createContext({
  theme:         "dark",
  setTheme:      () => {},
  resolvedTheme: "dark",
});

function resolve(t) {
  if (t !== "system") return t;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "dark";
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Read saved preference; also apply data-theme immediately to avoid FOUC
    try {
      const saved = localStorage.getItem("scai-theme") || "dark";
      const r = resolve(saved);
      document.documentElement.setAttribute("data-theme", r);
      return saved;
    } catch {
      return "dark";
    }
  });

  const [resolvedTheme, setResolvedTheme] = useState(() => resolve(theme));

  // Persist + apply whenever theme changes
  useEffect(() => {
    try { localStorage.setItem("scai-theme", theme); } catch {}
    const r = resolve(theme);
    setResolvedTheme(r);
    document.documentElement.setAttribute("data-theme", r);
  }, [theme]);

  // Listen for OS-level dark/light changes when on "system" mode
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const r = resolve("system");
      setResolvedTheme(r);
      document.documentElement.setAttribute("data-theme", r);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
