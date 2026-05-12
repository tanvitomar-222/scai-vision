import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import { C, KEYFRAMES } from "../tokens";

// ─── Shared onboarding step definitions ──────────────────────────────────────
const OB_STEPS = [
  { num: 1, label: "Outlets"        },
  { num: 2, label: "Products"       },
  { num: 3, label: "Sales reps"     },
  { num: 4, label: "Product images" },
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
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {OB_STEPS.map((step, i) => {
          const done   = step.num < currentStep;
          const active = step.num === currentStep;
          return (
            <div key={step.num} style={{ display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div style={{
                  width:          32,
                  height:         32,
                  borderRadius:   "50%",
                  background:     done   ? C.teal
                                : active ? "rgba(0,201,167,0.15)"
                                         : C.overlay5,
                  border:         done   ? "none"
                                : active ? `2px solid ${C.teal}`
                                         : `2px solid ${C.cardBorder}`,
                  display:        "flex",
                  alignItems:     "center",
                  justifyContent: "center",
                  transition:     "all 0.25s ease",
                  boxShadow:      active ? `0 0 12px rgba(0,201,167,0.3)` : "none",
                }}>
                  {done ? (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2.5 6.5l3 3L10.5 3.5" stroke="#001A14" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{
                      fontSize:   11,
                      fontWeight: 700,
                      color:      active ? C.teal : C.textTertiary,
                    }}>{step.num}</span>
                  )}
                </div>
                <span style={{
                  fontSize:     11,
                  fontWeight:   active ? 700 : 500,
                  color:        done   ? C.textSecondary
                              : active ? C.teal
                                       : C.textTertiary,
                  letterSpacing:"-0.01em",
                  whiteSpace:   "nowrap",
                  transition:   "color 0.25s",
                }}>{step.label}</span>
              </div>
              {i < OB_STEPS.length - 1 && (
                <div style={{
                  width:        60,
                  height:       2,
                  margin:       "0 8px",
                  marginBottom: 20,
                  background:   done
                    ? `linear-gradient(90deg, ${C.teal}, rgba(0,201,167,0.4))`
                    : `var(--c-overlay-7)`,
                  borderRadius: 1,
                  transition:   "background 0.3s",
                }} />
              )}
            </div>
          );
        })}
      </div>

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

// ─── Template fields ──────────────────────────────────────────────────────────
const REQUIRED_FIELDS = [
  "Rep name *", "Employee ID *", "Email *",
  "Phone *", "Route / Beat *", "Role *",
];
const OPTIONAL_FIELDS = [
  "Manager name", "Territory / Region", "SFA login ID",
  "Reporting area", "Is active (Y/N)",
];

// ─── Preview rows after simulated upload ─────────────────────────────────────
const PREVIEW_ROWS = [
  { name: "Amit Kumar",   id: "EMP-001", route: "NCR-Noida-01",    role: "Sales Rep"  },
  { name: "Priya Sharma", id: "EMP-002", route: "NCR-Gurgaon-01",  role: "Senior Rep" },
  { name: "Rahul Verma",  id: "EMP-003", route: "Mumbai-West-01",  role: "Sales Rep"  },
];

// ─── Avatar initials helper ───────────────────────────────────────────────────
function Initials({ name, size = 28 }) {
  const parts = (name || "?").trim().split(" ");
  const letters = parts.length >= 2
    ? parts[0][0] + parts[1][0]
    : (parts[0][0] || "?");
  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  return (
    <div style={{
      width:          size,
      height:         size,
      borderRadius:   "50%",
      background:     `hsl(${hue},45%,22%)`,
      border:         `1.5px solid hsl(${hue},40%,35%)`,
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      fontSize:       size * 0.38,
      fontWeight:     700,
      color:          `hsl(${hue},60%,70%)`,
      flexShrink:     0,
      letterSpacing:  "0.02em",
    }}>
      {letters.toUpperCase()}
    </div>
  );
}

// ─── Upload Excel Panel ───────────────────────────────────────────────────────
function UploadExcelPanel({ onDataReady }) {
  const [dragOver, setDragOver] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [simHov,   setSimHov]   = useState(false);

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
            {/* Upload cloud icon */}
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

          {/* Template fields */}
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
          border:     `2px solid ${C.success}`,
          borderRadius: 16,
          padding:    "32px 32px 24px",
          background: "rgba(0,228,160,0.03)",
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
              sales_reps_master.xlsx
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.success }}>
              56 sales reps imported successfully · 0 errors
            </div>
          </div>

          {/* Mini preview table with avatars */}
          <div style={{
            background:   C.card,
            borderRadius: 10,
            border:       `1px solid ${C.cardBorder}`,
            overflow:     "hidden",
          }}>
            <div style={{
              display:             "grid",
              gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
              padding:             "10px 16px",
              borderBottom:        `1px solid ${C.cardBorder}`,
              background:          C.overlay2,
            }}>
              {["Rep name", "Employee ID", "Route / Beat", "Role"].map(h => (
                <div key={h} style={{
                  fontSize:     10.5,
                  fontWeight:   700,
                  color:        C.textTertiary,
                  letterSpacing:"0.06em",
                  textTransform:"uppercase",
                }}>{h}</div>
              ))}
            </div>
            {PREVIEW_ROWS.map((row, i) => (
              <div key={i} style={{
                display:             "grid",
                gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
                padding:             "10px 16px",
                alignItems:          "center",
                borderBottom:        i < PREVIEW_ROWS.length - 1 ? `1px solid var(--c-overlay-4)` : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Initials name={row.name} />
                  <span style={{ fontSize: 12.5, color: C.textPrimary, fontWeight: 500 }}>{row.name}</span>
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, fontFamily: "monospace" }}>{row.id}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{row.route}</div>
                <div style={{
                  display:      "inline-flex",
                  alignItems:   "center",
                  fontSize:     11,
                  fontWeight:   600,
                  color:        row.role === "Senior Rep" ? "#A78BFA" : C.textSecondary,
                  background:   row.role === "Senior Rep" ? "rgba(167,139,250,0.1)" : C.overlay4,
                  border:       `1px solid ${row.role === "Senior Rep" ? "rgba(167,139,250,0.3)" : C.cardBorder}`,
                  borderRadius: 6,
                  padding:      "2px 8px",
                }}>{row.role}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12, color: C.textTertiary, marginTop: 10, paddingLeft: 4 }}>
            and 53 more sales reps...
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Reusable field components ────────────────────────────────────────────────
function Field({ label, placeholder, optional, type = "text", value, onChange, span2 = false }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ gridColumn: span2 ? "span 2" : "span 1" }}>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        focused ? C.textSecondary : C.textTertiary,
        marginBottom: 6,
        letterSpacing:"-0.01em",
        transition:   "color 0.18s",
      }}>
        {label}
        {optional && (
          <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 400, color: C.textTertiary }}>(optional)</span>
        )}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value || ""}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width:      "100%",
          boxSizing:  "border-box",
          background: "#1E293B",
          border:     `1.5px solid ${focused ? C.teal : "#2A3A52"}`,
          borderRadius: 9,
          padding:    "10px 13px",
          color:      C.textPrimary,
          fontSize:   13.5,
          fontFamily: "inherit",
          outline:    "none",
          transition: "border-color 0.18s",
          boxShadow:  focused ? `0 0 0 2px rgba(0,201,167,0.12)` : "none",
        }}
      />
    </div>
  );
}

