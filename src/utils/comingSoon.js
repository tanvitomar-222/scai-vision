/**
 * comingSoon(label?)
 * Injects a "Coming soon" toast into the DOM — no React state needed.
 * Replaces browser alert() calls for unimplemented buttons.
 */

const TOAST_STYLE = `
  position: fixed;
  bottom: 32px;
  right: 32px;
  z-index: 9999;
  display: flex;
  align-items: center;
  gap: 14px;
  background: #0D1525;
  border: 1px solid rgba(0,201,167,0.25);
  border-left: 3px solid #00C9A7;
  border-radius: 12px;
  padding: 14px 18px;
  min-width: 280px;
  max-width: 380px;
  box-shadow: 0 16px 48px rgba(0,0,0,0.55);
  font-family: 'Inter', system-ui, sans-serif;
  animation: csToastIn 0.3s cubic-bezier(.22,1,.36,1) both;
`;

const ICON_STYLE = `
  width: 34px; height: 34px;
  border-radius: 8px;
  background: rgba(0,201,167,0.12);
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  font-size: 16px;
`;

const KEYFRAMES = `
@keyframes csToastIn  { from { opacity:0; transform:translateY(14px) scale(0.97); } to { opacity:1; transform:translateY(0) scale(1); } }
@keyframes csToastOut { from { opacity:1; transform:translateY(0); } to { opacity:0; transform:translateY(8px); } }
`;

let styleInjected = false;
function injectStyle() {
  if (styleInjected) return;
  const s = document.createElement("style");
  s.textContent = KEYFRAMES;
  document.head.appendChild(s);
  styleInjected = true;
}

export function comingSoon(label) {
  injectStyle();

  const wrap = document.createElement("div");
  wrap.style.cssText = TOAST_STYLE;

  const icon = document.createElement("div");
  icon.style.cssText = ICON_STYLE;
  icon.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 1l1.2 3.6L13 6l-3.8 1.4L8 11l-1.2-3.6L3 6l3.8-1.4L8 1z"
      fill="#00C9A7" fill-opacity="0.8" stroke="#00C9A7" stroke-width="0.8" stroke-linejoin="round"/>
  </svg>`;

  const body = document.createElement("div");

  const title = document.createElement("div");
  title.style.cssText = "color:#fff; font-size:13px; font-weight:700; margin-bottom:3px;";
  title.textContent = "Coming soon";

  const sub = document.createElement("div");
  sub.style.cssText = "color:var(--c-overlay-45); font-size:12px; line-height:1.4;";
  sub.textContent = label
    ? `${label} is being built and will be available shortly.`
    : "This feature is being built and will be available shortly.";

  body.appendChild(title);
  body.appendChild(sub);
  wrap.appendChild(icon);
  wrap.appendChild(body);
  document.body.appendChild(wrap);

  // Auto-dismiss
  setTimeout(() => {
    wrap.style.animation = "csToastOut 0.35s ease forwards";
    setTimeout(() => wrap.remove(), 380);
  }, 3000);
}
