import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Shared onboarding step definitions ──────────────────────────────────────
const OB_STEPS = [
  { num: 1, label: "Products"       },
  { num: 2, label: "Product images" },
  { num: 3, label: "Outlets"        },
];

// ─── Progress Stepper ────────────────────────────────────────────────────────
function ProgressStepper({ currentStep, onSkip }) {
  return (
    <div style={{
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      padding:        "24px 40px",
      borderBottom:   `1px solid ${C.cardBorder}`,
      background:     C.card,
      flexShrink:     0,
      position:       "relative",
    }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        {OB_STEPS.map((step, i) => {
          const done   = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div key={step.num} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{
                  width:          32, height: 32, borderRadius: "50%",
                  background:     done ? C.teal : active ? "rgba(0,201,167,0.15)" : C.overlay5,
                  border:         done ? "none" : active ? `2px solid ${C.teal}` : `2px solid ${C.cardBorder}`,
                  display:        "flex", alignItems: "center", justifyContent: "center",
                  transition:     "all 0.25s ease",
                  boxShadow:      active ? `0 0 16px rgba(0,201,167,0.4)` : "none",
                }}>
                  {done ? (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2.5 6.5l3 3L10.5 3.5" stroke="#001A14" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, color: active ? C.teal : C.textTertiary }}>
                      {step.num}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: 11, fontWeight: active ? 700 : 500,
                  color:    done ? C.textSecondary : active ? C.teal : C.textTertiary,
                  letterSpacing: "-0.01em", whiteSpace: "nowrap",
                }}>{step.label}</span>
              </div>
              {i < OB_STEPS.length - 1 && (
                <div style={{
                  width:        60,
                  height:       2,
                  margin:       "0 8px",
                  marginBottom: 20,
                  background:   done
                    ? `linear-gradient(90deg, ${C.teal}, ${C.teal})`
                    : `var(--c-overlay-7)`,
                  borderRadius: 1,
                  transition:   "background 0.3s",
                }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Skip onboarding link */}
      <button
        onClick={onSkip}
        style={{
          position:     "absolute",
          right:        40,
          top:          "50%",
          transform:    "translateY(-50%)",
          background:   "none",
          border:       "none",
          color:        C.textTertiary,
          fontSize:     13,
          fontWeight:   500,
          cursor:       "pointer",
          fontFamily:   "inherit",
          letterSpacing:"-0.01em",
          transition:   "color 0.18s",
          padding:      0,
          paddingBottom:20,
        }}
        onMouseEnter={e => e.currentTarget.style.color = C.textSecondary}
        onMouseLeave={e => e.currentTarget.style.color = C.textTertiary}
      >
        Skip onboarding →
      </button>
    </div>
  );
}

// ─── Green check icon ─────────────────────────────────────────────────────────
function GreenCheckIcon() {
  return (
    <div style={{
      width:          64,
      height:         64,
      borderRadius:   "50%",
      background:     "rgba(0,228,160,0.12)",
      border:         `2px solid ${C.success}`,
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      animation:      "checkPop 0.4s cubic-bezier(.34,1.56,.64,1) both",
    }}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M5 14l7 7L23 7" stroke={C.success} strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ─── Template field definitions ───────────────────────────────────────────────
const REQUIRED_FIELDS = [
  "Outlet name *", "Outlet code *", "Address *",
  "City *", "State *", "Channel *",
];
const OPTIONAL_FIELDS = [
  "Route / Beat", "Territory", "Tier (Gold/Silver/Bronze)",
  "Has cooler (Y/N)", "Contact person", "Phone",
];

// ─── Preview rows after simulated upload ─────────────────────────────────────
const PREVIEW_ROWS = [
  { name: "MegaMart Central",      code: "OUT-001", city: "Mumbai",    channel: "Modern Trade" },
  { name: "Raj Kirana Store",      code: "OUT-002", city: "Delhi",     channel: "General Trade" },
  { name: "QuickStop Convenience", code: "OUT-003", city: "Bangalore", channel: "Convenience" },
];

// ─── Upload Excel Panel ───────────────────────────────────────────────────────
function UploadExcelPanel({ onDataReady }) {
  const [dragOver,  setDragOver]  = useState(false);
  const [uploaded,  setUploaded]  = useState(false);
  const [simHov,    setSimHov]    = useState(false);

  function simulateUpload() {
    setUploaded(true);
    onDataReady(true);
  }

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      {!uploaded ? (
        <>
          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); simulateUpload(); }}
            onClick={() => simulateUpload()}
            style={{
              border:         `2px dashed ${dragOver ? C.teal : "rgba(0,201,167,0.30)"}`,
              borderRadius:   16,
              height:         180,
              display:        "flex",
              flexDirection:  "column",
              alignItems:     "center",
              justifyContent: "center",
              gap:            8,
              cursor:         "pointer",
              background:     dragOver ? "rgba(0,201,167,0.03)" : "transparent",
              transition:     "all 0.2s ease",
              position:       "relative",
            }}
          >
            {/* Upload icon */}
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <path d="M32 32l-8-8-8 8" stroke={C.teal} strokeWidth="2.5"
                    strokeLinecap="round" strokeLinejoin="round" />
              <path d="M24 24v18" stroke={C.teal} strokeWidth="2.5" strokeLinecap="round" />
              <path d="M40.9 36.9A10 10 0 0034 18h-2.3A16 16 0 106 34.5"
                    stroke={C.teal} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
              Drag and drop your Excel file here
            </div>
            <div style={{ fontSize: 13, color: C.textTertiary }}>
              or{" "}
              <span style={{ color: C.teal, textDecoration: "underline", cursor: "pointer" }}>
                click to browse
              </span>
            </div>
            <div style={{ fontSize: 11.5, color: C.textTertiary, marginTop: 2 }}>
              .xlsx, .csv accepted · Max 10MB
            </div>

            {/* Simulate upload button */}
            <button
              onClick={e => { e.stopPropagation(); simulateUpload(); }}
              onMouseEnter={() => setSimHov(true)}
              onMouseLeave={() => setSimHov(false)}
              style={{
                position:     "absolute",
                bottom:       14,
                right:        16,
                background:   "none",
                border:       `1px dashed ${simHov ? C.textSecondary : C.textTertiary}`,
                borderRadius: 8,
                color:        simHov ? C.textSecondary : C.textTertiary,
                fontSize:     11.5,
                fontWeight:   500,
                padding:      "5px 12px",
                cursor:       "pointer",
                fontFamily:   "inherit",
                transition:   "all 0.18s",
              }}
            >
              Simulate upload →
            </button>
          </div>

          {/* Template field pills */}
          <div style={{ marginTop: 24 }}>
            <div style={{
              fontSize:      10.5,
              fontWeight:    700,
              color:         C.textTertiary,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom:  12,
            }}>
              Template includes these fields:
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              {REQUIRED_FIELDS.map(f => (
                <span key={f} style={{
                  fontSize:     12,
                  fontWeight:   600,
                  color:        C.teal,
                  border:       `1px solid rgba(0,201,167,0.35)`,
                  background:   "rgba(0,201,167,0.06)",
                  padding:      "4px 11px",
                  borderRadius: 8,
                }}>{f}</span>
              ))}
              {OPTIONAL_FIELDS.map(f => (
                <span key={f} style={{
                  fontSize:     12,
                  fontWeight:   500,
                  color:        C.textTertiary,
                  border:       `1px solid ${C.cardBorder}`,
                  background:   C.overlay2,
                  padding:      "4px 11px",
                  borderRadius: 8,
                }}>{f}</span>
              ))}
            </div>

            <div style={{ fontSize: 11.5, color: C.textTertiary, marginBottom: 16 }}>
              <span style={{ color: C.teal }}>*</span> Required fields
            </div>

            {/* Helpful links */}
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button style={{
                background: "none", border: "none", color: C.teal,
                fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", padding: 0,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1.5" y="1.5" width="11" height="11" rx="2" stroke={C.teal} strokeWidth="1.4" />
                  <path d="M4 7h6M4 4.5h6M4 9.5h4" stroke={C.teal} strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                View sample data
              </button>
              <span style={{ color: C.textTertiary, fontSize: 12 }}>·</span>
              <button style={{
                background: "none", border: "none", color: C.teal,
                fontSize: 12.5, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", padding: 0,
                display: "flex", alignItems: "center", gap: 5,
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="5.5" stroke={C.teal} strokeWidth="1.4" />
                  <path d="M7 5v3M7 9.5v.5" stroke={C.teal} strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                Read upload guide
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ── Success state ─────────────────────────────────────────────────── */
        <div className="scale-in" style={{
          border:       `2px solid ${C.success}`,
          borderRadius: 16,
          padding:      "32px 32px 24px",
          background:   "rgba(0,228,160,0.03)",
        }}>
          <div style={{
            display:       "flex",
            flexDirection: "column",
            alignItems:    "center",
            gap:           12,
            marginBottom:  24,
            textAlign:     "center",
          }}>
            <GreenCheckIcon />
            <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em" }}>
              outlet_master.xlsx
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.success }}>
              87 outlets imported successfully · 0 errors
            </div>
          </div>

          {/* Mini preview table */}
          <div style={{
            background:   C.card,
            borderRadius: 10,
            border:       `1px solid ${C.cardBorder}`,
            overflow:     "hidden",
          }}>
            {/* Header */}
            <div style={{
              display:             "grid",
              gridTemplateColumns: "2fr 1fr 1fr 1fr",
              padding:             "10px 16px",
              borderBottom:        `1px solid ${C.cardBorder}`,
              background:          C.overlay2,
            }}>
              {["Outlet name", "Code", "City", "Channel"].map(h => (
                <div key={h} style={{
                  fontSize: 10.5, fontWeight: 700, color: C.textTertiary,
                  letterSpacing: "0.06em", textTransform: "uppercase",
                }}>{h}</div>
              ))}
            </div>
            {/* Rows */}
            {PREVIEW_ROWS.map((row, i) => (
              <div key={i} style={{
                display:             "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr",
                padding:             "10px 16px",
                borderBottom:        i < PREVIEW_ROWS.length - 1 ? `1px solid var(--c-overlay-4)` : "none",
              }}>
                <div style={{ fontSize: 12.5, color: C.textPrimary, fontWeight: 500 }}>{row.name}</div>
                <div style={{ fontSize: 12, color: C.textSecondary, fontFamily: "monospace" }}>{row.code}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{row.city}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{row.channel}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 10, paddingLeft: 4 }}>
            and 84 more outlets...
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Connect API Panel ────────────────────────────────────────────────────────
function ConnectAPIPanel({ onDataReady }) {
  const [platform,   setPlatform]   = useState("");
  const [endpoint,   setEndpoint]   = useState("");
  const [apiKey,     setApiKey]     = useState("");
  const [connStatus, setConnStatus] = useState(null); // null | "loading" | "success" | "error"
  const [epFocused,  setEpFocused]  = useState(false);
  const [keyFocused, setKeyFocused] = useState(false);

  const PLATFORMS = [
    { value: "",               label: "Select your platform"    },
    { value: "salescode-sfa",  label: "Salescode SFA"           },
    { value: "sap",            label: "SAP Distribution"        },
    { value: "oracle",         label: "Oracle ERP"              },
    { value: "custom-rest",    label: "Custom REST API"         },
    { value: "other",          label: "Other"                   },
  ];

  function testConnection() {
    setConnStatus("loading");
    setTimeout(() => {
      setConnStatus("success");
      onDataReady(true);
    }, 2000);
  }

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      <div style={{
        background:   C.card,
        border:       `1px solid ${C.cardBorder}`,
        borderRadius: 16,
        padding:      "24px",
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em", marginBottom: 5 }}>
          Connect your existing system
        </div>
        <div style={{ fontSize: 13, color: C.textSecondary, marginBottom: 20 }}>
          Pull your outlet database directly from your DMS, SFA, or distribution system.
        </div>

        {/* Platform select */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
            Select your platform
          </label>
          <select
            value={platform}
            onChange={e => { setPlatform(e.target.value); setConnStatus(null); }}
            style={{
              width:        "100%",
              boxSizing:    "border-box",
              background:   "#1E293B",
              border:       `1.5px solid #2A3A52`,
              borderRadius: 9,
              padding:      "10px 13px",
              color:        platform ? C.textPrimary : C.textTertiary,
              fontSize:     13.5,
              fontFamily:   "inherit",
              outline:      "none",
              cursor:       "pointer",
              appearance:   "none",
              backgroundImage:`url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M3 4.5l3 3 3-3' stroke='%234A6584' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
              backgroundRepeat:   "no-repeat",
              backgroundPosition: "calc(100% - 12px) center",
            }}
          >
            {PLATFORMS.map(p => (
              <option key={p.value} value={p.value}
                      style={{ background: "#1E293B", color: C.textPrimary }}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {platform && (
          <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Endpoint */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
                API endpoint URL
              </label>
              <input
                value={endpoint}
                onChange={e => setEndpoint(e.target.value)}
                onFocus={() => setEpFocused(true)}
                onBlur={() => setEpFocused(false)}
                placeholder="https://api.yoursystem.com/v1/outlets"
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "#1E293B",
                  border: `1.5px solid ${epFocused ? C.teal : "#2A3A52"}`,
                  borderRadius: 9, padding: "10px 13px",
                  color: C.textPrimary, fontSize: 13.5,
                  fontFamily: "inherit", outline: "none",
                  transition: "border-color 0.18s",
                  boxShadow: epFocused ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
                }}
              />
            </div>

            {/* API key */}
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
                API key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                onFocus={() => setKeyFocused(true)}
                onBlur={() => setKeyFocused(false)}
                placeholder="Enter your API key"
                style={{
                  width: "100%", boxSizing: "border-box",
                  background: "#1E293B",
                  border: `1.5px solid ${keyFocused ? C.teal : "#2A3A52"}`,
                  borderRadius: 9, padding: "10px 13px",
                  color: C.textPrimary, fontSize: 13.5,
                  fontFamily: "inherit", outline: "none",
                  transition: "border-color 0.18s",
                  boxShadow: keyFocused ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
                }}
              />
            </div>

            {/* Data format toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: C.textTertiary }}>Data format:</span>
              {["JSON", "XML", "CSV"].map(fmt => (
                <button
                  key={fmt}
                  style={{
                    background:   "none",
                    border:       `1px solid ${C.cardBorder}`,
                    borderRadius: 6,
                    color:        C.textSecondary,
                    fontSize:     11.5,
                    fontWeight:   600,
                    padding:      "4px 10px",
                    cursor:       "pointer",
                    fontFamily:   "inherit",
                  }}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Test connection button */}
            <button
              onClick={testConnection}
              disabled={connStatus === "loading"}
              style={{
                background:   connStatus === "success"
                  ? "rgba(0,228,160,0.12)"
                  : connStatus === "loading"
                    ? C.overlay4
                    : C.teal,
                border:       connStatus === "success"
                  ? `1.5px solid ${C.success}`
                  : "none",
                borderRadius: 10,
                color:        connStatus === "success"
                  ? C.success
                  : connStatus === "loading"
                    ? C.textTertiary
                    : "#001A14",
                fontSize:     13.5,
                fontWeight:   700,
                padding:      "11px 24px",
                cursor:       connStatus === "loading" ? "wait" : "pointer",
                fontFamily:   "inherit",
                transition:   "all 0.2s",
                display:      "flex",
                alignItems:   "center",
                gap:          8,
              }}
            >
              {connStatus === "loading" && (
                <div style={{
                  width: 14, height: 14, borderRadius: "50%",
                  border: `2px solid ${C.textTertiary}`,
                  borderTopColor: "transparent",
                  animation: "spin 0.7s linear infinite",
                }} />
              )}
              {connStatus === "success" ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7l3.5 3.5L12 3" stroke={C.success} strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Connected — 87 outlets found
                </>
              ) : connStatus === "loading" ? (
                "Testing connection..."
              ) : (
                "Test connection"
              )}
            </button>

            {/* Help link */}
            <div style={{
              display: "flex", alignItems: "flex-start", gap: 10,
              padding: "13px 16px",
              background: "rgba(10,132,255,0.06)",
              border: `1px solid rgba(10,132,255,0.2)`,
              borderRadius: 10, marginTop: 4,
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
                   style={{ flexShrink: 0, marginTop: 1 }}>
                <circle cx="8" cy="8" r="7" stroke="#0A84FF" strokeWidth="1.5" />
                <path d="M8 7v5M8 5v.5" stroke="#0A84FF" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: 1.5 }}>
                Need help integrating? Our team can assist. Contact{" "}
                <a href="mailto:integrations@salescode.ai" style={{
                  color: C.teal, textDecoration: "none", fontWeight: 600,
                }}>
                  integrations@salescode.ai
                </a>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function OutletOnboarding() {
  const navigate = useNavigate();

  const [method,       setMethod]      = useState("upload");
  const [hasData,      setHasData]     = useState(false);
  const [hovBack,      setHovBack]     = useState(false);
  const [hovComplete,  setHovComplete] = useState(false);
  const [hovSkip,      setHovSkip]     = useState(false);

  // Inject keyframes once
  useEffect(() => {
    const id = "outlet-onboarding-kf";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = KEYFRAMES;
      document.head.appendChild(s);
    }
  }, []);

  // Reset hasData on method switch
  useEffect(() => { setHasData(false); }, [method]);

  // ── Method card definitions ───────────────────────────────────────────────
  const METHODS = [
    {
      key:         "upload",
      recommended: true,
      title:       "Upload Excel",
      desc:        "Bulk upload your outlet master from an Excel or CSV file.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : "#0A2E28",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <path d="M11 14V3M7 7l4-4 4 4"
                  stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 16v1a2 2 0 002 2h12a2 2 0 002-2v-1"
                  stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8"
                  strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
    {
      key:         "api",
      recommended: false,
      title:       "Connect via API",
      desc:        "Sync your outlet database from a DMS, SFA, or distribution system.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : C.overlay4,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="11" r="3"
                    stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8" />
            <path d="M11 3v2M11 17v2M3 11H5M17 11h2M5.5 5.5l1.5 1.5M15 15l1.5 1.5M15 5.5L13.5 7M6.5 15L5 16.5"
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8"
                  strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
  ];

  return (
    <div style={{
      display:       "flex",
      flexDirection: "column",
      height:        "100vh",
      background:    C.bg,
      fontFamily:    "Inter, sans-serif",
      overflow:      "hidden",
    }}>
      {/* Nav */}
      <AppNavBar activePage="dashboard" />

      {/* Stepper — Step 3 active, steps 1-2 done */}
      <ProgressStepper currentStep={3} onSkip={() => navigate("/home")} />

      {/* Scrollable body */}
      <div style={{
        flex:          1,
        overflowY:     "auto",
        overflowX:     "hidden",
        paddingBottom: 100,
      }}>
        <div style={{
          maxWidth: 920,
          margin:   "0 auto",
          padding:  "36px 24px 24px",
        }}>

          {/* ── Heading ───────────────────────────────────────────────────── */}
          <div className="fade-up" style={{ marginBottom: 8 }}>
            <h1 style={{
              fontSize:     24,
              fontWeight:   800,
              color:        C.textPrimary,
              letterSpacing:"-0.03em",
              margin:       "0 0 8px",
              lineHeight:   1.2,
            }}>
              Add your outlet network
            </h1>
            <p style={{
              fontSize:   15,
              color:      C.textSecondary,
              margin:     0,
              lineHeight: 1.5,
            }}>
              Import the stores and outlets your field reps visit. These define where Vision tasks are deployed.
            </p>
          </div>

          {/* Info card */}
          <div className="fade-up" style={{
            display:      "flex",
            alignItems:   "flex-start",
            gap:          10,
            padding:      "12px 16px",
            background:   C.card,
            borderLeft:   `3px solid #0A84FF`,
            borderRadius: "0 8px 8px 0",
            marginTop:    14,
            marginBottom: 28,
          }}>
            <span style={{ fontSize: 15 }}>📍</span>
            <span style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5 }}>
              Outlets are the locations where reps capture shelf images and run audits. Each outlet is mapped to routes and territories for smart task assignment. You can always add more outlets later from Data Management.
            </span>
          </div>

          {/* ── Method cards ──────────────────────────────────────────────── */}
          <div className="fade-up" style={{
            display:             "grid",
            gridTemplateColumns: "1fr 1fr",
            gap:                 16,
            marginBottom:        28,
          }}>
            {METHODS.map(m => {
              const active = method === m.key;
              return (
                <div
                  key={m.key}
                  onClick={() => setMethod(m.key)}
                  style={{
                    position:     "relative",
                    background:   C.card,
                    border:       `1.5px solid ${active ? C.teal : "#1E293B"}`,
                    borderRadius: 14,
                    padding:      "20px 18px 16px",
                    cursor:       "pointer",
                    transition:   "all 0.2s ease",
                    boxShadow:    active
                      ? `0 0 0 1px rgba(0,201,167,0.3), 0 8px 24px rgba(0,201,167,0.1)`
                      : "none",
                    userSelect:   "none",
                  }}
                  onMouseEnter={e => {
                    if (!active) {
                      e.currentTarget.style.borderColor = "rgba(0,201,167,0.35)";
                      e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,201,167,0.07)";
                    }
                  }}
                  onMouseLeave={e => {
                    if (!active) {
                      e.currentTarget.style.borderColor = "#1E293B";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                >
                  {/* Recommended badge */}
                  {m.recommended && (
                    <div style={{
                      position:     "absolute",
                      top:          12,
                      left:         12,
                      background:   "rgba(0,201,167,0.12)",
                      border:       `1px solid rgba(0,201,167,0.3)`,
                      borderRadius: 6,
                      padding:      "2px 8px",
                      fontSize:     10,
                      fontWeight:   700,
                      color:        C.teal,
                      letterSpacing:"0.05em",
                      textTransform:"uppercase",
                    }}>Recommended</div>
                  )}

                  {/* Check circle */}
                  <div style={{
                    position:       "absolute",
                    top:            12,
                    right:          12,
                    width:          20,
                    height:         20,
                    borderRadius:   "50%",
                    border:         `2px solid ${active ? C.teal : C.overlay12}`,
                    background:     active ? C.teal : "transparent",
                    display:        "flex",
                    alignItems:     "center",
                    justifyContent: "center",
                    transition:     "all 0.2s ease",
                  }}>
                    {active && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="#001A14" strokeWidth="1.8"
                              strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>

                  {/* Icon */}
                  <div style={{ marginTop: m.recommended ? 28 : 6, marginBottom: 12 }}>
                    {m.icon(active)}
                  </div>

                  {/* Title */}
                  <div style={{
                    fontSize:     16,
                    fontWeight:   700,
                    color:        C.textPrimary,
                    letterSpacing:"-0.02em",
                    marginBottom: 6,
                  }}>{m.title}</div>

                  {/* Desc */}
                  <div style={{
                    fontSize:     13,
                    color:        C.textSecondary,
                    lineHeight:   1.5,
                    marginBottom: 16,
                    minHeight:    40,
                  }}>{m.desc}</div>

                  {/* Download template (upload card only) */}
                  {m.key === "upload" && (
                    <button
                      onClick={e => e.stopPropagation()}
                      style={{
                        background:   "transparent",
                        border:       `1px solid ${active ? "rgba(0,201,167,0.4)" : C.cardBorder}`,
                        borderRadius: 8,
                        color:        active ? C.teal : C.textTertiary,
                        fontSize:     12,
                        fontWeight:   600,
                        padding:      "6px 13px",
                        cursor:       "pointer",
                        fontFamily:   "inherit",
                        transition:   "all 0.18s",
                        letterSpacing:"-0.01em",
                      }}
                    >
                      Download template ↓
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Dynamic content panel ─────────────────────────────────────── */}
          <div key={method} style={{ minHeight: 200 }}>
            {method === "upload" && (
              <UploadExcelPanel onDataReady={setHasData} />
            )}
            {method === "api" && (
              <ConnectAPIPanel onDataReady={setHasData} />
            )}
          </div>
        </div>
      </div>

      {/* ── Fixed bottom bar ──────────────────────────────────────────────── */}
      <div style={{
        position:       "fixed",
        bottom:         0,
        left:           0,
        right:          0,
        height:         72,
        background:     C.bg,
        borderTop:      `1px solid #1E293B`,
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
        padding:        "0 40px",
        zIndex:         50,
      }}>
        {/* Back */}
        <button
          onMouseEnter={() => setHovBack(true)}
          onMouseLeave={() => setHovBack(false)}
          onClick={() => navigate("/onboarding/product-images")}
          style={{
            background:   hovBack ? C.overlay5 : "transparent",
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 10,
            color:        C.textSecondary,
            fontSize:     13.5,
            fontWeight:   600,
            padding:      "10px 22px",
            cursor:       "pointer",
            fontFamily:   "inherit",
            transition:   "all 0.18s",
            letterSpacing:"-0.01em",
          }}
        >
          ← Back
        </button>

        {/* Skip for now */}
        <button
          onMouseEnter={() => setHovSkip(true)}
          onMouseLeave={() => setHovSkip(false)}
          onClick={() => navigate("/home")}
          style={{
            background: "none",
            border:     "none",
            color:      hovSkip ? C.textSecondary : C.textTertiary,
            fontSize:   13,
            fontWeight: 500,
            cursor:     "pointer",
            fontFamily: "inherit",
            transition: "color 0.18s",
          }}
        >
          Skip for now
        </button>

        {/* Complete onboarding */}
        <button
          onMouseEnter={() => setHovComplete(true)}
          onMouseLeave={() => setHovComplete(false)}
          onClick={() => { if (hasData) navigate("/home"); }}
          disabled={!hasData}
          style={{
            background:   hasData
              ? hovComplete ? "#00DDB8" : C.teal
              : C.overlay6,
            border:       "none",
            borderRadius: 10,
            color:        hasData ? "#001A14" : C.textTertiary,
            fontSize:     14,
            fontWeight:   800,
            padding:      "10px 32px",
            cursor:       hasData ? "pointer" : "default",
            fontFamily:   "inherit",
            transition:   "all 0.18s",
            letterSpacing:"-0.01em",
            display:      "flex",
            alignItems:   "center",
            gap:          8,
            boxShadow:    hasData && hovComplete ? `0 4px 24px rgba(0,201,167,0.45)` : "none",
          }}
        >
          {hasData && <span style={{ fontSize: 14 }}>✦</span>}
          Complete onboarding →
        </button>
      </div>
    </div>
  );
}