function SelectField({ label, options, optional, value, onChange, span2 = false }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ gridColumn: span2 ? "span 2" : "span 1" }}>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        C.textTertiary,
        marginBottom: 6,
        letterSpacing:"-0.01em",
      }}>
        {label}
        {optional && (
          <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 400, color: C.textTertiary }}>(optional)</span>
        )}
      </label>
      <select
        value={value || ""}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width:        "100%",
          boxSizing:    "border-box",
          background:   "#1E293B",
          border:       `1.5px solid ${focused ? C.teal : "#2A3A52"}`,
          borderRadius: 9,
          padding:      "10px 13px",
          color:        value ? C.textPrimary : C.textTertiary,
          fontSize:     13.5,
          fontFamily:   "inherit",
          outline:      "none",
          cursor:       "pointer",
          appearance:   "none",
          backgroundImage:`url("data:image/svg+xml,%3Csvg width='12' height='12' viewBox='0 0 12 12' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M3 4.5l3 3 3-3' stroke='%234A6584' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundRepeat:   "no-repeat",
          backgroundPosition: "calc(100% - 12px) center",
          transition:   "border-color 0.18s",
        }}
      >
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}
                  style={{ background: "#1E293B", color: C.textPrimary }}>
            {o.label ?? o}
          </option>
        ))}
      </select>
    </div>
  );
}

function Toggle({ label, optional, value, onChange }) {
  return (
    <div>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        C.textTertiary,
        marginBottom: 6,
        letterSpacing:"-0.01em",
      }}>
        {label}
        {optional && (
          <span style={{ marginLeft: 5, fontSize: 11, fontWeight: 400, color: C.textTertiary }}>(optional)</span>
        )}
      </label>
      <div style={{
        display:    "flex",
        alignItems: "center",
        gap:        10,
        padding:    "10px 13px",
        background: "#1E293B",
        border:     `1.5px solid #2A3A52`,
        borderRadius: 9,
        height:     44,
        boxSizing:  "border-box",
      }}>
        <span style={{ fontSize: 13, color: !value ? C.textPrimary : C.textTertiary, fontWeight: !value ? 600 : 400 }}>
          Inactive
        </span>
        <div
          onClick={() => onChange(!value)}
          style={{
            width:        40,
            height:       22,
            borderRadius: 11,
            background:   value ? C.teal : C.overlay10,
            position:     "relative",
            cursor:       "pointer",
            transition:   "background 0.22s ease",
            flexShrink:   0,
          }}
        >
          <div style={{
            position:    "absolute",
            top:         3,
            left:        value ? 21 : 3,
            width:       16,
            height:      16,
            borderRadius:"50%",
            background:  "#fff",
            transition:  "left 0.22s ease",
            boxShadow:   "0 1px 4px rgba(0,0,0,0.3)",
          }} />
        </div>
        <span style={{ fontSize: 13, color: value ? C.teal : C.textTertiary, fontWeight: value ? 600 : 400 }}>
          Active
        </span>
      </div>
    </div>
  );
}

