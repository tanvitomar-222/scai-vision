import { useLocation } from "react-router-dom";

// Injects the keyframe once per session
let injected = false;
function injectStyle() {
  if (injected) return;
  injected = true;
  const s = document.createElement("style");
  s.textContent = `
    @keyframes pageEnter {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .page-enter {
      animation: pageEnter 0.28s cubic-bezier(.22,1,.36,1) both;
    }
  `;
  document.head.appendChild(s);
}

export default function PageTransition({ children }) {
  const { pathname } = useLocation();
  injectStyle();

  return (
    <div key={pathname} className="page-enter" style={{ minHeight: "100vh" }}>
      {children}
    </div>
  );
}
