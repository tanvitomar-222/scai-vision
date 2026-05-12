# SCAI Vision Engine — Project Context & Instructions

> **Purpose of this file:** This is the single source of truth for the SCAI Vision Engine project. Feed this file to any AI assistant at the start of a session to restore full context instantly. Update this file after every confirmed screen/feature change.
>
> **Last updated after:** OutletAuditDetail screen built + MockCoolerImage redesigned to proper SVG cooler illustration.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Product name** | SCAI Vision Engine |
| **Short name** | scai-vision |
| **Project path** | `Vision/scai-vision/` |
| **Dev server** | `http://localhost:5173` |
| **Stack** | React 18, React Router v6, Vite |
| **Styling** | 100% inline JS styles — NO CSS modules, NO Tailwind, NO styled-components |
| **Icons** | All SVGs drawn inline — NO icon library |
| **State** | Local `useState` / `useEffect` / `useRef` only — NO Redux, NO Zustand |

---

## 2. What This Product Is

SCAI Vision Engine is a **SaaS field sales audit (SFA) + AI merchandising intelligence platform** for FMCG brands (primary reference brand: HCCB — Hindustan Coca-Cola Beverages).

The platform has two core pillars:

**1. SFA (Sales Force Automation):** Onboarding and managing outlets, products, and sales reps. Field reps visit outlets, check in via mobile, and submit audit data.

**2. AI Vision Engine:** After a field rep captures cooler/shelf photos, the AI model analyses the images and produces a purity audit — detecting matched products, foreign/competitor products, missing planogram SKUs, facing count, barcode scans, and a purity score.

The primary use case demonstrated in the app is a **"Cooler Purity Audit"** for the NCR (National Capital Region) territory, ensuring HCCB coolers contain only authorised HCCB products.

---

## 3. Design System

### 3.1 Token File — `src/tokens.js`

```js
export const C = {
  bg:            "#0A0F1A",   // page background (deep navy)
  card:          "#111827",   // card background
  cardBorder:    "#1E293B",   // default card border
  elevated:      "#1C3460",   // elevated surface (unused so far)
  teal:          "#00C9A7",   // primary accent — success, active, AI
  blue:          "#0A84FF",   // secondary accent — Modern Trade, info
  success:       "#00E4A0",   // success green (slightly brighter than teal)
  warning:       "#FFB547",   // amber — warnings, missing products
  alert:         "#FF5C5C",   // red — violations, critical, foreign products
  textPrimary:   "#FFFFFF",
  textSecondary: "#8B95A8",
  textTertiary:  "#4A6584",
  subtleBorder:  "#2A3A52",
};
```

`KEYFRAMES` is a CSS string exported from `tokens.js`. Every screen injects it via a `<style>` tag. It includes: `fadeInUp`, `fadeInRight`, `fadeIn`, `scaleIn`, `float`, `pulseDot`, `checkPop`, `cardSelect`, `gradientShift`, `gridPulse`, `spin`, `countUp`, and utility classes `.fade-up`, `.fade-right`, `.fade-in`, `.scale-in`, `.float-card`, `.bg-grid`.

### 3.2 Visual Language

- **Dark navy** base (`#0A0F1A`) with card surfaces at `#111827`
- **Teal** (`#00C9A7`) is the primary brand colour — used for AI elements, success states, active steps, CTAs
- All components use `border-radius: 12–14px` for cards, `8–10px` for chips/pills
- Font: `'Inter', system-ui, sans-serif` throughout — no custom font import
- Monospace font (`"SF Mono", "Fira Code", monospace`) for IDs, barcodes, code-like values
- Animations: subtle `fadeInUp` on section entry with staggered `animationDelay`
- Hover effects: `translateY(-2px)` + faint `box-shadow` increase on cards

---

## 4. Shared Components

### `src/components/AppNavBar.jsx`
Top navigation bar. Props: `activePage` (string). Contains:
- Left: SCAI logo
- Centre: tab group — Dashboard / My Tasks / Analytics
- Right: bell notification icon + user avatar (Rahul Singh / Admin)