// ─── Route assignment multi-select pills ─────────────────────────────────────
const ROUTE_OPTS = [
  "NCR-Noida-01", "NCR-Noida-02", "NCR-Gurgaon-01",
  "NCR-Gurgaon-02", "Mumbai-West-01", "Mumbai-East-01",
  "Bangalore-North", "Hyderabad-Central",
];

function RoutePills({ selected, onToggle }) {
  return (
    <div>
      <label style={{
        display:      "block",
        fontSize:     12,
        fontWeight:   600,
        color:        C.textTertiary,
        marginBottom: 8,
        letterSpacing:"-0.01em",
      }}>
        Route assignments{" "}
        <span style={{ fontSize: 11, fontWeight: 400, color: C.textTertiary }}>(optional · select all that apply)</span>
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {ROUTE_OPTS.map(route => {
          const active = selected.includes(route);
          return (
            <button
              key={route}
              onClick={() => onToggle(route)}
              style={{
                background:   active ? C.teal : "#1E293B",
                border:       `1.5px solid ${active ? C.teal : "#2A3A52"}`,
                borderRadius: 20,
                color:        active ? "#001A14" : C.textSecondary,
                fontSize:     12,
                fontWeight:   active ? 700 : 500,
                padding:      "6px 14px",
                cursor:       "pointer",
                fontFamily:   "inherit",
                transition:   "all 0.18s ease",
                display:      "flex",
                alignItems:   "center",
                gap:          5,
              }}
            >
              {active && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path d="M2 5l2.5 2.5L8 3" stroke="#001A14" strokeWidth="1.8"
                        strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {route}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Add Manually Panel ───────────────────────────────────────────────────────
function AddManuallyPanel({ onDataReady }) {
  const emptyForm = {
    name: "", empId: "", email: "", phone: "",
    role: "", route: "", territory: "",
    manager: "", sfaLoginId: "", isActive: true, routes: [],
  };
  const [form,  setForm]  = useState(emptyForm);
  const [reps,  setReps]  = useState([]);
  const [toast, setToast] = useState(false);

  function setF(key) {
    return (e) => setForm(f => ({ ...f, [key]: e.target.value }));
  }
  function addRep() {
    if (!form.name.trim()) return;
    const updated = [...reps, { ...form, id: Date.now() }];
    setReps(updated);
    onDataReady(updated.length > 0);
    setForm(emptyForm);
    setToast(true);
    setTimeout(() => setToast(false), 2200);
  }
  function removeRep(id) {
    const updated = reps.filter(r => r.id !== id);
    setReps(updated);
    onDataReady(updated.length > 0);
  }
  function toggleRoute(route) {
    setForm(f => ({
      ...f,
      routes: f.routes.includes(route)
        ? f.routes.filter(r => r !== route)
        : [...f.routes, route],
    }));
  }

  const ROLE_OPTS = [
    { value: "",           label: "Select role"    },
    { value: "Sales Rep",  label: "Sales Rep"      },
    { value: "Senior Rep", label: "Senior Rep"     },
    { value: "Team Lead",  label: "Team Lead"      },
    { value: "Manager",    label: "Area Manager"   },
  ];
  const TERRITORY_OPTS = [
    { value: "",           label: "Select territory" },
    ...["NCR", "Mumbai", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Pune"]
      .map(t => ({ value: t, label: t })),
  ];

  return (
    <div className="fade-up" style={{ animationDelay: "0.05s" }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position:     "fixed",
          bottom:       96,
          left:         "50%",
          transform:    "translateX(-50%)",
          background:   "rgba(0,228,160,0.15)",
          border:       `1px solid ${C.success}`,
          borderRadius: 10,
          padding:      "10px 20px",
          color:        C.success,
          fontSize:     13.5,
          fontWeight:   600,
          zIndex:       100,
          animation:    "scaleIn 0.25s ease both",
          pointerEvents:"none",
        }}>
          ✓ Sales rep added!
        </div>
      )}

      {/* Form card */}
      <div style={{
        background:   C.card,
        border:       `1px solid ${C.cardBorder}`,
        borderRadius: 16,
        padding:      "24px 24px 20px",
      }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em", marginBottom: 20 }}>
          Add a new sales rep
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {/* Row 1 — Full name (full width) */}
          <Field label="Full name" placeholder="e.g. Amit Kumar" span2
                 value={form.name} onChange={setF("name")} />

          {/* Row 2 — Employee ID + Email */}
          <Field label="Employee ID" placeholder="e.g. EMP-001"
                 value={form.empId} onChange={setF("empId")} />
          <Field label="Email address" placeholder="e.g. amit.kumar@company.com" type="email"
                 value={form.email} onChange={setF("email")} />

          {/* Row 3 — Phone + Role */}
          <Field label="Phone number" placeholder="e.g. +91 98765 43210" type="tel"
                 value={form.phone} onChange={setF("phone")} />
          <SelectField label="Role" options={ROLE_OPTS}
                       value={form.role} onChange={setF("role")} />

          {/* Row 4 — Route / Beat + Territory */}
          <Field label="Primary route / beat" placeholder="e.g. NCR-Noida-01"
                 value={form.route} onChange={setF("route")} />
          <SelectField label="Territory / Region" options={TERRITORY_OPTS} optional
                       value={form.territory} onChange={setF("territory")} />

          {/* Row 5 — Manager name + SFA login ID */}
          <Field label="Manager name" placeholder="e.g. Sunita Rao" optional
                 value={form.manager} onChange={setF("manager")} />
          <Field label="SFA login ID" placeholder="e.g. amit.kumar@sfaapp" optional
                 value={form.sfaLoginId} onChange={setF("sfaLoginId")} />

          {/* Row 6 — Active toggle */}
          <div style={{ gridColumn: "span 2", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <Toggle label="Rep status" optional
                    value={form.isActive}
                    onChange={v => setForm(f => ({ ...f, isActive: v }))} />
            <div />
          </div>

          {/* Row 7 — Route assignments */}
          <div style={{ gridColumn: "span 2" }}>
            <RoutePills selected={form.routes} onToggle={toggleRoute} />
          </div>
        </div>

        {/* Add button */}
        <button
          onClick={addRep}
          style={{
            marginTop:    20,
            background:   form.name.trim() ? C.teal : C.overlay6,
            border:       "none",
            borderRadius: 10,
            color:        form.name.trim() ? "#001A14" : C.textTertiary,
            fontSize:     13.5,
            fontWeight:   700,
            padding:      "11px 24px",
            cursor:       form.name.trim() ? "pointer" : "default",
            fontFamily:   "inherit",
            transition:   "all 0.18s ease",
            display:      "flex",
            alignItems:   "center",
            gap:          6,
          }}
        >
          ＋ Add sales rep
        </button>
      </div>

      {/* Reps counter + list */}
      <div style={{ marginTop: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: C.textSecondary }}>
            Sales reps added so far
          </span>
          <div style={{
            background:   reps.length > 0 ? "rgba(0,201,167,0.12)" : C.overlay5,
            border:       `1px solid ${reps.length > 0 ? "rgba(0,201,167,0.3)" : C.cardBorder}`,
            borderRadius: 20,
            padding:      "2px 10px",
            fontSize:     11.5,
            fontWeight:   700,
            color:        reps.length > 0 ? C.teal : C.textTertiary,
          }}>
            {reps.length} rep{reps.length !== 1 ? "s" : ""}
          </div>
        </div>

        {reps.length === 0 ? (
          <div style={{ padding: "16px 0", fontSize: 13, color: C.textTertiary, fontStyle: "italic" }}>
            No sales reps added yet — add your first one above
          </div>
        ) : (
          <div style={{
            background:   C.card,
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 12,
            overflow:     "hidden",
          }}>
            <div style={{
              display:             "grid",
              gridTemplateColumns: "2fr 1fr 1.2fr 80px",
              padding:             "9px 16px",
              borderBottom:        `1px solid ${C.cardBorder}`,
              background:          C.overlay2,
            }}>
              {["Name", "Employee ID", "Role", ""].map((h, i) => (
                <div key={i} style={{
                  fontSize:     10.5,
                  fontWeight:   700,
                  color:        C.textTertiary,
                  letterSpacing:"0.06em",
                  textTransform:"uppercase",
                }}>{h}</div>
              ))}
            </div>
            {reps.map((r, i) => (
              <div key={r.id} style={{
                display:             "grid",
                gridTemplateColumns: "2fr 1fr 1.2fr 80px",
                padding:             "10px 16px",
                alignItems:          "center",
                borderBottom:        i < reps.length - 1 ? `1px solid var(--c-overlay-4)` : "none",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Initials name={r.name} size={26} />
                  <span style={{ fontSize: 13, color: C.textPrimary, fontWeight: 500 }}>{r.name}</span>
                </div>
                <div style={{ fontSize: 12.5, color: C.textSecondary, fontFamily: "monospace" }}>
                  {r.empId || "—"}
                </div>
                <div style={{ fontSize: 12.5, color: C.textSecondary }}>{r.role || "—"}</div>
                <button
                  onClick={() => removeRep(r.id)}
                  style={{
                    background: "none", border: "none",
                    color: C.alert, fontSize: 12, fontWeight: 600,
                    cursor: "pointer", fontFamily: "inherit", padding: 0,
                  }}
                >
                  ✕ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Connect API Panel ────────────────────────────────────────────────────────
function ConnectAPIPanel({ onDataReady }) {
  const [platform,   setPlatform]   = useState("");
  const [endpoint,   setEndpoint]   = useState("");
  const [apiKey,     setApiKey]     = useState("");
  const [dataFormat, setDataFormat] = useState("JSON");
  const [connStatus, setConnStatus] = useState(null);
  const [epFocused,  setEpFocused]  = useState(false);
  const [keyFocused, setKeyFocused] = useState(false);

  const PLATFORMS = [
    { value: "",              label: "Select your platform"  },
    { value: "salescode-sfa", label: "Salescode SFA"         },
    { value: "sap-hr",        label: "SAP HCM / HR"          },
    { value: "darwinbox",     label: "Darwinbox"             },
    { value: "custom-rest",   label: "Custom REST API"       },
    { value: "other",         label: "Other"                 },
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
          Connect your HR or SFA system
        </div>
        <div style={{ fontSize: 13, color: C.textSecondary, marginBottom: 20 }}>
          Sync your sales rep roster directly from your SFA, HRMS, or field force management tool.
        </div>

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
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 6 }}>
                API endpoint URL
              </label>
              <input
                value={endpoint}
                onChange={e => setEndpoint(e.target.value)}
                onFocus={() => setEpFocused(true)}
                onBlur={() => setEpFocused(false)}
                placeholder="https://api.yoursystem.com/v1/sales-reps"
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

            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.textTertiary, marginBottom: 8 }}>
                Data format
              </label>
              <div style={{ display: "flex", gap: 20 }}>
                {["JSON", "XML"].map(fmt => (
                  <label key={fmt} style={{
                    display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                    fontSize: 13.5,
                    color: dataFormat === fmt ? C.textPrimary : C.textSecondary,
                    fontWeight: dataFormat === fmt ? 600 : 400,
                  }}>
                    <div
                      onClick={() => setDataFormat(fmt)}
                      style={{
                        width: 18, height: 18, borderRadius: "50%",
                        border: `2px solid ${dataFormat === fmt ? C.teal : "#2A3A52"}`,
                        background: dataFormat === fmt ? "rgba(0,201,167,0.12)" : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.18s", cursor: "pointer", flexShrink: 0,
                      }}
                    >
                      {dataFormat === fmt && (
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.teal }} />
                      )}
                    </div>
                    {fmt}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <button
                onClick={testConnection}
                disabled={connStatus === "loading"}
                style={{
                  background: "transparent",
                  border: `1.5px solid ${C.teal}`,
                  borderRadius: 9, color: C.teal,
                  fontSize: 13.5, fontWeight: 700,
                  padding: "10px 22px",
                  cursor: connStatus === "loading" ? "default" : "pointer",
                  fontFamily: "inherit", transition: "all 0.18s",
                  display: "flex", alignItems: "center", gap: 8,
                  opacity: connStatus === "loading" ? 0.7 : 1,
                }}
                onMouseEnter={e => { if (connStatus !== "loading") e.currentTarget.style.background = "rgba(0,201,167,0.06)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
              >
                {connStatus === "loading" ? (
                  <>
                    <div style={{
                      width: 14, height: 14,
                      border: `2px solid rgba(0,201,167,0.3)`,
                      borderTop: `2px solid ${C.teal}`,
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }} />
                    Testing...
                  </>
                ) : "Test connection"}
              </button>

              {connStatus === "success" && (
                <div className="scale-in" style={{
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 13, fontWeight: 600, color: C.success,
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke={C.success} strokeWidth="1.5" />
                    <path d="M5 8l2 2 4-4" stroke={C.success} strokeWidth="1.5"
                          strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Connection successful — 56 sales reps found
                </div>
              )}
              {connStatus === "error" && (
                <div className="scale-in" style={{
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 13, fontWeight: 600, color: C.alert,
                }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke={C.alert} strokeWidth="1.5" />
                    <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke={C.alert} strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Connection failed — check your API key
                </div>
              )}
            </div>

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
export default function SalesRepOnboarding() {
  const navigate = useNavigate();

  const [method,      setMethod]      = useState("upload");
  const [hasData,     setHasData]     = useState(false);
  const [hovBack,     setHovBack]     = useState(false);
  const [hovContinue, setHovContinue] = useState(false);
  const [hovSkip,     setHovSkip]     = useState(false);

  useEffect(() => {
    const id = "salesrep-onboarding-kf";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id;
      s.textContent = KEYFRAMES;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => { setHasData(false); }, [method]);

  const METHODS = [
    {
      key:         "upload",
      recommended: true,
      title:       "Upload Excel",
      desc:        "Bulk upload using our template. Best for large field teams.",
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
                  stroke={active ? C.teal : "#00C9A7"} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
    {
      key:         "manual",
      recommended: false,
      title:       "Add manually",
      desc:        "Add reps one by one using a form. Good for small teams.",
      icon: (active) => (
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: active ? "rgba(0,201,167,0.12)" : C.overlay4,
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s",
        }}>
          {/* Person icon */}
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <circle cx="11" cy="7" r="3.5"
                    stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8" />
            <path d="M4 19c0-3.866 3.134-7 7-7h0c3.866 0 7 3.134 7 7"
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8"
                  strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
    {
      key:         "api",
      recommended: false,
      title:       "Connect via API",
      desc:        "Sync your team from an SFA, HRMS, or field force system.",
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
                  stroke={active ? C.teal : C.textTertiary} strokeWidth="1.8" strokeLinecap="round" />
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
      <AppNavBar activePage="dashboard" />

      {/* Step 3 active, Steps 1 & 2 done */}
      <ProgressStepper currentStep={3} onSkip={() => navigate("/dashboard")} />

      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", paddingBottom: 100 }}>
        <div style={{ maxWidth: 920, margin: "0 auto", padding: "36px 24px 24px" }}>

          {/* Heading */}
          <div className="fade-up" style={{ marginBottom: 8 }}>
            <h1 style={{
              fontSize:     24,
              fontWeight:   800,
              color:        C.textPrimary,
              letterSpacing:"-0.03em",
              margin:       "0 0 8px",
              lineHeight:   1.2,
            }}>
              Upload your sales rep roster
            </h1>
            <p style={{ fontSize: 15, color: C.textSecondary, margin: 0, lineHeight: 1.5 }}>
              Add the field reps who will execute Vision tasks. Each rep is linked to the routes and outlets they serve.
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
            <span style={{ fontSize: 15 }}>💡</span>
            <span style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5 }}>
              Reps are assigned to routes and outlets. When a Vision task is created, it's automatically pushed to reps whose routes include those outlets. You can edit assignments anytime.
            </span>
          </div>

          {/* Method cards */}
          <div className="fade-up" style={{
            display:             "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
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
                    position:   "relative",
                    background: C.card,
                    border:     `1.5px solid ${active ? C.teal : "#1E293B"}`,
                    borderRadius: 14,
                    padding:    "20px 18px 16px",
                    cursor:     "pointer",
                    transition: "all 0.2s ease",
                    boxShadow:  active
                      ? `0 0 0 1px rgba(0,201,167,0.3), 0 8px 24px rgba(0,201,167,0.1)`
                      : "none",
                    userSelect: "none",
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
                  {m.recommended && (
                    <div style={{
                      position: "absolute", top: 12, left: 12,
                      background: "rgba(0,201,167,0.12)",
                      border: `1px solid rgba(0,201,167,0.3)`,
                      borderRadius: 6, padding: "2px 8px",
                      fontSize: 10, fontWeight: 700, color: C.teal,
                      letterSpacing: "0.05em", textTransform: "uppercase",
                    }}>Recommended</div>
                  )}

                  <div style={{
                    position: "absolute", top: 12, right: 12,
                    width: 20, height: 20, borderRadius: "50%",
                    border: `2px solid ${active ? C.teal : C.overlay12}`,
                    background: active ? C.teal : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.2s ease",
                  }}>
                    {active && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke="#001A14" strokeWidth="1.8"
                              strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>

                  <div style={{ marginTop: m.recommended ? 28 : 6, marginBottom: 12 }}>
                    {m.icon(active)}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary, letterSpacing: "-0.02em", marginBottom: 6 }}>
                    {m.title}
                  </div>
                  <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: 1.5, marginBottom: 16, minHeight: 40 }}>
                    {m.desc}
                  </div>

                  {m.key === "upload" && (
                    <button
                      onClick={e => e.stopPropagation()}
                      style={{
                        background: "transparent",
                        border: `1px solid ${active ? "rgba(0,201,167,0.4)" : C.cardBorder}`,
                        borderRadius: 8,
                        color: active ? C.teal : C.textTertiary,
                        fontSize: 12, fontWeight: 600,
                        padding: "6px 13px",
                        cursor: "pointer", fontFamily: "inherit",
                        transition: "all 0.18s", letterSpacing: "-0.01em",
                      }}
                    >
                      Download template ↓
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Dynamic content panel */}
          <div key={method} style={{ minHeight: 200 }}>
            {method === "upload" && <UploadExcelPanel onDataReady={setHasData} />}
            {method === "manual" && <AddManuallyPanel onDataReady={setHasData} />}
            {method === "api"    && <ConnectAPIPanel  onDataReady={setHasData} />}
          </div>
        </div>
      </div>

      {/* Fixed bottom bar */}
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
        <button
          onMouseEnter={() => setHovBack(true)}
          onMouseLeave={() => setHovBack(false)}
          onClick={() => navigate("/onboarding/products")}
          style={{
            background:   hovBack ? C.overlay5 : "transparent",
            border:       `1px solid ${C.cardBorder}`,
            borderRadius: 10,
            color:        C.textSecondary,
            fontSize:     13.5, fontWeight: 600,
            padding:      "10px 22px",
            cursor:       "pointer", fontFamily: "inherit",
            transition:   "all 0.18s", letterSpacing: "-0.01em",
          }}
        >
          ← Back
        </button>

        <button
          onMouseEnter={() => setHovSkip(true)}
          onMouseLeave={() => setHovSkip(false)}
          onClick={() => navigate("/dashboard")}
          style={{
            background: "none", border: "none",
            color: hovSkip ? C.textSecondary : C.textTertiary,
            fontSize: 13, fontWeight: 500,
            cursor: "pointer", fontFamily: "inherit", transition: "color 0.18s",
          }}
        >
          Skip for now
        </button>

        <button
          onMouseEnter={() => setHovContinue(true)}
          onMouseLeave={() => setHovContinue(false)}
          onClick={() => { if (hasData) navigate("/onboarding/product-images"); }}
          disabled={!hasData}
          style={{
            background:   hasData
              ? hovContinue ? "#00DDB8" : C.teal
              : C.overlay6,
            border:       "none",
            borderRadius: 10,
            color:        hasData ? "#001A14" : C.textTertiary,
            fontSize:     13.5, fontWeight: 700,
            padding:      "10px 28px",
            cursor:       hasData ? "pointer" : "default",
            fontFamily:   "inherit", transition: "all 0.18s",
            letterSpacing:"-0.01em",
            display:      "flex", alignItems: "center", gap: 8,
            boxShadow:    hasData && hovContinue ? `0 4px 20px rgba(0,201,167,0.35)` : "none",
          }}
        >
          Continue to Product images →
        </button>
      </div>
    </div>
  );
}
