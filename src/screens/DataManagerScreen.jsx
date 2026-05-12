import { useMemo, useState } from "react";
import AppShell from "../components/AppShell";
import { C } from "../tokens";
import { PRODUCTS, OUTLETS, CATEGORIES, BRANDS } from "../data/seed";

// ═════════════════════════════════════════════════════════════════════════════
// DATA MANAGEMENT SCREEN
// Tab-based: "Product Data" and "Outlet Data" are separate views.
// Clicking any row opens an edit drawer for that record.
// Upload actions live as buttons in the top action bar per tab.
// ═════════════════════════════════════════════════════════════════════════════

const TABS = [
  { key: "products", label: "Product Data",  count: PRODUCTS.length },
  { key: "outlets",  label: "Outlet Data",   count: OUTLETS.length  },
];

export default function DataManagerScreen() {
  const [tab, setTab]               = useState("products");
  const [uploadModal, setUploadModal] = useState(null);   // "product-excel" | "product-images-bulk" | "product-images-single" | "outlet-excel"
  const [editingRecord, setEditingRecord] = useState(null); // { type: "product"|"outlet", data: {...} }

  return (
    <AppShell
      activeItem="data"
      title="Data Management"
      subtitle="Manage your product catalog, images, and outlet network"
    >
      {/* ── Tab bar ──────────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          gap: 0,
          borderBottom: `1px solid ${C.cardBorder}`,
          marginBottom: 20,
        }}
      >
        {TABS.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setEditingRecord(null); }}
              style={{
                padding: "12px 24px",
                background: "transparent",
                border: "none",
                borderBottom: `2.5px solid ${active ? C.teal : "transparent"}`,
                color: active ? C.teal : C.textSecondary,
                fontSize: 14,
                fontWeight: active ? 700 : 500,
                cursor: "pointer",
                marginBottom: -1,
                display: "flex",
                alignItems: "center",
                gap: 8,
                transition: "all 0.15s",
              }}
            >
              {t.label}
              <span
                style={{
                  fontSize: 11,
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: active ? "rgba(0,201,167,0.18)" : C.overlay5,
                  color: active ? C.teal : C.textTertiary,
                  fontWeight: 700,
                }}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Tab content ──────────────────────────────────────────────── */}
      {tab === "products" && (
        <ProductDataTab
          onUpload={setUploadModal}
          onEditRow={(p) => setEditingRecord({ type: "product", data: p })}
        />
      )}
      {tab === "outlets" && (
        <OutletDataTab
          onUpload={setUploadModal}
          onEditRow={(o) => setEditingRecord({ type: "outlet", data: o })}
        />
      )}

      {/* ── Upload modal ─────────────────────────────────────────────── */}
      {uploadModal && (
        <UploadModal type={uploadModal} onClose={() => setUploadModal(null)} />
      )}

      {/* ── Row edit drawer ──────────────────────────────────────────── */}
      {editingRecord && (
        <EditDrawer
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
        />
      )}
    </AppShell>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// PRODUCT DATA TAB
// ═════════════════════════════════════════════════════════════════════════════
function ProductDataTab({ onUpload, onEditRow }) {
  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState(null);

  const rows = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter((p) =>
      `${p.sku} ${p.name} ${p.category} ${p.brand}`.toLowerCase().includes(q)
    );
  }, [query]);

  const cols = "40px 1.2fr 2fr 0.9fr 0.8fr 0.7fr 0.6fr";

  return (
    <>
      {/* Action bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {/* Search */}
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 340 }}>
          <svg
            width="13" height="13" viewBox="0 0 16 16" fill="none"
            style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: C.textTertiary }}
          >
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by SKU, name, category, brand..."
            style={{
              width: "100%",
              padding: "9px 12px 9px 32px",
              borderRadius: 9,
              background: C.overlay3,
              border: `1px solid ${C.cardBorder}`,
              color: C.textPrimary,
              fontSize: 13,
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>

        {/* Upload actions */}
        <div style={{ display: "flex", gap: 8 }}>
          <UploadBtn label="Upload Product Master" accent={C.teal} onClick={() => onUpload("product-excel")} />
          <UploadBtn label="Upload Images (Zip)" accent="#A78BFA" onClick={() => onUpload("product-images-bulk")} />
        </div>
      </div>

      {/* Hint */}
      <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 12 }}>
        Click any row to edit product details or upload its reference image.
      </div>

      {/* Table */}
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 12,
          overflow: "hidden",
          maxHeight: 600,
          overflowY: "auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: cols,
            gap: 10,
            padding: "10px 18px",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            borderBottom: `1px solid ${C.cardBorder}`,
            background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)",
            position: "sticky",
            top: 0,
            zIndex: 1,
          }}
        >
          <div>#</div>
          <div>SKU</div>
          <div>Product</div>
          <div>Category</div>
          <div>Brand</div>
          <div>Priority</div>
          <div>Image</div>
        </div>

        {rows.length === 0 ? (
          <div style={{ padding: "36px 20px", textAlign: "center", color: C.textTertiary, fontSize: 13 }}>
            No products match that search.
          </div>
        ) : (
          rows.map((p, idx) => {
            const isHov = hovered === p.id;
            return (
              <div
                key={p.id}
                onClick={() => onEditRow(p)}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: "grid",
                  gridTemplateColumns: cols,
                  gap: 10,
                  padding: "11px 18px",
                  alignItems: "center",
                  borderBottom: `1px solid ${C.cardBorder}`,
                  cursor: "pointer",
                  background: isHov ? "rgba(0,201,167,0.04)" : "transparent",
                  transition: "background 0.12s",
                }}
              >
                <div style={{ fontSize: 11.5, color: C.textTertiary }}>{idx + 1}</div>
                <div style={{ fontSize: 12, color: C.textSecondary, fontFamily: "monospace" }}>{p.sku}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary }}>{p.name}</div>
                  {p.isNew && (
                    <span style={{ fontSize: 9.5, fontWeight: 700, color: "#34D399", letterSpacing: "0.06em", marginLeft: 0 }}>NEW</span>
                  )}
                </div>
                <div style={{ fontSize: 12.5, color: C.textSecondary }}>{p.category}</div>
                <div style={{ fontSize: 12.5, color: C.textSecondary }}>{p.brand}</div>
                <div>
                  {p.priority ? (
                    <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "rgba(0,201,167,0.14)", color: C.teal, border: `1px solid rgba(0,201,167,0.3)` }}>
                      Priority
                    </span>
                  ) : (
                    <span style={{ fontSize: 12, color: C.textTertiary }}>-</span>
                  )}
                </div>
                <div>
                  <span style={{ fontSize: 10.5, fontWeight: 600, color: C.textTertiary }}>
                    No image
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// OUTLET DATA TAB
// ═════════════════════════════════════════════════════════════════════════════
function OutletDataTab({ onUpload, onEditRow }) {
  const [query, setQuery] = useState("");
  const [hovered, setHovered] = useState(null);

  const rows = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return OUTLETS;
    return OUTLETS.filter((o) =>
      `${o.name} ${o.code} ${o.city} ${o.route} ${o.channel}`.toLowerCase().includes(q)
    );
  }, [query]);

  const cols = "40px 2.2fr 1fr 1fr 1fr 0.7fr 0.6fr";

  return (
    <>
      {/* Action bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 340 }}>
          <svg
            width="13" height="13" viewBox="0 0 16 16" fill="none"
            style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: C.textTertiary }}
          >
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by outlet name, code, city, route..."
            style={{
              width: "100%",
              padding: "9px 12px 9px 32px",
              borderRadius: 9,
              background: C.overlay3,
              border: `1px solid ${C.cardBorder}`,
              color: C.textPrimary,
              fontSize: 13,
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <UploadBtn label="Upload Outlet Excel" accent="#0A84FF" onClick={() => onUpload("outlet-excel")} />
        </div>
      </div>

      <div style={{ fontSize: 12, color: C.textTertiary, marginBottom: 12 }}>
        Click any row to edit outlet details.
      </div>

      {/* Table */}
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 12,
          overflow: "hidden",
          maxHeight: 600,
          overflowY: "auto",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: cols,
            gap: 10,
            padding: "10px 18px",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            borderBottom: `1px solid ${C.cardBorder}`,
            background: "linear-gradient(135deg, #0a3d2f 0%, #0d4a38 100%)",
            position: "sticky",
            top: 0,
            zIndex: 1,
          }}
        >
          <div>#</div>
          <div>Outlet</div>
          <div>Code</div>
          <div>Route</div>
          <div>Channel</div>
          <div>Tier</div>
          <div>Cooler</div>
        </div>

        {rows.length === 0 ? (
          <div style={{ padding: "36px 20px", textAlign: "center", color: C.textTertiary, fontSize: 13 }}>
            No outlets match that search.
          </div>
        ) : (
          rows.map((o, idx) => {
            const isHov = hovered === o.id;
            return (
              <div
                key={o.id}
                onClick={() => onEditRow(o)}
                onMouseEnter={() => setHovered(o.id)}
                onMouseLeave={() => setHovered(null)}
                style={{
                  display: "grid",
                  gridTemplateColumns: cols,
                  gap: 10,
                  padding: "11px 18px",
                  alignItems: "center",
                  borderBottom: `1px solid ${C.cardBorder}`,
                  cursor: "pointer",
                  background: isHov ? "rgba(10,132,255,0.04)" : "transparent",
                  transition: "background 0.12s",
                }}
              >
                <div style={{ fontSize: 11.5, color: C.textTertiary }}>{idx + 1}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {o.name}
                  </div>
                  <div style={{ fontSize: 11, color: C.textTertiary, marginTop: 1 }}>{o.address}</div>
                </div>
                <div style={{ fontSize: 12, color: C.textSecondary, fontFamily: "monospace" }}>{o.code}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{o.route}</div>
                <div style={{ fontSize: 12, color: C.textSecondary }}>{o.channel}</div>
                <div style={{ fontSize: 12, color: C.textSecondary, fontWeight: 600 }}>{o.tier}</div>
                <div style={{ fontSize: 12, color: o.hasCooler ? C.teal : C.textTertiary }}>
                  {o.hasCooler ? "Yes" : "No"}
                </div>
              </div>
            );
          })
        )}
      </div>
    </>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// EDIT DRAWER (opens when a row is clicked)