### `src/components/Sidebar.jsx`
Left sidebar with icon navigation. Props: `activePage`.

### `src/components/NavBar.jsx`
Alternate/legacy navbar — used on landing/auth screens only.

---

## 5. Screen Inventory & Routes

```
/                          → LandingPage.jsx
/select-product            → ProductSelection.jsx
/onboarding/outlets        → OutletOnboarding.jsx        (SFA wizard step 1)
/onboarding/products       → ProductOnboarding.jsx       (SFA wizard step 2)
/onboarding/sales-reps     → SalesRepOnboarding.jsx      (SFA wizard step 3)
/onboarding/product-images → ProductImageOnboarding.jsx  (SFA wizard step 4)
/dashboard                 → Dashboard.jsx
/task/:id                  → TaskDetail.jsx
/outlets                   → OutletsList.jsx
/outlets/:outletId         → OutletAuditDetail.jsx
```

---

## 6. Screen-by-Screen Details

### Screen 1 — LandingPage (`/`)
Entry point. Marketing/auth landing. Uses `NavBar` (not `AppNavBar`). CTA navigates to `/select-product`.

---

### Screen 2 — ProductSelection (`/select-product`)
User selects which product suite to activate: **SFA** or others.

**Key behaviour:**
- Selecting **SFA** → navigates to `/onboarding/outlets` (with `state: { product: "sfa" }`)
- Selecting anything else → navigates to `/dashboard`
- 600ms loading delay on continue (simulated)

---

### Screens 2A–2D — SFA Onboarding Wizard

All four screens share a consistent structure:
- **ProgressStepper** at the top: 4 steps, connected by lines, state = done (teal checkmark) / active (teal ring + label) / future (grey)
- **3 method cards**: Upload file / Add manually / Connect via API
- **Bottom bar**: Back button | Skip for now | Continue button

#### Screen 2A — OutletOnboarding (`/onboarding/outlets`)
- Step 1 active
- Upload: drag-drop → simulate → success shows `outlets_master.xlsx`, 142 outlets, preview table (Reliance Fresh, DMart, Agarwal)
- Manual: 8-row form with cooler toggle, shelf category pills
- API: platform dropdown (Salescode SFA, SAP, Oracle, Custom REST)
- Back → `/select-product`, Skip → `/dashboard`, Continue → `/onboarding/products`

