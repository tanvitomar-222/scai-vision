import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import { C, KEYFRAMES } from "../tokens";

// ─── Seed data ────────────────────────────────────────────────────────────────
const OUTLETS_INIT = [
  { id:1, name:"Reliance Fresh — Sector 62",  code:"OUT001", address:"B-14, Sector 62, Noida",           city:"Noida",     state:"UP", pincode:"201301", channel:"MT", route:"NCR-Noida",    tier:"gold",   hasCooler:true,  activeTasks:2 },
  { id:2, name:"DMart — Sector 18",            code:"OUT002", address:"Plot 5, Sector 18, Noida",         city:"Noida",     state:"UP", pincode:"201301", channel:"MT", route:"NCR-Noida",    tier:"gold",   hasCooler:true,  activeTasks:2 },
  { id:3, name:"Big Bazaar — City Centre",     code:"OUT003", address:"City Centre Mall, Sector 32",      city:"Noida",     state:"UP", pincode:"201301", channel:"MT", route:"NCR-Gurgaon",  tier:"silver", hasCooler:false, activeTasks:1 },
  { id:4, name:"Spencer's — Sector 45",        code:"OUT004", address:"Spencer's Mall, Sector 45",        city:"Gurgaon",   state:"HR", pincode:"122003", channel:"MT", route:"NCR-Gurgaon",  tier:"silver", hasCooler:true,  activeTasks:3 },
  { id:5, name:"More Supermarket — Vaishali",  code:"OUT005", address:"Vaishali Shopping Complex",        city:"Ghaziabad", state:"UP", pincode:"201012", channel:"GT", route:"NCR-Noida",    tier:"bronze", hasCooler:false, activeTasks:0 },
];
const PRODUCTS_INIT = [
  { id:1, name:"Sprite 250ml Pet",         sku:"SKU-001", brand:"Coca-Cola", category:"Beverages", packSize:"250ml", mrp:20,  images:4, missingSlots:[],                activeTasks:3 },
  { id:2, name:"Lay's Classic Salted 26g", sku:"SKU-002", brand:"PepsiCo",   category:"Snacks",    packSize:"26g",   mrp:10,  images:4, missingSlots:[],                activeTasks:1 },
  { id:3, name:"Amul Butter 100g",         sku:"SKU-003", brand:"Amul",      category:"Dairy",     packSize:"100g",  mrp:56,  images:2, missingSlots:["left","right"],  activeTasks:0 },
  { id:4, name:"Coca-Cola 330ml Can",      sku:"SKU-004", brand:"Coca-Cola", category:"Beverages", packSize:"330ml", mrp:40,  images:0, missingSlots:["front","back","left","right"], activeTasks:2 },
  { id:5, name:"Thums Up 500ml",           sku:"SKU-005", brand:"Coca-Cola", category:"Beverages", packSize:"500ml", mrp:40,  images:4, missingSlots:[],                activeTasks:3 },
];
const ASSETS_INIT = [
  { id:1, name:"HCCB Cooler — C001",       code:"AST-001", type:"cooler",       outlet:"Reliance Fresh — Sector 62", outletCode:"OUT001", location:"Entrance, right side",     status:"active",      linkedTasks:2 },
  { id:2, name:"HCCB Cooler — C002",       code:"AST-002", type:"cooler",       outlet:"DMart — Sector 18",          outletCode:"OUT002", location:"Beverage aisle, end",       status:"active",      linkedTasks:2 },
  { id:3, name:"Pladis Display Rack — D001",code:"AST-003",type:"display_rack",  outlet:"Big Bazaar — City Centre",   outletCode:"OUT003", location:"Snack aisle, eye level",   status:"active",      linkedTasks:1 },
  { id:4, name:"HCCB Cooler — C003",       code:"AST-004", type:"cooler",       outlet:"Spencer's — Sector 45",      outletCode:"OUT004", location:"Checkout area",             status:"maintenance", linkedTasks:1 },
  { id:5, name:"Promo Stand — Summer 2026",code:"AST-005", type:"posm",         outlet:null,                         outletCode:null,     location:"—",                         status:"inactive",    linkedTasks:0 },
];
const ASSET_TYPES = [
  { val:"cooler",       label:"Cooler",        color:C.teal    },
  { val:"display_rack", label:"Display rack",  color:C.warning },
  { val:"posm",         label:"POSM stand",    color:"#34D399" },
  { val:"shelf_rack",   label:"Shelf rack",    color:"#A855F7" },
  { val:"other",        label:"Other",         color:C.textTertiary },
];
const IMG_PRODS = [
  { id:1, name:"Sprite 250ml Pet",          sku:"SKU-001", category:"Beverages" },
  { id:2, name:"Lay's Classic Salted 26g",  sku:"SKU-002", category:"Snacks"    },
  { id:3, name:"Thums Up 500ml",            sku:"SKU-005", category:"Beverages" },
  { id:4, name:"Amul Butter 100g",          sku:"SKU-003", category:"Dairy"     },
  { id:5, name:"Maaza Mango 600ml",         sku:"SKU-006", category:"Beverages" },
  { id:6, name:"Coca-Cola 330ml Can",       sku:"SKU-004", category:"Beverages" },
];
const IMG_SLOTS_INIT = {
  "SKU-001": { front:true,  back:true,  left:true,  right:true  },
  "SKU-002": { front:true,  back:true,  left:true,  right:true  },
  "SKU-005": { front:true,  back:true,  left:true,  right:true  },
  "SKU-003": { front:true,  back:false, left:false, right:false },
  "SKU-006": { front:true,  back:true,  left:false, right:false },
  "SKU-004": { front:false, back:false, left:false, right:false },
};

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function DBIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke={C.teal} strokeWidth="1.8" strokeLinecap="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
      <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>
    </svg>
  );
}

function Toast({ msg, type = "success" }) {
  if (!msg) return null;
  const color = type === "error" ? C.alert : type === "warn" ? C.warning : C.success;
  return (
    <div style={{
      position:"fixed", bottom:24, left:"50%", transform:"translateX(-50%)",
      background:"#1C2A3A", border:`1px solid ${color}40`,
      borderRadius:10, padding:"10px 20px",
      display:"flex", alignItems:"center", gap:9,
      boxShadow:"0 8px 28px rgba(0,0,0,0.45)",
      animation:"fadeInUp 0.22s ease both", zIndex:600, whiteSpace:"nowrap",
    }}>
      <div style={{ width:8, height:8, borderRadius:"50%", background:color, flexShrink:0 }}/>
      <span style={{ fontSize:13, color:C.textPrimary }}>{msg}</span>
    </div>
  );
}

function ImageStatusBadge({ count, total = 4 }) {
  const color = count === total ? C.success : count === 0 ? C.alert : C.warning;
  const label = count === total ? `${count}/${total} ✓` : `${count}/${total}`;
  return (
    <span style={{ fontSize:11, fontWeight:700, padding:"3px 8px", borderRadius:5,
      background:`${color}16`, color, letterSpacing:"0.02em" }}>
      {label}
    </span>
  );
}

function TierDot({ tier }) {
  const cfg = { gold:C.teal, silver:"#94A3B8", bronze:C.warning }[tier] || C.textTertiary;
  return (
    <span style={{ display:"flex", alignItems:"center", gap:6 }}>
      <span style={{ width:8, height:8, borderRadius:"50%", background:cfg, flexShrink:0 }}/>
      <span style={{ fontSize:12, color:cfg, fontWeight:600, textTransform:"capitalize" }}>{tier}</span>
    </span>
  );
}

function ChannelPill({ val }) {
  const cfg = val === "MT"
    ? { bg:"rgba(10,132,255,0.12)", color:"#0A84FF", label:"Modern Trade" }
    : { bg:"rgba(255,181,71,0.12)", color:C.warning, label:"General Trade" };
  return (
    <span style={{ fontSize:10.5, fontWeight:700, padding:"2px 8px", borderRadius:4,
      background:cfg.bg, color:cfg.color }}>
      {cfg.label}
    </span>
  );
}

function AssetTypePill({ val }) {
  const meta = ASSET_TYPES.find(t => t.val === val) || ASSET_TYPES[4];
  return (
    <span style={{ fontSize:10.5, fontWeight:700, padding:"2px 8px", borderRadius:4,
      background:`${meta.color}14`, color:meta.color }}>
      {meta.label}
    </span>
  );
}

function AssetStatusDot({ status }) {
  const cfg = {
    active:      { c:C.success,  label:"Active"           },
    maintenance: { c:C.warning,  label:"Under maintenance" },
    inactive:    { c:C.textTertiary, label:"Inactive"      },
  }[status] || { c:C.textTertiary, label:status };
  return (
    <span style={{ display:"flex", alignItems:"center", gap:6 }}>
      <span style={{ width:8, height:8, borderRadius:"50%", background:cfg.c, flexShrink:0 }}/>
      <span style={{ fontSize:12, color:cfg.c }}>{cfg.label}</span>
    </span>
  );
}