// ═════════════════════════════════════════════════════════════════════════════
function EditDrawer({ record, onClose }) {
  const { type, data } = record;
  const isProduct = type === "product";

  // Local editable state (cloned from the record)
  const [form, setForm] = useState({ ...data });
  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        justifyContent: "flex-end",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 480,
          maxWidth: "90vw",
          height: "100vh",
          background: C.card,
          borderLeft: `1px solid ${C.cardBorder}`,
          overflowY: "auto",
          padding: "28px 24px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: C.textTertiary, textTransform: "uppercase", marginBottom: 4 }}>
              {isProduct ? "Edit Product" : "Edit Outlet"}
            </div>
            <div style={{ fontSize: 17, fontWeight: 700, color: C.textPrimary }}>
              {isProduct ? data.name : data.name}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8,
              background: C.overlay5,
              border: `1px solid ${C.cardBorder}`,
              color: C.textSecondary, fontSize: 16,
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            x
          </button>
        </div>

        {/* ── Product form ───────────────────────────────────────────── */}
        {isProduct && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
            <FormField label="SKU Code" value={form.sku} onChange={(v) => set("sku", v)} />
            <FormField label="Product Name" value={form.name} onChange={(v) => set("name", v)} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormSelect label="Category" value={form.category} onChange={(v) => set("category", v)} options={CATEGORIES} />
              <FormSelect label="Brand" value={form.brand} onChange={(v) => set("brand", v)} options={BRANDS} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormToggle label="Priority SKU" value={form.priority} onChange={(v) => set("priority", v)} />
              <FormToggle label="New Product" value={form.isNew} onChange={(v) => set("isNew", v)} />
            </div>

            {/* Image upload area */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 8 }}>
                Reference Image
              </div>
              <div
                style={{
                  border: `2px dashed ${C.cardBorder}`,
                  borderRadius: 12,
                  padding: "28px 16px",
                  textAlign: "center",
                  background: C.overlay1,
                  cursor: "pointer",
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ margin: "0 auto 8px", display: "block", opacity: 0.35 }}>
                  <rect x="3" y="3" width="18" height="18" rx="3" stroke={C.textSecondary} strokeWidth="1.5" />
                  <circle cx="8.5" cy="8.5" r="1.5" stroke={C.textSecondary} strokeWidth="1.3" />
                  <path d="M21 15l-5-5-8 8" stroke={C.textSecondary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div style={{ fontSize: 13, fontWeight: 600, color: C.textPrimary, marginBottom: 4 }}>
                  Drop image here or click to browse
                </div>
                <div style={{ fontSize: 11.5, color: C.textTertiary }}>
                  JPG, PNG, or WebP. Used by AI for shelf recognition.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Outlet form ────────────────────────────────────────────── */}
        {!isProduct && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
            <FormField label="Outlet Name" value={form.name} onChange={(v) => set("name", v)} />
            <FormField label="Code" value={form.code} onChange={(v) => set("code", v)} />
            <FormField label="Address" value={form.address} onChange={(v) => set("address", v)} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormField label="City" value={form.city} onChange={(v) => set("city", v)} />
              <FormField label="State" value={form.state} onChange={(v) => set("state", v)} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <FormSelect label="Channel" value={form.channel} onChange={(v) => set("channel", v)} options={["Modern Trade", "General Trade", "Convenience"]} />
              <FormSelect label="Tier" value={form.tier} onChange={(v) => set("tier", v)} options={["Gold", "Silver", "Bronze"]} />
            </div>
            <FormField label="Route / Beat" value={form.route} onChange={(v) => set("route", v)} />
            <FormField label="Territory" value={form.territory} onChange={(v) => set("territory", v)} />
            <FormToggle label="Has Cooler" value={form.hasCooler} onChange={(v) => set("hasCooler", v)} />
          </div>
        )}

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24, paddingTop: 16, borderTop: `1px solid ${C.cardBorder}` }}>
          <button onClick={onClose} style={secondaryBtnStyle}>
            Cancel
          </button>
          <button
            onClick={() => { alert("Changes saved (demo mode)"); onClose(); }}
            style={{
              padding: "10px 20px",
              borderRadius: 10,
              background: C.teal,
              border: "none",
              color: "#001A14",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// FORM HELPERS
// ═════════════════════════════════════════════════════════════════════════════

const fieldInputStyle = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: 9,
  background: C.overlay3,
  border: `1px solid ${C.cardBorder}`,
  color: C.textPrimary,
  fontSize: 13,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

function FormField({ label, value, onChange }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 6 }}>{label}</div>
      <input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={fieldInputStyle}
      />
    </div>
  );
}