#### Screen 2B — ProductOnboarding (`/onboarding/products`)
- Step 2 active, Step 1 done (checkmark)
- Template fields: Product name, Product code, SKU/Barcode, Brand, Category, MRP (required); Sub-category, Pack size, UOM, Planogram, Is active (optional)
- Upload success: "87 products imported" — preview (Sprite, Lay's, Amul)
- Back → `/onboarding/outlets`, Continue → `/onboarding/sales-reps`

#### Screen 2C — SalesRepOnboarding (`/onboarding/sales-reps`)
- Step 3 active, Steps 1 & 2 done
- Fields: Rep name, Employee ID, Email, Phone, Route/Beat, Role (required); Manager, Territory, SFA login ID, Reporting area, Is active (optional)
- Upload success: "56 sales reps imported" — preview with avatar initials + coloured role badges
- `Initials` component: generates avatar with colour derived from `charCodeAt` hashing
- Route pills: NCR-Noida-01/02, NCR-Gurgaon-01/02, Mumbai-West/East, Bangalore-North, Hyderabad-Central
- Back → `/onboarding/products`, Continue → `/onboarding/product-images`

#### Screen 2D — ProductImageOnboarding (`/onboarding/product-images`)
- Step 4 active, ALL connector lines teal (not just up to active — this is intentional)
- **HeroBanner**: teal left border, `EyeIcon` SVG, "This step powers your AI" + "Final step" badge, accuracy meter (0% → 83% after upload)
- **RequirementsCard**: 4 guidelines with green check circles, collapsible example with `ProductSilhouette` SVG (bottle at 4 angles)
- Two methods: "Bulk upload via ZIP" (recommended) and "Upload per product"
- **BulkZipPanel**: Drop zone with faint eye watermark, progress bar simulation, results grid (72 complete / 11 partial / 4 missing), `ProductGridCard` with F/B/L/R angle slots
- **PerProductPanel**: Product selector dropdown (6 products), 4 image slot squares, "Fill demo images" action, progress across 87 SKUs
- **CelebrationModal**: blurred overlay, glowing teal checkmark, 🎉, "Onboarding complete!", 4-stat grid (142 outlets / 87 products / 56 reps / 72 images), full-width "Go to Dashboard" button
- Skip text: "Skip for now — you can upload images later from the product catalogue" (descriptive)
- Continue CTA: "✦ Complete onboarding →" (font-weight 800, larger)
- Back → `/onboarding/sales-reps`

---

### Screen 3 — Dashboard (`/dashboard`)
Main app home. Uses `AppNavBar` + `Sidebar`.

Contains:
- 6 metric cards (Total outlets 342, Completed 321, In progress 14, Pending 7, Avg purity 96.2%, Violations 23)
- SVG line chart (14-day purity trend, Mar 10–23, values 45%→94%)
- Donut chart (Completed/In progress/Pending segments)
- Route breakdown table (NCR Noida / Gurgaon / Delhi East / Delhi West)
- Violations table (5 rows with Critical/Warning pills)

---

### Screen 4 — TaskDetail (`/task/:id`)
Detail view for a specific task (e.g. "Cooler Purity Audit — NCR").

Breadcrumb: My Tasks → task name

Contains:
- Task header with status, date range, territory
- Same 6 metric cards as dashboard (task-scoped data)
- Line chart showing task-specific trend
- Violations table
- Route progress table
- "View all outlets" button → navigates to `/outlets`

---

### Screen 5 — OutletsList (`/outlets`)
Full paginated table of all outlets under a task.

Breadcrumb: My Tasks → Cooler Purity Audit — NCR → All Outlets

**Table columns:** Outlet name+address | Channel | Route | Rep Assigned | Status | Performed At | Purity Score | Violations | Actions

**Filters:** Status / Route / Channel / Rep / Purity (dropdown panel)
**Sort:** clicking column headers
**Pagination:** 29 pages (342 total outlets, 12 shown)

**Status configs:**
- Completed → `C.success` (teal-green)
- In progress → `C.blue`
- Pending → `C.warning`
- Overdue → `C.alert`

**Row click** → navigates to `/outlets/:outletId`
**Eye icon click** (completed rows) → also navigates to `/outlets/:outletId`

**ALL_OUTLETS data (12 shown):**
1. Reliance Fresh — Sector 62 | Modern Trade | NCR — Noida | Amit Sharma | Completed | Mar 22, 10:32 AM | purity: 98 | violations: 0
2. DMart — Sector 18 | Modern Trade | NCR — Noida | Amit Sharma | Completed | Mar 22, 11:45 AM | purity: 87 | violations: 2
3. Big Bazaar — City Centre | Modern Trade | NCR — Noida | Priya Verma | In progress
4. Agarwal General Store | General Trade | NCR — Gurgaon | Vikram Singh | Pending
5. More Supermarket — GIP | Modern Trade | NCR — Noida | Amit Sharma | Completed | Mar 21, 3:20 PM | purity: 92 | violations: 1
6. Spencer's — Sector 45 | Modern Trade | NCR — Noida | Priya Verma | Completed | Mar 21, 4:15 PM | purity: 99 | violations: 0
7. Krishna Kirana | General Trade | NCR — Delhi East | Rajan Mehta | Overdue
8. Metro Cash & Carry | Modern Trade | NCR — Gurgaon | Vikram Singh | Completed | Mar 22, 9:00 AM | purity: 94 | violations: 0
9. Vishal Mega Mart — Sec 22 | Modern Trade | NCR — Gurgaon | Vikram Singh | Completed | purity: 91 | violations: 1
10. Sanjay Provision Store | General Trade | NCR — Delhi West | Deepak Kumar | Pending
11. Star Bazaar — Vasant Kunj | Modern Trade | NCR — Delhi West | Deepak Kumar | Completed | purity: 96 | violations: 0
12. Easyday — Mayur Vihar | Convenience | NCR — Delhi East | Rajan Mehta | Completed | purity: 88 | violations: 3

---

### Screen 6 — OutletAuditDetail (`/outlets/:outletId`)
Detailed AI audit result for one outlet. Currently seeded with full data for **outlet id=1 (Reliance Fresh — Sector 62)**.

Breadcrumb: My Tasks → Cooler Purity Audit — NCR → All Outlets → Reliance Fresh — Sector 62

#### Hero Banner
- Outlet name, address, channel/route/task tags
- Visit date/time, check-in 10:15 AM → check-out 10:38 AM
- Animated "Audit Completed" status pill
- Rep avatar (Amit Sharma / AS / teal gradient) with phone
- Collapsible **Field Notes** panel (rep's written observation)
- **ScoreRing** SVG component — animated circular progress showing purity score (98)
- 4-cell mini grid: Violations (None), Planogram (87%), Facing (92%), Cooler Temp (4.2°C)

#### AI-Captured Evidence
4 image cards, each with:
- `MockCoolerImage` SVG component (proper cooler illustration — see below)
- Confidence badge (top-right)
- Animated teal scan line on the selected/active card
- AI detection tags
- Card selected state (teal border glow)

**MockCoolerImage** (SVG-based, no real photos):
- `type="primary"` (AI·SCAN): Full 3-shelf cooler, 6 bottles per shelf, teal AI bounding boxes, 4.2°C readout
- `type="close"` (CLOSE·UP): Single shelf zoomed, larger bottles, blue bboxes
- `type="door"` (DOOR·CAM): Bottom 2 shelves only (door-camera perspective), purple bboxes
- `type="barcode"` (BARCODE): Asset tag close-up with barcode stripes, CLR-NDA-062-01 text, corner scan brackets, animated scan line, "✓ ASSET CONFIRMED" badge
- All bottles have: body, neck, rounded cap, highlight stripe, label band, AI bounding box, detection dot

#### Product Analysis (tabbed)
3 tabs:
- **Matched (7)**: Table — Product name + SKU | Size | Shelf | Facing count | Focus product indicator | Barcode status (inline SVG barcode or ✕)
  - Products: Coca-Cola Classic, Thums Up Strong, Limca, Sprite, Maaza Mango, Kinley Water, Kinley Soda
- **Missing (2)**: Warning banner + table. Products: Sprite Zero (Mid — Slot 3), Diet Coke (Top — Slot 2). Note: warehouse OOS, not store violation
- **Foreign (0)**: Green celebration state "Zero Foreign Products" with glowing checkmark

#### Right Metrics Column (4 stacked cards)
1. **Cooler Asset**: Barcode scan status, asset ID, door condition, lighting, temperature, cooler count
2. **Focus Products**: Checklist of 4 priority SKUs (Coca-Cola, Thums Up, Kinley Water, Sprite) — all detected, facing counts shown
3. **Product Facing**: `ShelfDotGrid` component — 26 product-slot rectangles in 2 shelf rows, teal = facing front (24), amber = not fronted (2), legend below
4. **Visibility Score**: `SparklineTrend` component — SVG line graph of last 7 visit purity scores (91→94→92→96→95→97→98), area fill, guide lines, tooltip on latest point

#### Purity Score Breakdown
4 scoring pillar cards (top-colour-bordered):
- No foreign products: 40/40 (green)
- SKU compliance: 30/34 (amber — 2 missing)
- Facing & visibility: 16/16 (green)
- Asset & documentation: 12/10 (teal — overachieved)

#### Outlet Audit Intent (briefing section)
Teal info-icon card explaining the purpose of this specific outlet audit, why Reliance Fresh Sector 62 is Category A, rep's visit rate, and outcome summary tags.

---

## 7. Key Sub-Components (defined locally per screen)

| Component | Screen | Purpose |
|---|---|---|
| `ScoreRing` | OutletAuditDetail | Animated SVG circular progress ring for purity score |
| `MockCoolerImage` | OutletAuditDetail | SVG cooler illustration with shelves, bottles, AI bboxes |
| `ShelfDotGrid` | OutletAuditDetail | Slot-grid showing product facing status |
| `SparklineTrend` | OutletAuditDetail | 7-visit sparkline trend line (SVG) |
| `EyeIcon` | ProductImageOnboarding | SVG eye with rays — "AI's eyes" metaphor |
| `HeroBanner` | ProductImageOnboarding | Teal accent banner with accuracy meter |
| `CelebrationModal` | ProductImageOnboarding | Blurred overlay completion modal |
| `BulkZipPanel` | ProductImageOnboarding | ZIP upload with progress animation + product grid |
| `PerProductPanel` | ProductImageOnboarding | Per-SKU 4-angle image slot uploader |
| `Initials` | SalesRepOnboarding | Avatar component from name (charCode hue) |
| `FilterDropdown` | OutletsList | Reusable dropdown filter with active state |

---

## 8. Navigation Flow (full user journey)

```
LandingPage (/)
    ↓
ProductSelection (/select-product)
    ↓ [if SFA selected]
OutletOnboarding (/onboarding/outlets)         ← Step 1
    ↓ Continue
ProductOnboarding (/onboarding/products)       ← Step 2
    ↓ Continue
SalesRepOnboarding (/onboarding/sales-reps)    ← Step 3
    ↓ Continue
ProductImageOnboarding (/onboarding/product-images)  ← Step 4
    ↓ Complete / Skip
Dashboard (/dashboard)
    ↓ [click task card]
TaskDetail (/task/1)
    ↓ [View all outlets]
OutletsList (/outlets)
    ↓ [click any row or eye icon]
OutletAuditDetail (/outlets/:outletId)
```

Any onboarding step's "Skip" → `/dashboard` directly.

---

## 9. Data & Seeding Philosophy

All data is **hardcoded mock data** defined at the top of each screen file. There is no API, no backend, no state management library. Every screen is self-contained with its own local data constants.

When building new screens, follow this pattern:
- Define data constants at the top of the file (before any component)
- Use realistic FMCG/HCCB-relevant names (Coca-Cola, Thums Up, Sprite, Maaza, Kinley, DMart, Reliance Fresh, etc.)
- NCR territory (Noida, Gurgaon, Delhi East/West) is the primary geography
- Sales rep names: Amit Sharma, Priya Verma, Vikram Singh, Rajan Mehta, Deepak Kumar

---

## 10. Coding Conventions

```jsx
// 1. Imports — always these 4 lines at top
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import AppNavBar from "../components/AppNavBar";
import Sidebar   from "../components/Sidebar";
import { C, KEYFRAMES } from "../tokens";

// 2. CSS string — inject once via <style>{CSS}</style>
const CSS = `
  ${KEYFRAMES}
  .my-class { ... }
`;

// 3. Sub-components — defined ABOVE the default export
function MySubComponent({ prop }) { ... }

// 4. Default export — main screen
export default function MyScreen() {
  const navigate = useNavigate();
  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100vh",
      background: C.bg, color: C.textPrimary,
      fontFamily: "'Inter', system-ui, sans-serif", overflow:"hidden" }}>
      <style>{CSS}</style>
      <AppNavBar activePage="dashboard" />
      <div style={{ display:"flex", flex:1, overflow:"hidden" }}>
        <Sidebar activePage="dashboard" />
        <main style={{ flex:1, overflowY:"auto", padding:"24px 28px" }}>
          {/* content */}
        </main>
      </div>
    </div>
  );
}
```

**Patterns to always follow:**
- Layout: `height: 100vh` → `AppNavBar` (fixed height) → flex row with `Sidebar` + scrollable `main`
- Animations: add `className="fade-up"` + `animationDelay` to stagger sections
- Pills/chips: inline `<span>` with `borderRadius: 20`, `padding: "3px 9px"`, border + bg from `C`
- Hover effects: CSS class hover rules, not inline — put in the `CSS` string
- SVG icons: always drawn inline, never imported from a library
- No `console.log` left in production code
- Breadcrumbs: always present on task/outlet screens, styled as `button` with `className="breadcrumb-btn"`

---

## 11. Screens Explicitly Removed / Not Built Yet

**Removed:**
- `CreateTask.jsx` — deleted per user request. Do not recreate.

**Planned but not yet built:**
- `/my-tasks` — MyTasks screen (full task list for the logged-in rep/manager)
- `/analytics` — Analytics screen (cross-territory reporting)
- Per-outlet audit detail for outlets other than id=1 — the `OUTLET_DB` in `OutletAuditDetail.jsx` currently only has one entry; new outlets need to be added as they are designed

---

## 12. Important UX Decisions (do not revert)

1. **Onboarding step 4 (ProductImageOnboarding)**: ALL connecting lines between steps are teal, not just up to the active step. This is intentional — this step is framed as "the most important" so all connectors glow.
2. **Bar graphs are banned from the audit detail UI** — replaced with `ShelfDotGrid` (slot-rectangle grid) and `SparklineTrend` (SVG sparkline). Do not reintroduce horizontal/vertical bar charts in any visual scoring or facing-count widget.
3. **No external chart libraries** — all charts (line, sparkline, donut, SVG) are drawn manually with SVG paths.
4. **MockCoolerImage is SVG-only** — no `<img>` tags or real photos. The cooler illustration uses SVG rects/paths for the frame, shelves, and bottle silhouettes. The barcode view is a separate code path showing asset tag + barcode stripes.
5. **Skip button text on ProductImageOnboarding**: "Skip for now — you can upload images later from the product catalogue" — keep this descriptive copy verbatim.

---

## 13. File Structure

```
scai-vision/
├── public/
│   └── instructionsContext.md       ← THIS FILE
├── src/
│   ├── App.jsx                      ← Router config
│   ├── main.jsx                     ← React entry
│   ├── tokens.js                    ← Design tokens (C + KEYFRAMES)
│   ├── components/
│   │   ├── AppNavBar.jsx            ← Top nav (used in all app screens)
│   │   ├── NavBar.jsx               ← Landing/auth nav
│   │   └── Sidebar.jsx              ← Left sidebar
│   └── screens/
│       ├── LandingPage.jsx
│       ├── ProductSelection.jsx
│       ├── OutletOnboarding.jsx
│       ├── ProductOnboarding.jsx
│       ├── SalesRepOnboarding.jsx
│       ├── ProductImageOnboarding.jsx
│       ├── Dashboard.jsx
│       ├── TaskDetail.jsx
│       ├── OutletsList.jsx
│       └── OutletAuditDetail.jsx
└── package.json
```

---

## 14. Version Log

| Version | What was built / changed |
|---|---|
| v0.1 | Initial project scaffold — LandingPage, ProductSelection, Dashboard |
| v0.2 | TaskDetail screen, OutletsList screen with filters + pagination |
| v0.3 | Removed CreateTask screen |
| v0.4 | SFA Onboarding Wizard — OutletOnboarding (2A), ProductOnboarding (2B) |
| v0.5 | SalesRepOnboarding (2C) with Initials avatar component |
| v0.6 | ProductImageOnboarding (2D) — HeroBanner, BulkZip, PerProduct, CelebrationModal |
| v0.7 | OutletAuditDetail screen — full AI audit view for Reliance Fresh Sector 62 |
| v0.8 | Replaced BreakdownBar with ShelfDotGrid + SparklineTrend |
| **v0.9** | **Redesigned MockCoolerImage from bar-chart-like rects to proper SVG cooler illustration with bottle silhouettes, glass shelves, AI bounding boxes. Barcode view is a separate close-up asset tag design.** |