function IconBtn({ title, color, onClick, children }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick} title={title}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background:hov ? `${color}18` : "transparent",
        border:`1px solid ${hov ? color : C.cardBorder}`,
        borderRadius:7, padding:"5px 7px", cursor:"pointer",
        color:hov ? color : C.textTertiary, transition:"all 0.14s",
        display:"flex", alignItems:"center" }}>
      {children}
    </button>
  );
}

function SearchInput({ value, onChange, placeholder, width = 280 }) {
  return (
    <div style={{ position:"relative", flexShrink:0 }}>
      <div style={{ position:"absolute", left:9, top:"50%", transform:"translateY(-50%)", color:C.textTertiary }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
        </svg>
      </div>
      <input value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ width, background:C.overlay4,
          border:`1px solid ${C.cardBorder}`, borderRadius:8,
          color:C.textPrimary, fontSize:12.5, padding:"7px 10px 7px 28px",
          outline:"none", boxSizing:"border-box" }}
        onFocus={e => e.target.style.borderColor = C.teal}
        onBlur={e => e.target.style.borderColor = C.cardBorder}
      />
    </div>
  );
}

function FilterDropdown({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const cur = options.find(o => o.val === value);
  return (
    <div style={{ position:"relative" }} onClick={e => e.stopPropagation()}>
      <button onClick={() => setOpen(!open)}
        style={{ display:"flex", alignItems:"center", gap:5,
          padding:"7px 10px", background:C.card,
          border:`1px solid ${open ? C.teal : C.cardBorder}`,
          borderRadius:8, color:open ? C.teal : C.textSecondary,
          fontSize:12.5, cursor:"pointer", whiteSpace:"nowrap", transition:"all 0.14s" }}>
        <span style={{ color:C.textTertiary, fontSize:11 }}>{label}:</span>
        <span>{cur?.label || "All"}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
          style={{ transform:open?"rotate(180deg)":"none", transition:"transform 0.14s" }}>
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </button>
      {open && (
        <div style={{ position:"absolute", top:"calc(100% + 4px)", left:0,
          background:"#1C2A3A", border:`1px solid ${C.cardBorder}`,
          borderRadius:9, boxShadow:"0 8px 28px rgba(0,0,0,0.45)",
          minWidth:160, zIndex:100, overflow:"hidden", animation:"scaleIn 0.14s ease" }}>
          {options.map(o => (
            <div key={o.val} onClick={() => { onChange(o.val); setOpen(false); }}
              style={{ padding:"8px 13px", fontSize:13,
                color: value === o.val ? C.teal : C.textPrimary,
                background: value === o.val ? "rgba(0,201,167,0.08)" : "transparent",
                cursor:"pointer", transition:"background 0.1s" }}
              onMouseEnter={e => e.currentTarget.style.background = C.overlay5}
              onMouseLeave={e => e.currentTarget.style.background = value === o.val ? "rgba(0,201,167,0.08)" : "transparent"}>
              {o.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OutlineBtn({ label, icon, onClick, teal }) {
  const [hov, setHov] = useState(false);
  return (
    <button onClick={onClick}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display:"flex", alignItems:"center", gap:5,
        padding:"7px 13px", background: teal && hov ? "rgba(0,201,167,0.1)" : "transparent",
        border:`1px solid ${hov ? (teal ? C.teal : C.overlay20) : C.cardBorder}`,
        borderRadius:8, color:hov ? (teal ? C.teal : C.textPrimary) : (teal ? C.textSecondary : C.textTertiary),
        fontSize:12.5, fontWeight:600, cursor:"pointer", transition:"all 0.14s", whiteSpace:"nowrap" }}>
      {icon && <span>{icon}</span>}
      {label}
    </button>
  );
}

const TH = ({ children, w }) => (
  <th style={{ width:w, padding:"10px 12px", textAlign:"left", fontSize:10.5, fontWeight:700,
    color:C.textTertiary, letterSpacing:"0.06em", textTransform:"uppercase",
    borderBottom:`1px solid ${C.cardBorder}`, whiteSpace:"nowrap" }}>
    {children}
  </th>
);
const TD = ({ children, mono, muted }) => (
  <td style={{ padding:"11px 12px", fontSize:12.5,
    color: muted ? C.textTertiary : C.textPrimary,
    fontFamily:mono ? "monospace" : "inherit",
    letterSpacing:mono ? "0.03em" : "normal",
    overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", verticalAlign:"middle" }}>
    {children}
  </td>
);

const inputStyle = {
  width:"100%", background:C.overlay4,
  border:`1px solid ${C.cardBorder}`, borderRadius:7,
  color:C.textPrimary, fontSize:12.5, padding:"6px 9px",
  outline:"none", boxSizing:"border-box",
};

// ─── OUTLETS TAB ──────────────────────────────────────────────────────────────
function OutletsTab({ showToast }) {
  const [outlets,        setOutlets]        = useState(OUTLETS_INIT);
  const [search,         setSearch]         = useState("");
  const [chFilter,       setChFilter]       = useState("all");
  const [routeFilter,    setRouteFilter]    = useState("all");
  const [tierFilter,     setTierFilter]     = useState("all");
  const [editingId,      setEditingId]      = useState(null);
  const [editForm,       setEditForm]       = useState({});
  const [deleteId,       setDeleteId]       = useState(null);
  const [showAdd,        setShowAdd]        = useState(false);
  const [showBulk,       setShowBulk]       = useState(false);
  const [addForm,        setAddForm]        = useState({ name:"", code:"", address:"", city:"", state:"", pincode:"", channel:"MT", route:"NCR-Noida", tier:"silver", hasCooler:false });
  const [aiNote,         setAiNote]         = useState(false);
  const [flashId,        setFlashId]        = useState(null);
  const nextId = useRef(OUTLETS_INIT.length + 1);

  const displayed = useMemo(() => {
    let arr = outlets;
    if (chFilter !== "all")    arr = arr.filter(o => o.channel === chFilter);
    if (routeFilter !== "all") arr = arr.filter(o => o.route === routeFilter);
    if (tierFilter !== "all")  arr = arr.filter(o => o.tier === tierFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(o => o.name.toLowerCase().includes(q) || o.code.toLowerCase().includes(q) || o.address.toLowerCase().includes(q));
    }
    return arr;
  }, [outlets, search, chFilter, routeFilter, tierFilter]);

  const startEdit = (o) => { setEditingId(o.id); setEditForm({ ...o }); setDeleteId(null); };
  const saveEdit  = () => {
    setOutlets(prev => prev.map(o => o.id === editingId ? { ...editForm, id:editingId } : o));
    setEditingId(null);
    showToast("Outlet updated successfully.");
  };

  const toggleCooler = (id) => {
    setOutlets(prev => prev.map(o => o.id === id ? { ...o, hasCooler:!o.hasCooler } : o));
    showToast("Outlet updated");
  };

  const confirmDelete = (id) => {
    setOutlets(prev => prev.filter(o => o.id !== id));
    setDeleteId(null);
    showToast("Outlet deleted. Active tasks updated.", "warn");
  };

  const handleAdd = () => {
    if (!addForm.name.trim()) return;
    const newO = { ...addForm, id:nextId.current++, activeTasks:0 };
    setOutlets(prev => [newO, ...prev]);
    setShowAdd(false);
    setFlashId(newO.id);
    setTimeout(() => setFlashId(null), 1400);
    setAiNote(true);
    setTimeout(() => setAiNote(false), 4000);
    showToast("Outlet added successfully.");
  };

  const ef = (k,v) => setEditForm(f => ({ ...f, [k]:v }));
  const af = (k,v) => setAddForm(f => ({ ...f, [k]:v }));

  const ROUTE_OPTS = [
    { val:"all", label:"All routes" }, { val:"NCR-Noida", label:"NCR-Noida" },
    { val:"NCR-Gurgaon", label:"NCR-Gurgaon" }, { val:"NCR-Faridabad", label:"NCR-Faridabad" },
  ];

  return (
    <div onClick={() => {}}>
      {/* Action bar */}
      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom:14 }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search outlets by name, code, or route..." width={300} />
        <FilterDropdown label="Channel" value={chFilter} onChange={setChFilter}
          options={[{val:"all",label:"All"},{val:"MT",label:"Modern Trade"},{val:"GT",label:"General Trade"},{val:"Convenience",label:"Convenience"}]} />
        <FilterDropdown label="Route" value={routeFilter} onChange={setRouteFilter} options={ROUTE_OPTS} />
        <FilterDropdown label="Tier" value={tierFilter} onChange={setTierFilter}
          options={[{val:"all",label:"All"},{val:"gold",label:"Gold"},{val:"silver",label:"Silver"},{val:"bronze",label:"Bronze"}]} />
        <div style={{ flex:1 }}/>
        <OutlineBtn label="＋ Add outlet" teal onClick={() => { setShowAdd(!showAdd); setShowBulk(false); }} />
        <OutlineBtn label="Bulk upload ↑" onClick={() => { setShowBulk(!showBulk); setShowAdd(false); }} />
        <OutlineBtn label="Export ↓" onClick={() => showToast("Export started")} />
      </div>

      {/* Add outlet slide-down */}
      {showAdd && (
        <div style={{ background:"rgba(0,201,167,0.04)", border:`1px solid rgba(0,201,167,0.2)`,
          borderRadius:12, padding:"18px 18px 14px", marginBottom:14,
          animation:"slideDown 0.25s cubic-bezier(.22,1,.36,1) both" }}>
          <div style={{ fontSize:13.5, fontWeight:700, color:C.teal, marginBottom:14, display:"flex", alignItems:"center", gap:7 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.teal} strokeWidth="2.2" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
            Add outlet
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:10, marginBottom:10 }}>
            {[["Outlet name","name","text"],["Outlet code","code","text"],["City","city","text"],["State","state","text"]].map(([lbl,key,type]) => (
              <div key={key}>
                <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>{lbl}</div>
                <input value={addForm[key]} onChange={e => af(key, e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder} />
              </div>
            ))}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:10, marginBottom:14 }}>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Address</div>
              <input value={addForm.address} onChange={e => af("address", e.target.value)} style={inputStyle}
                onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder} />
            </div>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Channel</div>
              <select value={addForm.channel} onChange={e => af("channel", e.target.value)}
                style={{ ...inputStyle, cursor:"pointer" }}>
                <option value="MT">Modern Trade</option><option value="GT">General Trade</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Tier</div>
              <select value={addForm.tier} onChange={e => af("tier", e.target.value)}
                style={{ ...inputStyle, cursor:"pointer" }}>
                <option value="gold">Gold</option><option value="silver">Silver</option><option value="bronze">Bronze</option>
              </select>
            </div>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Has cooler</div>
              <select value={String(addForm.hasCooler)} onChange={e => af("hasCooler", e.target.value === "true")}
                style={{ ...inputStyle, cursor:"pointer" }}>
                <option value="true">Yes</option><option value="false">No</option>
              </select>
            </div>
          </div>
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
            <OutlineBtn label="Cancel" onClick={() => setShowAdd(false)} />
            <button onClick={handleAdd} style={{ padding:"7px 18px", background:C.teal, border:"none",
              borderRadius:8, color:"#000", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              Add outlet
            </button>
          </div>
        </div>
      )}

      {/* AI note */}
      {aiNote && (
        <div style={{ padding:"8px 14px", background:"rgba(0,201,167,0.08)", border:`1px solid rgba(0,201,167,0.22)`,
          borderRadius:8, marginBottom:10, fontSize:12.5, color:C.teal,
          animation:"fadeInUp 0.2s ease both", display:"flex", alignItems:"center", gap:7 }}>
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 1l1.5 4.5L14 7l-4.5 1.5L8 13l-1.5-4.5L2 7l4.5-1.5L8 1z" stroke={C.teal} strokeWidth="1.4" strokeLinejoin="round"/></svg>
          This outlet matches 3 active task filters — it will automatically be included.
        </div>
      )}

      {/* Bulk upload slide-down */}
      {showBulk && (
        <div style={{ background:C.overlay2, border:`1px dashed ${C.cardBorder}`,
          borderRadius:12, padding:"18px", marginBottom:14, textAlign:"center",
          animation:"slideDown 0.25s cubic-bezier(.22,1,.36,1) both" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={C.textTertiary} strokeWidth="1.5" strokeLinecap="round">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          <div style={{ fontSize:14, fontWeight:700, color:C.textPrimary, marginTop:8, marginBottom:5 }}>Drop Excel file here or click to browse</div>
          <div style={{ fontSize:12.5, color:C.textTertiary, maxWidth:480, margin:"0 auto 12px" }}>
            Upload an updated Excel file. New outlets will be added, existing outlets (matched by outlet code) will be updated. No outlets will be deleted through bulk upload.
          </div>
          <button onClick={() => showToast("Download started")} style={{ background:"transparent", border:"none", color:C.teal, fontSize:13, cursor:"pointer", textDecoration:"underline" }}>
            ↓ Download current data as template
          </button>
          <div style={{ display:"flex", gap:8, justifyContent:"center", marginTop:12 }}>
            <OutlineBtn label="Cancel" onClick={() => setShowBulk(false)} />
            <OutlineBtn label="Upload file" teal onClick={() => { setShowBulk(false); showToast("File uploaded — processing 142 records"); }} />
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", tableLayout:"fixed" }}>
          <thead>
            <tr>
              <TH w="2%"><input type="checkbox" style={{ accentColor:C.teal }}/></TH>
              <TH w="22%">Outlet name ↕</TH>
              <TH w="8%">Code</TH>
              <TH w="10%">Channel</TH>
              <TH w="11%">Route</TH>
              <TH w="8%">Tier</TH>
              <TH w="8%">Has cooler</TH>
              <TH w="8%">Tasks</TH>
              <TH w="13%">Actions</TH>
            </tr>
          </thead>
          <tbody>
            {displayed.map((o, i) => {
              const isEditing = editingId === o.id;
              const isDeleting = deleteId === o.id;
              const isFlash = flashId === o.id;
              return [
                <tr key={o.id} style={{
                  borderBottom: isDeleting ? "none" : `1px solid ${C.cardBorder}`,
                  background: isFlash ? "rgba(0,201,167,0.1)" : isEditing ? "rgba(0,201,167,0.04)" : "transparent",
                  transition:"background 0.5s",
                }}>
                  <TD><input type="checkbox" style={{ accentColor:C.teal }}/></TD>
                  <TD>
                    {isEditing
                      ? <input value={editForm.name} onChange={e => ef("name",e.target.value)} style={inputStyle}
                          onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder}/>
                      : <div>
                          <div style={{ fontWeight:700, color:C.textPrimary, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{o.name}</div>
                          <div style={{ fontSize:11, color:C.textTertiary, marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{o.address}</div>
                        </div>
                    }
                  </TD>
                  <TD mono>{isEditing
                    ? <input value={editForm.code} onChange={e => ef("code",e.target.value)} style={{ ...inputStyle, width:80, fontFamily:"monospace" }}
                        onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder}/>
                    : <span style={{ color:C.textTertiary }}>{o.code}</span>
                  }</TD>
                  <TD>{isEditing
                    ? <select value={editForm.channel} onChange={e => ef("channel",e.target.value)} style={{ ...inputStyle, width:100 }}>
                        <option>MT</option><option>GT</option>
                      </select>
                    : <ChannelPill val={o.channel}/>
                  }</TD>
                  <TD muted>{isEditing
                    ? <input value={editForm.route} onChange={e => ef("route",e.target.value)} style={inputStyle}
                        onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder}/>
                    : o.route
                  }</TD>
                  <TD>{isEditing
                    ? <select value={editForm.tier} onChange={e => ef("tier",e.target.value)} style={{ ...inputStyle, width:90 }}>
                        <option value="gold">Gold</option><option value="silver">Silver</option><option value="bronze">Bronze</option>
                      </select>
                    : <TierDot tier={o.tier}/>
                  }</TD>
                  <TD>
                    <button onClick={() => toggleCooler(o.id)}
                      style={{ padding:"3px 10px", borderRadius:20, fontSize:11.5, fontWeight:700,
                        background: o.hasCooler ? "rgba(0,228,160,0.14)" : C.overlay5,
                        border:`1px solid ${o.hasCooler ? C.success : C.cardBorder}`,
                        color: o.hasCooler ? C.success : C.textTertiary, cursor:"pointer", transition:"all 0.15s" }}>
                      {o.hasCooler ? "Yes" : "No"}
                    </button>
                  </TD>
                  <TD>
                    {o.activeTasks > 0
                      ? <span style={{ color:C.teal, fontSize:12.5, cursor:"pointer", textDecoration:"underline" }}>{o.activeTasks} tasks</span>
                      : <span style={{ color:C.textTertiary, fontSize:12 }}>—</span>
                    }
                  </TD>
                  <TD>
                    {isEditing
                      ? <div style={{ display:"flex", gap:5 }}>
                          <button onClick={saveEdit} style={{ padding:"4px 12px", background:C.teal, border:"none", borderRadius:6, color:"#000", fontSize:11.5, fontWeight:700, cursor:"pointer" }}>Save</button>
                          <button onClick={() => setEditingId(null)} style={{ padding:"4px 10px", background:"transparent", border:`1px solid ${C.cardBorder}`, borderRadius:6, color:C.textSecondary, fontSize:11.5, cursor:"pointer" }}>Cancel</button>
                        </div>
                      : <div style={{ display:"flex", gap:5 }}>
                          <IconBtn title="Edit outlet" color={C.teal} onClick={() => { startEdit(o); setDeleteId(null); }}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </IconBtn>
                          <IconBtn title="Delete outlet" color={C.alert} onClick={() => { setDeleteId(deleteId === o.id ? null : o.id); setEditingId(null); }}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/><path d="M10,11v6M14,11v6"/></svg>
                          </IconBtn>
                        </div>
                    }
                  </TD>
                </tr>,
                isDeleting && (
                  <tr key={`del-${o.id}`}>
                    <td colSpan={9} style={{ padding:0 }}>
                      <div style={{ borderLeft:`3px solid ${C.alert}`, background:"rgba(255,92,92,0.05)",
                        padding:"12px 16px", animation:"slideDown 0.2s ease both" }}>
                        <div style={{ fontSize:14, fontWeight:700, color:C.alert, marginBottom:8 }}>
                          ⚠ Are you sure you want to delete {o.name}?
                        </div>
                        {o.activeTasks > 0 && (
                          <div style={{ fontSize:12.5, color:C.warning, marginBottom:5 }}>
                            This outlet is part of {o.activeTasks} active Vision {o.activeTasks===1?"task":"tasks"}. Removing it will exclude it from active task targeting.
                          </div>
                        )}
                        <div style={{ fontSize:12.5, color:C.textTertiary, marginBottom:12 }}>
                          Historical data for this outlet will be preserved and archived.
                        </div>
                        <div style={{ display:"flex", gap:8 }}>
                          <button onClick={() => setDeleteId(null)}
                            style={{ padding:"6px 14px", background:"transparent", border:`1px solid ${C.cardBorder}`,
                              borderRadius:7, color:C.textSecondary, fontSize:12.5, cursor:"pointer" }}>
                            Cancel
                          </button>
                          <button onClick={() => confirmDelete(o.id)}
                            style={{ padding:"6px 14px", background:C.alert, border:"none",
                              borderRadius:7, color:"#fff", fontSize:12.5, fontWeight:700, cursor:"pointer" }}>
                            Delete outlet
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              ];
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12, color:C.textTertiary, fontSize:12.5 }}>
        <span>Showing 1–{displayed.length} of 142 outlets</span>
        <div style={{ display:"flex", gap:4 }}>
          {[1,2,3,"...",15].map((p,i) => (
            <button key={i} style={{ width:28, height:28, borderRadius:5, background: p===1?"rgba(0,201,167,0.12)":"transparent",
              border:`1px solid ${p===1 ? C.teal : C.cardBorder}`, color:p===1?C.teal:C.textTertiary,
              fontSize:12, cursor:"pointer" }}>{p}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCTS TAB ─────────────────────────────────────────────────────────────
function ProductsTab({ showToast, onNavigateToImages }) {
  const [products,     setProducts]     = useState(PRODUCTS_INIT);
  const [search,       setSearch]       = useState("");
  const [catFilter,    setCatFilter]    = useState("all");
  const [brandFilter,  setBrandFilter]  = useState("all");
  const [imgFilter,    setImgFilter]    = useState("all");
  const [deleteId,     setDeleteId]     = useState(null);
  const [deleteChecked,setDeleteChecked]= useState(false);

  const displayed = useMemo(() => {
    let arr = products;
    if (catFilter !== "all")   arr = arr.filter(p => p.category === catFilter);
    if (brandFilter !== "all") arr = arr.filter(p => p.brand === brandFilter);
    if (imgFilter === "complete") arr = arr.filter(p => p.images === 4);
    if (imgFilter === "partial")  arr = arr.filter(p => p.images > 0 && p.images < 4);
    if (imgFilter === "none")     arr = arr.filter(p => p.images === 0);
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    return arr;
  }, [products, search, catFilter, brandFilter, imgFilter]);

  const startDelete = (id) => { setDeleteId(id); setDeleteChecked(false); };
  const confirmDelete = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setDeleteId(null);
    showToast("Product and all images deleted permanently.", "error");
  };

  return (
    <div>
      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom:14 }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by product name, SKU code, or brand..." width={300} />
        <FilterDropdown label="Category" value={catFilter} onChange={setCatFilter}
          options={[{val:"all",label:"All"},{val:"Beverages",label:"Beverages"},{val:"Snacks",label:"Snacks"},{val:"Dairy",label:"Dairy"},{val:"Personal care",label:"Personal care"},{val:"Home care",label:"Home care"}]}/>
        <FilterDropdown label="Brand" value={brandFilter} onChange={setBrandFilter}
          options={[{val:"all",label:"All"},{val:"Coca-Cola",label:"Coca-Cola"},{val:"PepsiCo",label:"PepsiCo"},{val:"Amul",label:"Amul"}]}/>
        <FilterDropdown label="Images" value={imgFilter} onChange={setImgFilter}
          options={[{val:"all",label:"All"},{val:"complete",label:"Complete 4/4"},{val:"partial",label:"Partial"},{val:"none",label:"No images"}]}/>
        <div style={{ flex:1 }}/>
        <OutlineBtn label="＋ Add product" teal onClick={() => showToast("Product form coming soon")}/>
        <OutlineBtn label="Bulk upload ↑" onClick={() => showToast("Bulk upload coming soon")}/>
        <OutlineBtn label="Export ↓" onClick={() => showToast("Export started")}/>
      </div>

      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", tableLayout:"fixed" }}>
          <thead>
            <tr>
              <TH w="2%"><input type="checkbox" style={{ accentColor:C.teal }}/></TH>
              <TH w="20%">Product name ↕</TH>
              <TH w="9%">SKU code</TH>
              <TH w="10%">Brand</TH>
              <TH w="10%">Category</TH>
              <TH w="7%">Pack</TH>
              <TH w="6%">MRP</TH>
              <TH w="9%">Images</TH>
              <TH w="9%">In tasks</TH>
              <TH w="18%">Actions</TH>
            </tr>
          </thead>
          <tbody>
            {displayed.map((p, i) => {
              const isDeleting = deleteId === p.id;
              const problemRow = p.images === 0 && p.activeTasks > 0;
              return [
                <tr key={p.id} style={{
                  borderBottom: isDeleting ? "none" : `1px solid ${C.cardBorder}`,
                  borderLeft: problemRow ? `3px solid rgba(255,92,92,0.5)` : "3px solid transparent",
                  background:"transparent",
                }}>
                  <TD><input type="checkbox" style={{ accentColor:C.teal }}/></TD>
                  <TD><span style={{ fontWeight:600, color:C.textPrimary }}>{p.name}</span></TD>
                  <TD mono><span style={{ color:C.teal, fontSize:11.5 }}>{p.sku}</span></TD>
                  <TD muted>{p.brand}</TD>
                  <TD>
                    <span style={{ fontSize:11, padding:"2px 7px", borderRadius:4,
                      background:C.overlay5, color:C.textSecondary }}>
                      {p.category}
                    </span>
                  </TD>
                  <TD muted>{p.packSize}</TD>
                  <TD><span style={{ fontWeight:600 }}>₹{p.mrp}</span></TD>
                  <TD>
                    <div>
                      <ImageStatusBadge count={p.images}/>
                      {p.missingSlots?.length > 0 && (
                        <div style={{ fontSize:10, color:C.textTertiary, marginTop:2 }}>
                          Missing: {p.missingSlots.join(", ")}
                        </div>
                      )}
                    </div>
                  </TD>
                  <TD>
                    <span style={{ color: p.images === 0 && p.activeTasks > 0 ? C.warning : p.activeTasks > 0 ? C.teal : C.textTertiary,
                      fontSize:12.5, cursor: p.activeTasks>0?"pointer":"default",
                      textDecoration: p.activeTasks>0?"underline":"none" }}>
                      {p.activeTasks > 0 ? `${p.activeTasks} task${p.activeTasks>1?"s":""}` : "—"}
                    </span>
                  </TD>
                  <TD>
                    <div style={{ display:"flex", gap:5, alignItems:"center" }}>
                      <IconBtn title="Edit" color={C.teal} onClick={() => showToast(`Editing ${p.name}`)}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </IconBtn>
                      <IconBtn title="Delete" color={C.alert} onClick={() => startDelete(p.id)}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/></svg>
                      </IconBtn>
                      {p.images < 4 && (
                        <button onClick={() => onNavigateToImages(p.sku)}
                          style={{ background:"transparent", border:"none", color:C.teal, fontSize:12, cursor:"pointer",
                            textDecoration:"underline", padding:0, fontWeight:600 }}>
                          Upload images
                        </button>
                      )}
                    </div>
                  </TD>
                </tr>,
                isDeleting && (
                  <tr key={`del-${p.id}`}>
                    <td colSpan={10} style={{ padding:0 }}>
                      <div style={{ borderLeft:`3px solid ${C.alert}`, background:"rgba(255,92,92,0.07)",
                        padding:"14px 16px", animation:"slideDown 0.2s ease both" }}>
                        <div style={{ fontSize:14, fontWeight:700, color:C.alert, marginBottom:10 }}>
                          ⚠ Deleting {p.name} ({p.sku}) will:
                        </div>
                        <div style={{ display:"flex", flexDirection:"column", gap:5, marginBottom:12 }}>
                          <div style={{ fontSize:12.5, color:C.alert }}>⬛ Permanently delete all {p.images} product images associated with this SKU</div>
                          <div style={{ fontSize:12.5, color:C.alert }}>⬛ Remove this product's embedding from the AI detection model</div>
                          <div style={{ fontSize:12.5, color:C.alert }}>⬛ This product will no longer be detected in any current or future Vision task</div>
                          {p.activeTasks > 0 && (
                            <div style={{ fontSize:12.5, color:C.warning }}>⚠ This SKU is currently being detected in {p.activeTasks} active task{p.activeTasks>1?"s":""}. Detection accuracy will decrease.</div>
                          )}
                        </div>
                        <label style={{ display:"flex", alignItems:"flex-start", gap:8, cursor:"pointer", marginBottom:12 }}>
                          <input type="checkbox" checked={deleteChecked} onChange={e => setDeleteChecked(e.target.checked)}
                            style={{ marginTop:2, accentColor:C.alert, flexShrink:0 }}/>
                          <span style={{ fontSize:12.5, color:C.textSecondary }}>
                            I understand that all images and detection data for this SKU will be permanently removed.
                          </span>
                        </label>
                        <div style={{ display:"flex", gap:8 }}>
                          <button onClick={() => setDeleteId(null)}
                            style={{ padding:"6px 14px", background:"transparent", border:`1px solid ${C.cardBorder}`,
                              borderRadius:7, color:C.textSecondary, fontSize:12.5, cursor:"pointer" }}>Cancel</button>
                          <button onClick={() => deleteChecked && confirmDelete(p.id)} disabled={!deleteChecked}
                            style={{ padding:"6px 18px", background: deleteChecked ? C.alert : "rgba(255,92,92,0.25)",
                              border:"none", borderRadius:7, color: deleteChecked ? "#fff" : C.overlay30,
                              fontSize:12.5, fontWeight:700, cursor: deleteChecked ? "pointer" : "not-allowed" }}>
                            Delete product and all images
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              ];
            })}
          </tbody>
        </table>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12, color:C.textTertiary, fontSize:12.5 }}>
        <span>Showing 1–{displayed.length} of 87 products</span>
        <div style={{ display:"flex", gap:4 }}>
          {[1,2,3,"...",9].map((p,i) => (
            <button key={i} style={{ width:28, height:28, borderRadius:5, background: p===1?"rgba(0,201,167,0.12)":"transparent",
              border:`1px solid ${p===1 ? C.teal : C.cardBorder}`, color:p===1?C.teal:C.textTertiary, fontSize:12, cursor:"pointer" }}>{p}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ASSETS TAB ───────────────────────────────────────────────────────────────
function AssetsTab({ showToast }) {
  const [assets,     setAssets]    = useState(ASSETS_INIT);
  const [search,     setSearch]    = useState("");
  const [typeFilter, setTypeFilter]= useState("all");
  const [statFilter, setStatFilter]= useState("all");
  const [deleteId,   setDeleteId]  = useState(null);
  const [showAdd,    setShowAdd]   = useState(false);
  const [addForm,    setAddForm]   = useState({ name:"", code:"AST-006", type:"cooler", outlet:"", location:"", status:"active", brand:"", notes:"" });
  const nextId = useRef(ASSETS_INIT.length + 1);

  const displayed = useMemo(() => {
    let arr = assets;
    if (typeFilter !== "all") arr = arr.filter(a => a.type === typeFilter);
    if (statFilter !== "all") arr = arr.filter(a => a.status === statFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(a => a.name.toLowerCase().includes(q) || a.code.toLowerCase().includes(q) || (a.outlet||"").toLowerCase().includes(q));
    }
    return arr;
  }, [assets, search, typeFilter, statFilter]);

  const af = (k,v) => setAddForm(f => ({ ...f, [k]:v }));

  const handleAdd = () => {
    if (!addForm.name.trim()) return;
    const newA = { ...addForm, id:nextId.current++, outletCode: null };
    setAssets(prev => [newA, ...prev]);
    setShowAdd(false);
    showToast("Asset added successfully.");
  };

  const confirmDelete = (id) => {
    setAssets(prev => prev.filter(a => a.id !== id));
    setDeleteId(null);
    showToast("Asset removed.", "warn");
  };

  return (
    <div>
      <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap", marginBottom:14 }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by asset name, code, or outlet..." width={280}/>
        <FilterDropdown label="Asset type" value={typeFilter} onChange={setTypeFilter}
          options={[{val:"all",label:"All"},{val:"cooler",label:"Cooler"},{val:"display_rack",label:"Display fridge"},{val:"posm",label:"POSM stand"},{val:"shelf_rack",label:"Shelf rack"},{val:"other",label:"Other"}]}/>
        <FilterDropdown label="Status" value={statFilter} onChange={setStatFilter}
          options={[{val:"all",label:"All"},{val:"active",label:"Active"},{val:"inactive",label:"Inactive"},{val:"maintenance",label:"Under maintenance"}]}/>
        <div style={{ flex:1 }}/>
        <OutlineBtn label="＋ Add asset" teal onClick={() => setShowAdd(!showAdd)}/>
        <OutlineBtn label="Bulk upload ↑" onClick={() => showToast("Bulk upload coming soon")}/>
        <OutlineBtn label="Export ↓" onClick={() => showToast("Export started")}/>
      </div>

      {showAdd && (
        <div style={{ background:"rgba(0,201,167,0.04)", border:`1px solid rgba(0,201,167,0.2)`,
          borderRadius:12, padding:"18px 18px 14px", marginBottom:14,
          animation:"slideDown 0.25s cubic-bezier(.22,1,.36,1) both" }}>
          <div style={{ fontSize:13.5, fontWeight:700, color:C.teal, marginBottom:14 }}>＋ Add asset</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:10, marginBottom:10 }}>
            {[["Asset name","name"],["Asset code","code"],["Brand","brand"],["Location in store","location"]].map(([lbl,key]) => (
              <div key={key}>
                <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>{lbl}</div>
                <input value={addForm[key]} onChange={e => af(key, e.target.value)} style={inputStyle}
                  onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder}/>
              </div>
            ))}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:10, marginBottom:10 }}>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Asset type</div>
              <select value={addForm.type} onChange={e => af("type",e.target.value)} style={{ ...inputStyle, cursor:"pointer" }}>
                {ASSET_TYPES.map(t => <option key={t.val} value={t.val}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Map to outlet</div>
              <input value={addForm.outlet} onChange={e => af("outlet",e.target.value)}
                placeholder="Search outlet..." style={inputStyle}
                onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder}/>
            </div>
            <div>
              <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Status</div>
              <select value={addForm.status} onChange={e => af("status",e.target.value)} style={{ ...inputStyle, cursor:"pointer" }}>
                <option value="active">Active</option><option value="inactive">Inactive</option><option value="maintenance">Under maintenance</option>
              </select>
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <div style={{ fontSize:11, color:C.textTertiary, fontWeight:600, marginBottom:4 }}>Notes (optional)</div>
            <textarea value={addForm.notes} onChange={e => af("notes",e.target.value)} rows={2}
              style={{ ...inputStyle, resize:"none", lineHeight:1.5 }}
              onFocus={e => e.target.style.borderColor=C.teal} onBlur={e => e.target.style.borderColor=C.cardBorder}/>
          </div>
          <div style={{ display:"flex", gap:8, justifyContent:"flex-end" }}>
            <OutlineBtn label="Cancel" onClick={() => setShowAdd(false)}/>
            <button onClick={handleAdd} style={{ padding:"7px 18px", background:C.teal, border:"none",
              borderRadius:8, color:"#000", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              Add asset
            </button>
          </div>
        </div>
      )}

      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", tableLayout:"fixed" }}>
          <thead>
            <tr>
              <TH w="2%"><input type="checkbox" style={{ accentColor:C.teal }}/></TH>
              <TH w="20%">Asset name</TH>
              <TH w="9%">Code</TH>
              <TH w="11%">Type</TH>
              <TH w="18%">Mapped outlet</TH>
              <TH w="13%">Location in store</TH>
              <TH w="12%">Status</TH>
              <TH w="8%">Tasks</TH>
              <TH w="7%">Actions</TH>
            </tr>
          </thead>
          <tbody>
            {displayed.map((a, i) => {
              const isDeleting = deleteId === a.id;
              return [
                <tr key={a.id} style={{ borderBottom: isDeleting ? "none" : `1px solid ${C.cardBorder}` }}>
                  <TD><input type="checkbox" style={{ accentColor:C.teal }}/></TD>
                  <TD><span style={{ fontWeight:600, color:C.textPrimary }}>{a.name}</span></TD>
                  <TD mono><span style={{ color:C.textTertiary, fontSize:11.5 }}>{a.code}</span></TD>
                  <TD><AssetTypePill val={a.type}/></TD>
                  <TD>
                    {a.outlet
                      ? <span style={{ color:C.teal, fontSize:12, cursor:"pointer", textDecoration:"underline" }}>{a.outlet}</span>
                      : <span style={{ color:C.alert, fontStyle:"italic", fontSize:12 }}>Not mapped</span>
                    }
                    {!a.outlet && (
                      <button onClick={() => showToast("Outlet mapping form coming soon")}
                        style={{ background:"transparent", border:"none", color:C.teal, fontSize:11.5, cursor:"pointer", textDecoration:"underline", padding:"0 0 0 8px", fontWeight:600 }}>
                        Map to outlet
                      </button>
                    )}
                  </TD>
                  <TD muted><span style={{ fontSize:12 }}>{a.location}</span></TD>
                  <TD><AssetStatusDot status={a.status}/></TD>
                  <TD>
                    {a.linkedTasks > 0
                      ? <span style={{ color: a.status === "maintenance" ? C.warning : C.teal, fontSize:12.5, cursor:"pointer" }}>
                          {a.linkedTasks} task{a.linkedTasks>1?"s":""}
                          {a.status === "maintenance" ? " (paused)" : ""}
                        </span>
                      : <span style={{ color:C.textTertiary }}>—</span>
                    }
                  </TD>
                  <TD>
                    <div style={{ display:"flex", gap:5 }}>
                      <IconBtn title="Edit" color={C.teal} onClick={() => showToast(`Editing ${a.name}`)}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </IconBtn>
                      <IconBtn title="Delete" color={C.alert} onClick={() => setDeleteId(deleteId===a.id ? null : a.id)}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14H6L5,6"/></svg>
                      </IconBtn>
                    </div>
                  </TD>
                </tr>,
                isDeleting && (
                  <tr key={`del-${a.id}`}>
                    <td colSpan={9} style={{ padding:0 }}>
                      <div style={{ borderLeft:`3px solid ${C.alert}`, background:"rgba(255,92,92,0.05)",
                        padding:"12px 16px", animation:"slideDown 0.2s ease both" }}>
                        <div style={{ fontSize:14, fontWeight:700, color:C.alert, marginBottom:8 }}>
                          ⚠ Delete {a.name}?
                        </div>
                        {a.linkedTasks > 0 && (
                          <div style={{ fontSize:12.5, color:C.warning, marginBottom:8 }}>
                            This asset is linked to {a.linkedTasks} active Vision task{a.linkedTasks>1?"s":""}. Deleting it will remove this asset from task targeting.
                          </div>
                        )}
                        <div style={{ display:"flex", gap:8 }}>
                          <button onClick={() => setDeleteId(null)}
                            style={{ padding:"6px 14px", background:"transparent", border:`1px solid ${C.cardBorder}`,
                              borderRadius:7, color:C.textSecondary, fontSize:12.5, cursor:"pointer" }}>Cancel</button>
                          <button onClick={() => confirmDelete(a.id)}
                            style={{ padding:"6px 14px", background:C.alert, border:"none",
                              borderRadius:7, color:"#fff", fontSize:12.5, fontWeight:700, cursor:"pointer" }}>
                            Delete asset
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              ];
            })}
          </tbody>
        </table>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12, color:C.textTertiary, fontSize:12.5 }}>
        <span>Showing 1–{displayed.length} of 34 assets</span>
        <div style={{ display:"flex", gap:4 }}>
          {[1,2,3,4].map(p => (
            <button key={p} style={{ width:28, height:28, borderRadius:5, background: p===1?"rgba(0,201,167,0.12)":"transparent",
              border:`1px solid ${p===1 ? C.teal : C.cardBorder}`, color:p===1?C.teal:C.textTertiary, fontSize:12, cursor:"pointer" }}>{p}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT IMAGES TAB ───────────────────────────────────────────────────────
const SLOT_LABELS = ["front","back","left","right"];

function ProductImagesTab({ showToast, initialSku }) {
  const [slots,           setSlots]           = useState(IMG_SLOTS_INIT);
  const [viewMode,        setViewMode]        = useState("grid");
  const [search,          setSearch]          = useState("");
  const [statusFilter,    setStatusFilter]    = useState(initialSku ? "partial" : "all");
  const [onlyIncomplete,  setOnlyIncomplete]  = useState(false);
  const [hovSlot,         setHovSlot]         = useState(null);   // { sku, side }
  const [deleteSlot,      setDeleteSlot]      = useState(null);   // { sku, side }
  const [deleteAllId,     setDeleteAllId]     = useState(null);
  const [deleteAllChecked,setDeleteAllChecked]= useState(false);
  const [replacingSlot,   setReplacingSlot]   = useState(null);   // { sku, side }
  const [highlightSku,    setHighlightSku]    = useState(initialSku || null);

  useEffect(() => {
    if (initialSku) {
      setHighlightSku(initialSku);
      setTimeout(() => setHighlightSku(null), 3000);
    }
  }, [initialSku]);

  const countFor = (sku) => Object.values(slots[sku] || {}).filter(Boolean).length;
  const totalComplete = useMemo(() => IMG_PRODS.filter(p => countFor(p.sku) === 4).length, [slots]);
  const totalPartial  = useMemo(() => IMG_PRODS.filter(p => { const c = countFor(p.sku); return c > 0 && c < 4; }).length, [slots]);
  const totalMissing  = useMemo(() => IMG_PRODS.filter(p => countFor(p.sku) === 0).length, [slots]);
  const coverage      = useMemo(() => Math.round((IMG_PRODS.reduce((s,p) => s + countFor(p.sku), 0)) / (IMG_PRODS.length * 4) * 100), [slots]);

  const filtered = useMemo(() => {
    let arr = IMG_PRODS;
    if (onlyIncomplete || statusFilter === "partial") arr = arr.filter(p => { const c = countFor(p.sku); return c > 0 && c < 4; });
    else if (statusFilter === "complete") arr = arr.filter(p => countFor(p.sku) === 4);
    else if (statusFilter === "missing")  arr = arr.filter(p => countFor(p.sku) === 0);
    if (search.trim()) { const q = search.toLowerCase(); arr = arr.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)); }
    return arr;
  }, [slots, statusFilter, onlyIncomplete, search]);

  const toggleSlot = (sku, side) => {
    setSlots(prev => ({ ...prev, [sku]: { ...prev[sku], [side]: true } }));
    showToast(`Image uploaded for ${sku} (${side}). Re-embedding in progress.`);
  };
  const deleteSlotFn = (sku, side) => {
    setSlots(prev => ({ ...prev, [sku]: { ...prev[sku], [side]: false } }));
    setDeleteSlot(null);
    showToast(`Image deleted for ${sku} (${side}).`, "warn");
  };
  const deleteAllFn = (sku) => {
    setSlots(prev => ({ ...prev, [sku]: { front:false, back:false, left:false, right:false } }));
    setDeleteAllId(null); setDeleteAllChecked(false);
    showToast(`All images deleted for ${sku}.`, "error");
  };
  const replaceSlot = (sku, side) => {
    setReplacingSlot({ sku, side });
    setTimeout(() => {
      setSlots(prev => ({ ...prev, [sku]: { ...prev[sku], [side]: true } }));
      setReplacingSlot(null);
      showToast(`Image replaced for ${sku} (${side} side). Re-embedding in progress — detection updates in 2–3 min.`);
    }, 1200);
  };

  return (
    <div>
      {/* Stats cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12, marginBottom:16 }}>
        {[
          { label:"Total SKUs",          val:IMG_PRODS.length, color:C.textPrimary,    border:C.cardBorder },
          { label:`Complete (4/4)`,      val:totalComplete,    color:C.success,        border:`${C.success}30` },
          { label:`Partial (1–3 images)`,val:totalPartial,     color:C.warning,        border:`${C.warning}30` },
          { label:`Missing (0 images)`,  val:totalMissing,     color:C.alert,          border:`${C.alert}30`,  pulse:true },
        ].map(s => (
          <div key={s.label} style={{
            background:C.card, border:`1px solid ${s.border}`, borderRadius:12, padding:"14px 16px",
            animation: s.pulse && totalMissing > 0 ? "missingPulse 2s ease-in-out infinite" : "none",
          }}>
            <div style={{ fontSize:22, fontWeight:800, color:s.color, letterSpacing:"-0.04em" }}>{s.val}</div>
            <div style={{ fontSize:11.5, color:C.textTertiary, marginTop:3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Coverage bar */}
      <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, padding:"14px 16px", marginBottom:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
          <span style={{ fontSize:13, fontWeight:600, color:C.textSecondary }}>Overall image coverage: <span style={{ color:C.teal, fontWeight:800 }}>{coverage}%</span></span>
          <button onClick={() => { setOnlyIncomplete(!onlyIncomplete); setStatusFilter("all"); }}
            style={{ background:"transparent", border:"none", color:C.teal, fontSize:12.5, cursor:"pointer", textDecoration:"underline" }}>
            {onlyIncomplete ? "Show all products" : "Show only incomplete"}
          </button>
        </div>
        <div style={{ height:8, borderRadius:4, background:C.overlay6, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${coverage}%`, background:C.teal, borderRadius:4, transition:"width 0.4s ease" }}/>
        </div>
        <div style={{ fontSize:12, color:C.textTertiary, marginTop:6 }}>
          Upload images for {IMG_PRODS.length - totalComplete} remaining SKUs to maximize detection accuracy.
        </div>
      </div>

      {/* Filter bar */}
      <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:16 }}>
        <SearchInput value={search} onChange={setSearch} placeholder="Search by product name or SKU..." width={240}/>
        <FilterDropdown label="Status" value={statusFilter} onChange={v => { setStatusFilter(v); setOnlyIncomplete(false); }}
          options={[{val:"all",label:"All"},{val:"complete",label:"Complete"},{val:"partial",label:"Partial"},{val:"missing",label:"Missing"}]}/>
        <FilterDropdown label="Category" value="all" onChange={() => {}}
          options={[{val:"all",label:"All"},{val:"Beverages",label:"Beverages"},{val:"Snacks",label:"Snacks"},{val:"Dairy",label:"Dairy"}]}/>
        <div style={{ flex:1 }}/>
        <OutlineBtn label="Bulk upload ZIP ↑" teal onClick={() => showToast("ZIP upload coming soon")}/>
        <button
          onClick={() => showToast("AI image search starting — 15 products with missing images found")}
          style={{
            display:"flex", alignItems:"center", gap:6,
            background:"linear-gradient(135deg,rgba(0,201,167,0.18),rgba(0,201,167,0.08))",
            border:`1.5px solid rgba(0,201,167,0.45)`,
            borderRadius:9, color:"#00C9A7",
            fontSize:12.5, fontWeight:700, padding:"7px 14px",
            cursor:"pointer", fontFamily:"inherit", transition:"all 0.18s",
            boxShadow:"0 0 14px rgba(0,201,167,0.1)",
          }}
          onMouseEnter={e => { e.currentTarget.style.background="rgba(0,201,167,0.2)"; e.currentTarget.style.boxShadow="0 0 20px rgba(0,201,167,0.18)"; }}
          onMouseLeave={e => { e.currentTarget.style.background="linear-gradient(135deg,rgba(0,201,167,0.18),rgba(0,201,167,0.08))"; e.currentTarget.style.boxShadow="0 0 14px rgba(0,201,167,0.1)"; }}
        >
          <span style={{ fontSize:13 }}>✦</span>
          AI auto-find missing images
        </button>
        {/* View toggle */}
        <div style={{ display:"flex", border:`1px solid ${C.cardBorder}`, borderRadius:8, overflow:"hidden" }}>
          {["grid","list"].map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)}
              style={{ padding:"6px 10px", background: viewMode===mode ? "rgba(0,201,167,0.1)" : "transparent",
                border:"none", cursor:"pointer", color: viewMode===mode ? C.teal : C.textTertiary, transition:"all 0.14s" }}>
              {mode === "grid"
                ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              }
            </button>
          ))}
        </div>
      </div>

      {viewMode === "grid" ? (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:16 }}>
          {filtered.map(p => {
            const cnt     = countFor(p.sku);
            const slotMap = slots[p.sku] || {};
            const isMissing = cnt === 0;
            const isHighlight = highlightSku === p.sku;
            const isDeleteAll = deleteAllId === p.sku;
            return (
              <div key={p.id} style={{
                background:C.card,
                border:`1px solid ${isMissing ? "rgba(255,92,92,0.3)" : isHighlight ? C.teal : C.cardBorder}`,
                borderRadius:12, overflow:"hidden",
                boxShadow: isHighlight ? `0 0 0 2px ${C.teal}, 0 0 20px rgba(0,201,167,0.2)` : "none",
                animation: isHighlight ? "highlightPulse 1.2s ease-out" : "none",
                transition:"border-color 0.2s, box-shadow 0.2s",
              }}>
                {/* Card header */}
                <div style={{ padding:"12px 14px 10px", borderBottom:`1px solid ${C.cardBorder}`,
                  display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                  <div>
                    <div style={{ fontSize:13.5, fontWeight:700, color:C.textPrimary, lineHeight:1.3 }}>{p.name}</div>
                    <div style={{ fontSize:11, fontFamily:"monospace", color:C.teal, marginTop:3 }}>{p.sku}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <ImageStatusBadge count={cnt}/>
                    {/* 3-dot menu */}
                    <div style={{ position:"relative" }}>
                      <button onClick={() => {}}
                        style={{ background:"transparent", border:"none", color:C.textTertiary, cursor:"pointer", padding:"2px 4px" }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Image slots 2×2 */}
                <div style={{ padding:"12px 14px 8px" }}>
                  {isMissing && (
                    <div style={{ fontSize:11, color:C.alert, marginBottom:8, display:"flex", alignItems:"center", gap:5 }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.alert} strokeWidth="2.2" strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                      This product cannot be detected without images
                    </div>
                  )}
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                    {SLOT_LABELS.map(side => {
                      const filled   = slotMap[side];
                      const isHov    = hovSlot?.sku===p.sku && hovSlot?.side===side;
                      const isDel    = deleteSlot?.sku===p.sku && deleteSlot?.side===side;
                      const isReplace= replacingSlot?.sku===p.sku && replacingSlot?.side===side;
                      return (
                        <div key={side}>
                          <div style={{ fontSize:9.5, color:C.textTertiary, fontWeight:600, letterSpacing:"0.05em", textTransform:"uppercase", marginBottom:3 }}>{side}</div>
                          <div
                            onMouseEnter={() => setHovSlot({ sku:p.sku, side })}
                            onMouseLeave={() => setHovSlot(null)}
                            onClick={() => !filled && toggleSlot(p.sku, side)}
                            style={{
                              height:80, borderRadius:8, position:"relative", overflow:"hidden", cursor: filled ? "default" : "pointer",
                              background: filled ? (isReplace ? "rgba(255,181,71,0.15)" : "rgba(0,201,167,0.12)") : "transparent",
                              border: filled
                                ? `1px solid ${isReplace ? C.warning : "rgba(0,201,167,0.3)"}`
                                : `1px dashed ${C.subtleBorder}`,
                              display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column",
                              transition:"all 0.15s",
                              animation: !filled && cnt > 0 ? "emptyPulse 2.5s ease-in-out infinite" : "none",
                            }}>
                            {filled ? (
                              <>
                                {isReplace
                                  ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.warning} strokeWidth="1.8" strokeLinecap="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0115-6.7L21 8"/><path d="M3 22v-6h6"/><path d="M21 12a9 9 0 01-15 6.7L3 16"/></svg>
                                  : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.teal} strokeWidth="2" strokeLinecap="round"><path d="M20 6L9 17l-5-5"/></svg>
                                }
                                <span style={{ fontSize:9, color:isReplace ? C.warning : C.teal, marginTop:3 }}>
                                  {isReplace ? "Replacing..." : "Uploaded"}
                                </span>
                                {/* Hover actions */}
                                {isHov && !isReplace && (
                                  <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.6)",
                                    display:"flex", gap:4, alignItems:"center", justifyContent:"center",
                                    animation:"fadeIn 0.15s ease" }}>
                                    <button onClick={e => { e.stopPropagation(); replaceSlot(p.sku, side); }}
                                      style={{ fontSize:10.5, fontWeight:700, color:C.teal, background:"transparent", border:`1px solid ${C.teal}`,
                                        borderRadius:5, padding:"3px 8px", cursor:"pointer" }}>Replace</button>
                                    <button onClick={e => { e.stopPropagation(); setDeleteSlot({ sku:p.sku, side }); }}
                                      style={{ fontSize:10.5, fontWeight:700, color:C.alert, background:"transparent", border:`1px solid ${C.alert}`,
                                        borderRadius:5, padding:"3px 8px", cursor:"pointer" }}>Delete</button>
                                  </div>
                                )}
                              </>
                            ) : (
                              <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.textTertiary} strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>
                                <span style={{ fontSize:9.5, color:C.textTertiary, marginTop:3 }}>Upload</span>
                              </>
                            )}
                          </div>
                          {/* Per-slot delete confirm */}
                          {isDel && (
                            <div style={{ marginTop:4, padding:"6px 8px", background:"rgba(255,92,92,0.08)",
                              border:`1px solid rgba(255,92,92,0.25)`, borderRadius:6, fontSize:10.5 }}>
                              <div style={{ color:C.warning, marginBottom:4 }}>Delete this image? SKU becomes {countFor(p.sku)-1}/4.</div>
                              <div style={{ display:"flex", gap:4 }}>
                                <button onClick={() => setDeleteSlot(null)} style={{ fontSize:10, padding:"2px 7px", background:"transparent",
                                  border:`1px solid ${C.cardBorder}`, borderRadius:4, color:C.textTertiary, cursor:"pointer" }}>Cancel</button>
                                <button onClick={() => deleteSlotFn(p.sku, side)} style={{ fontSize:10, padding:"2px 7px", background:C.alert,
                                  border:"none", borderRadius:4, color:"#fff", fontWeight:700, cursor:"pointer" }}>Delete</button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Card action row */}
                <div style={{ padding:"8px 14px 12px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  {cnt < 4
                    ? <button onClick={() => SLOT_LABELS.filter(s => !slotMap[s]).forEach(s => toggleSlot(p.sku, s))}
                        style={{ background:"transparent", border:"none", color:C.teal, fontSize:12, cursor:"pointer",
                          textDecoration:"underline", padding:0, fontWeight:600 }}>
                        Upload all {4-cnt}
                      </button>
                    : <button onClick={() => showToast("Downloading images...")}
                        style={{ background:"transparent", border:"none", color:C.textTertiary, fontSize:12, cursor:"pointer",
                          textDecoration:"underline", padding:0 }}>
                        Replace all
                      </button>
                  }
                  <button onClick={() => { setDeleteAllId(p.sku); setDeleteAllChecked(false); }}
                    style={{ background:"transparent", border:"none", color:C.alert, fontSize:11.5, cursor:"pointer",
                      textDecoration:"underline", padding:0 }}>
                    Delete all
                  </button>
                </div>

                {/* Delete all confirm */}
                {isDeleteAll && (
                  <div style={{ margin:"0 12px 12px", borderLeft:`3px solid ${C.alert}`,
                    background:"rgba(255,92,92,0.07)", padding:"10px 12px", borderRadius:"0 8px 8px 0",
                    animation:"slideDown 0.18s ease both" }}>
                    <div style={{ fontSize:13, fontWeight:700, color:C.alert, marginBottom:8 }}>
                      ⚠ Delete ALL images for {p.name}?
                    </div>
                    <div style={{ fontSize:11.5, color:C.alert, marginBottom:3 }}>• Remove all 4 reference images permanently</div>
                    <div style={{ fontSize:11.5, fontWeight:700, color:C.alert, marginBottom:3 }}>• Delete the AI embedding — this product will become UNDETECTABLE</div>
                    <div style={{ fontSize:11.5, color:C.warning, marginBottom:10 }}>• Active tasks detecting this product will show reduced accuracy</div>
                    <label style={{ display:"flex", gap:7, alignItems:"flex-start", cursor:"pointer", marginBottom:10 }}>
                      <input type="checkbox" checked={deleteAllChecked} onChange={e => setDeleteAllChecked(e.target.checked)}
                        style={{ marginTop:2, accentColor:C.alert, flexShrink:0 }}/>
                      <span style={{ fontSize:11, color:C.textSecondary }}>
                        I understand this product will not be detected until new images are uploaded
                      </span>
                    </label>
                    <div style={{ display:"flex", gap:6 }}>
                      <button onClick={() => setDeleteAllId(null)}
                        style={{ padding:"5px 12px", background:"transparent", border:`1px solid ${C.cardBorder}`,
                          borderRadius:6, color:C.textSecondary, fontSize:12, cursor:"pointer" }}>Cancel</button>
                      <button onClick={() => deleteAllChecked && deleteAllFn(p.sku)} disabled={!deleteAllChecked}
                        style={{ padding:"5px 12px", background: deleteAllChecked ? C.alert : "rgba(255,92,92,0.25)",
                          border:"none", borderRadius:6, color: deleteAllChecked ? "#fff" : C.overlay30,
                          fontSize:12, fontWeight:700, cursor: deleteAllChecked ? "pointer" : "not-allowed" }}>
                        Delete all images
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* List view */
        <div style={{ background:C.card, border:`1px solid ${C.cardBorder}`, borderRadius:12, overflow:"hidden" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", tableLayout:"fixed" }}>
            <thead>
              <tr>
                <TH w="22%">Product</TH>
                <TH w="9%">SKU</TH>
                <TH w="10%">Category</TH>
                <TH w="8%">Front</TH>
                <TH w="8%">Back</TH>
                <TH w="8%">Left</TH>
                <TH w="8%">Right</TH>
                <TH w="10%">Status</TH>
                <TH w="17%">Actions</TH>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => {
                const slotMap = slots[p.sku] || {};
                const cnt = countFor(p.sku);
                return (
                  <tr key={p.id} style={{ borderBottom: i < filtered.length-1 ? `1px solid ${C.cardBorder}` : "none" }}>
                    <TD><span style={{ fontWeight:600 }}>{p.name}</span></TD>
                    <td style={{ padding:"10px 12px", fontFamily:"monospace", fontSize:11.5, color:C.teal }}>{p.sku}</td>
                    <TD muted>{p.category}</TD>
                    {SLOT_LABELS.map(side => (
                      <td key={side} style={{ padding:"10px 12px", textAlign:"center" }}>
                        {slotMap[side]
                          ? <span style={{ color:C.success, fontSize:14, fontWeight:700 }}>✓</span>
                          : <span style={{ color:C.alert, fontSize:14 }}>—</span>
                        }
                      </td>
                    ))}
                    <TD><ImageStatusBadge count={cnt}/></TD>
                    <TD>
                      <div style={{ display:"flex", gap:5 }}>
                        {cnt < 4 && (
                          <button onClick={() => showToast(`Upload modal for ${p.sku}`)}
                            style={{ fontSize:11.5, color:C.teal, background:"transparent", border:"none", cursor:"pointer", textDecoration:"underline", padding:0 }}>
                            Upload missing
                          </button>
                        )}
                        <button onClick={() => { setDeleteAllId(p.sku); setDeleteAllChecked(false); }}
                          style={{ fontSize:11.5, color:C.alert, background:"transparent", border:"none", cursor:"pointer", textDecoration:"underline", padding:0 }}>
                          Delete all
                        </button>
                      </div>
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── MAIN DATA MANAGER ────────────────────────────────────────────────────────
const DM_TABS = [
  { key:"products",       label:"Products",      count:"87"  },
  { key:"assets",         label:"Assets",        count:"34"  },
  { key:"product-images", label:"Product images",countFrac:true },
];

export default function DataManager() {
  const [activeTab,   setActiveTab]   = useState("products");
  const [toastMsg,    setToastMsg]    = useState(null);
  const [toastType,   setToastType]   = useState("success");
  const [selectedSku, setSelectedSku] = useState(null);

  const showToast = useCallback((msg, type = "success") => {
    setToastMsg(msg); setToastType(type);
    setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const handleNavigateToImages = useCallback((sku) => {
    setSelectedSku(sku);
    setActiveTab("product-images");
  }, []);

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      <style>{`
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity:0; transform:scale(0.94); }
          to   { opacity:1; transform:scale(1); }
        }
        @keyframes missingPulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(255,92,92,0); }
          50%      { box-shadow: 0 0 0 4px rgba(255,92,92,0.18); }
        }
        @keyframes emptyPulse {
          0%,100% { border-color: ${C.subtleBorder}; }
          50%      { border-color: rgba(255,181,71,0.4); }
        }
        @keyframes highlightPulse {
          0%   { box-shadow: 0 0 0 0 rgba(0,201,167,0); }
          30%  { box-shadow: 0 0 0 4px rgba(0,201,167,0.35), 0 0 32px rgba(0,201,167,0.18); }
          100% { box-shadow: 0 0 0 2px ${C.teal}, 0 0 20px rgba(0,201,167,0.15); }
        }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes fadeInUp {
          from { opacity:0; transform:translateY(6px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
          <DBIcon/>
          <h2 style={{ fontSize:24, fontWeight:800, color:C.textPrimary, margin:0, letterSpacing:"-0.03em" }}>
            Data manager
          </h2>
        </div>
        <p style={{ fontSize:15, color:C.textSecondary, margin:0, lineHeight:1.5 }}>
          Manage your outlet network, product catalog, assets, and product images. Changes here affect all active and future Vision tasks.
        </p>
      </div>

      {/* Tab bar */}
      <div style={{ display:"flex", borderBottom:`1px solid ${C.cardBorder}`, marginBottom:20, flexShrink:0 }}>
        {DM_TABS.map(tab => {
          const isActive = activeTab === tab.key;
          return (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              style={{ padding:"10px 20px", background:"transparent", border:"none",
                borderBottom:`2px solid ${isActive ? C.teal : "transparent"}`,
                color: isActive ? C.teal : C.textTertiary,
                fontSize:13.5, fontWeight:600, cursor:"pointer",
                display:"flex", alignItems:"center", gap:7,
                transition:"all 0.15s", marginBottom:-1 }}>
              {tab.label}
              {tab.countFrac ? (
                <span style={{ fontSize:11, fontWeight:700, padding:"1px 6px", borderRadius:4,
                  background: isActive ? "rgba(0,201,167,0.18)" : C.overlay6 }}>
                  <span style={{ color:C.teal }}>72</span>
                  <span style={{ color: isActive ? "rgba(0,201,167,0.6)" : C.textTertiary }}>/ 87</span>
                </span>
              ) : (
                <span style={{ fontSize:11, fontWeight:700, padding:"1px 6px", borderRadius:4,
                  background: isActive ? "rgba(0,201,167,0.18)" : C.overlay6,
                  color: isActive ? C.teal : C.textTertiary }}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div style={{ flex:1, overflowY:"auto" }}>
        {activeTab === "products"        && <ProductsTab showToast={showToast} onNavigateToImages={handleNavigateToImages} />}
        {activeTab === "assets"          && <AssetsTab showToast={showToast} />}
        {activeTab === "product-images"  && <ProductImagesTab showToast={showToast} initialSku={selectedSku} />}
      </div>

      <Toast msg={toastMsg} type={toastType} />
    </div>
  );
}