function FormSelect({ label, value, onChange, options }) {
  return (
    <div>
      <div style={{ fontSize: 12, fontWeight: 600, color: C.textSecondary, marginBottom: 6 }}>{label}</div>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          ...fieldInputStyle,
          appearance: "none",
          WebkitAppearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236B7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
        }}
      >
        {options.map((o) => (
          <option key={o} value={o} style={{ background: "#1a1f2e" }}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function FormToggle({ label, value, onChange }) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "10px 12px",
        borderRadius: 9,
        background: C.overlay3,
        border: `1px solid ${C.cardBorder}`,
        cursor: "pointer",
      }}
    >
      <span style={{ fontSize: 12.5, fontWeight: 600, color: C.textSecondary }}>{label}</span>
      <div
        style={{
          width: 36,
          height: 20,
          borderRadius: 10,
          background: value ? C.teal : C.cardBorder,
          padding: 2,
          transition: "background 0.15s",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            background: value ? "#001A14" : C.textTertiary,
            transform: value ? "translateX(16px)" : "translateX(0)",
            transition: "transform 0.15s",
          }}
        />
      </div>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// UPLOAD MODAL
// ═════════════════════════════════════════════════════════════════════════════

const UPLOAD_CONFIG = {
  "product-excel": {
    title: "Upload Product Master",
    subtitle: "Import your product catalog from an Excel or CSV file. Existing SKUs will be updated.",
    accept: ".xlsx, .csv",
    templateText: "Download template (.xlsx)",
  },
  "product-images-bulk": {
    title: "Bulk Upload Product Images",
    subtitle: "Upload a .zip file with product images. File names should match SKU codes (e.g. CC-COKE-300.jpg).",
    accept: ".zip",
  },
  "outlet-excel": {
    title: "Upload Outlet Data",
    subtitle: "Import or update your outlet network from a spreadsheet. Existing codes will be updated.",
    accept: ".xlsx, .csv",
    templateText: "Download template (.xlsx)",
  },
};

function UploadModal({ type, onClose }) {
  const config = UPLOAD_CONFIG[type];
  if (!config) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: C.card,
          border: `1px solid ${C.cardBorder}`,
          borderRadius: 16,
          padding: "28px",
          width: "100%",
          maxWidth: 520,
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: C.textPrimary }}>{config.title}</div>
            <div style={{ fontSize: 12.5, color: C.textTertiary, marginTop: 4, lineHeight: 1.5 }}>{config.subtitle}</div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: C.overlay5,
              border: `1px solid ${C.cardBorder}`,
              color: C.textSecondary, fontSize: 14,
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}
          >
            x
          </button>
        </div>

        {/* Drop zone */}
        <div
          style={{
            border: `2px dashed ${C.cardBorder}`,
            borderRadius: 12,
            padding: "44px 20px",
            textAlign: "center",
            background: C.overlay1,
            cursor: "pointer",
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" style={{ margin: "0 auto 12px", display: "block", opacity: 0.35 }}>
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M12 3v12M17 8l-5-5-5 5" stroke={C.textSecondary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.textPrimary, marginBottom: 4 }}>
            Drop your file here or click to browse
          </div>
          <div style={{ fontSize: 12, color: C.textTertiary }}>
            Accepted: {config.accept}
          </div>
        </div>

        {config.templateText && (
          <div style={{ marginTop: 14, textAlign: "center" }}>
            <button
              onClick={() => alert("Template download coming soon")}
              style={{ background: "none", border: "none", color: C.teal, fontSize: 12.5, fontWeight: 600, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 3 }}
            >
              {config.templateText}
            </button>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={secondaryBtnStyle}>Cancel</button>
          <button
            onClick={() => { alert("Upload functionality coming soon"); onClose(); }}
            style={{ padding: "9px 18px", borderRadius: 9, background: C.teal, border: "none", color: "#001A14", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
          >
            Upload
          </button>
        </div>
      </div>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
// SHARED SMALL COMPONENTS
// ═════════════════════════════════════════════════════════════════════════════

function UploadBtn({ label, accent, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 14px",
        borderRadius: 9,
        background: `${accent}12`,
        border: `1px solid ${accent}35`,
        color: accent,
        fontSize: 12.5,
        fontWeight: 700,
        cursor: "pointer",
        transition: "all 0.12s",
        whiteSpace: "nowrap",
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path d="M12 5v14M5 12l7-7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </button>
  );
}

const secondaryBtnStyle = {
  padding: "9px 18px",
  borderRadius: 9,
  background: "transparent",
  border: `1px solid ${C.cardBorder}`,
  color: C.textSecondary,
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};
