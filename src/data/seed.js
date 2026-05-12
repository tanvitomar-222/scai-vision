// ─── SCAI Vision — Shared Demo Seed Data ─────────────────────────────────────
// Single source of truth for the Day-0 portal. All screens pull from here so
// the demo feels coherent. Everything is editable via the Data section.

export const BRAND = {
  name: "Coca-Cola India",
  logo: "https://logo.clearbit.com/coca-cola.com",
  plan: "Pilot",
};

// ── 7 task templates: 5 standard + 2 AI-driven ────────────────────────────
export const TEMPLATES = [
  {
    id: "availability",
    name: "Availability",
    tagline: "Check if your SKUs are present and in stock",
    description: "Verify SKU availability at shelf or cooler. AI detects missing products and flags out-of-stock items. Select specific SKUs, brands, categories or focus products to monitor.",
    accent: "#00C9A7",
    icon: "availability",
    avgSetup: "90 sec",
    group: "standard",
  },
  {
    id: "share_of_shelf",
    name: "Share of Shelf",
    tagline: "Measure brand coverage on shelf and cooler",
    description: "Track what percentage of shelf or cooler space your SKUs occupy vs competition. Set minimum coverage targets per brand or category. AI calculates share from photos.",
    accent: "#0A84FF",
    icon: "shelf",
    avgSetup: "2 min",
    group: "standard",
  },
  {
    id: "posm",
    name: "POSM Verification",
    tagline: "Confirm promo materials are deployed",
    description: "Upload reference images of posters, danglers, wobblers and shelf strips. Reps photograph the store and AI matches against your references to verify POSM presence and condition.",
    accent: "#FFB547",
    icon: "posm",
    avgSetup: "60 sec",
    group: "standard",
  },
  {
    id: "competitor",
    name: "Competitor Tracking",
    tagline: "Monitor competitor activation in stores",
    description: "Track competitor POSM deployment and SKU presence. Select competitor companies to monitor and define what to capture. AI identifies competitor branding and products in field photos.",
    accent: "#FF5C5C",
    icon: "competitor",
    avgSetup: "2 min",
    group: "standard",
  },
  {
    id: "planogram",
    name: "Planogram Compliance",
    tagline: "Score shelf layout against your planogram",
    description: "Upload reference planogram images for each rack or cooler type. AI auto-generates placement rules you can edit. Reps photograph the shelf and AI scores compliance against those rules.",
    accent: "#A78BFA",
    icon: "planogram",
    avgSetup: "3 min",
    group: "standard",
  },
  {
    id: "cooler_purity",
    name: "Cooler Purity",
    tagline: "Ensure coolers contain only your brand's products",
    description: "Verify that branded coolers are stocked exclusively with your products. AI detects foreign/competitor SKUs inside the cooler, flags purity violations, and calculates brand purity percentage.",
    accent: "#38BDF8",
    icon: "cooler",
    avgSetup: "90 sec",
    group: "standard",
  },
  {
    id: "cross_sell",
    name: "Cross-Sell Visibility",
    tagline: "Ensure newly cross-sold SKUs are visible",
    description: "AI identifies SKUs that were sold into a store in the last 30 days but had no sales in the prior 6 months. Tasks auto-target those stores to verify the new SKU is visible on shelf.",
    accent: "#F472B6",
    icon: "ai",
    avgSetup: "Auto",
    group: "ai",
  },
  {
    id: "focus_product",
    name: "Focus / New Product Visibility",
    tagline: "Verify new product placement in stores",
    description: "AI identifies stores that purchased a focus or new product in the last 30 days. Tasks auto-target those stores to ensure the product has visible shelf placement and proper facings.",
    accent: "#34D399",
    icon: "ai",
    avgSetup: "Auto",
    group: "ai",
  },
];

// ── Sample FMCG SKUs for the brand ──────────────────────────────────────────
export const PRODUCTS = [
  { id: "p1",  sku: "CC-COKE-300",    name: "Coca-Cola 300ml",       category: "CSD",    brand: "Coca-Cola", priority: true,  isNew: false },
  { id: "p2",  sku: "CC-COKE-750",    name: "Coca-Cola 750ml",       category: "CSD",    brand: "Coca-Cola", priority: true,  isNew: false },
  { id: "p3",  sku: "CC-COKE-2L",     name: "Coca-Cola 2L",          category: "CSD",    brand: "Coca-Cola", priority: false, isNew: false },
  { id: "p4",  sku: "CC-DIET-300",    name: "Diet Coke 300ml",       category: "CSD",    brand: "Diet Coke", priority: false, isNew: false },
  { id: "p5",  sku: "CC-THUMS-300",   name: "Thums Up 300ml",        category: "CSD",    brand: "Thums Up",  priority: true,  isNew: false },
  { id: "p6",  sku: "CC-THUMS-750",   name: "Thums Up 750ml",        category: "CSD",    brand: "Thums Up",  priority: true,  isNew: false },
  { id: "p7",  sku: "CC-SPRITE-300",  name: "Sprite 300ml",          category: "CSD",    brand: "Sprite",    priority: false, isNew: false },
  { id: "p8",  sku: "CC-SPRITE-750",  name: "Sprite 750ml",          category: "CSD",    brand: "Sprite",    priority: false, isNew: false },
  { id: "p9",  sku: "CC-FANTA-300",   name: "Fanta 300ml",           category: "CSD",    brand: "Fanta",     priority: false, isNew: false },
  { id: "p10", sku: "CC-MAAZA-250",   name: "Maaza Mango 250ml",     category: "Juice",  brand: "Maaza",     priority: true,  isNew: false },
  { id: "p11", sku: "CC-MAAZA-600",   name: "Maaza Mango 600ml",     category: "Juice",  brand: "Maaza",     priority: false, isNew: false },
  { id: "p12", sku: "CC-MNDEW-500",   name: "Minute Maid 500ml",     category: "Juice",  brand: "Minute Maid",priority: false, isNew: false },
  { id: "p13", sku: "CC-KINLEY-1L",   name: "Kinley Water 1L",       category: "Water",  brand: "Kinley",    priority: false, isNew: false },
  { id: "p14", sku: "CC-KINLEY-500",  name: "Kinley Water 500ml",    category: "Water",  brand: "Kinley",    priority: false, isNew: false },
  { id: "p15", sku: "CC-SMART-500",   name: "Smartwater 500ml",      category: "Water",  brand: "Smartwater",priority: false, isNew: true  },
];

export const CATEGORIES = [...new Set(PRODUCTS.map((p) => p.category))];
export const BRANDS     = [...new Set(PRODUCTS.map((p) => p.brand))];

// ── Competitor companies and their products ────────────────────────────────
export const COMPETITORS = [
  {
    id: "comp1",
    name: "PepsiCo",
    logo: "https://logo.clearbit.com/pepsico.com",
    products: ["Pepsi", "Mountain Dew", "7UP", "Mirinda", "Tropicana", "Slice", "Aquafina"],
  },
  {
    id: "comp2",
    name: "Nestle",
    logo: "https://logo.clearbit.com/nestle.com",
    products: ["Maggi", "Nescafe", "KitKat", "Munch", "Milkmaid"],
  },
  {
    id: "comp3",
    name: "Parle Agro",
    logo: "https://logo.clearbit.com/parleagro.com",
    products: ["Frooti", "Appy Fizz", "B Fizz", "Bailley"],
  },
  {
    id: "comp4",
    name: "Dabur",
    logo: "https://logo.clearbit.com/dabur.com",
    products: ["Real Juice", "Hajmola", "Dabur Honey"],
  },
  {
    id: "comp5",
    name: "ITC",
    logo: "https://logo.clearbit.com/itcportal.com",
    products: ["B Natural", "Sunfeast", "Bingo", "Yippee"],
  },
  {
    id: "comp6",
    name: "Hershey India",
    logo: "https://logo.clearbit.com/hersheys.com",
    products: ["Hershey's Syrup", "Hershey's Milk", "Sofit"],
  },
];

// ── POSM asset types ───────────────────────────────────────────────────────
export const POSM_TYPES = [
  "Poster", "Dangler", "Wobbler", "Shelf Strip", "Standee", "Counter Display", "Window Decal", "Floor Sticker",
];

// ── Default cooler models (admin configures rows/columns per task) ─────────
export const DEFAULT_COOLER_MODELS = {
  single_door: { label: "Single Door", rows: 5, columns: 3 },
  double_door: { label: "Double Door", rows: 5, columns: 6 },
};

// ── Sample outlets spanning regions / channels / tiers ──────────────────────
const REGIONS  = ["NCR", "South", "West", "East"];
const CHANNELS = ["Modern Trade", "General Trade", "Convenience"];
const TIERS    = ["Gold", "Silver", "Bronze"];
const ROUTES   = ["NCR — Noida", "NCR — Gurgaon", "NCR — Delhi West", "NCR — Delhi East", "South — Chennai", "South — Bengaluru", "West — Mumbai", "West — Pune", "East — Kolkata"];
const TERRITORIES = ["North Zone", "South Zone", "West Zone", "East Zone"];
const STATES   = ["Delhi", "Haryana", "Tamil Nadu", "Karnataka", "Maharashtra", "West Bengal", "Uttar Pradesh"];

const OUTLET_NAMES = [
  "Reliance Fresh", "DMart", "Big Bazaar", "Metro Cash & Carry", "Spencer's",
  "More Megastore", "Star Bazaar", "Easyday", "Vishal Mega Mart", "Spar",
  "Heritage Fresh", "Nilgiris", "Ratnadeep", "Foodhall", "Nature's Basket",
  "V-Mart", "Aditya Birla More", "HyperCity", "Namdhari's Fresh", "Le Marche",
];
const ADDRESSES = [
  "B-12, Noida", "Plot 25, Noida", "Noida Mall", "NH-8, Gurgaon",
  "Sector 18, Noida", "MG Road, Gurgaon", "Dwarka, Delhi", "Rohini, Delhi",
  "T Nagar, Chennai", "Anna Nagar, Chennai", "Koramangala, Bengaluru",
  "Indiranagar, Bengaluru", "Andheri, Mumbai", "Bandra, Mumbai",
  "Salt Lake, Kolkata", "Park Street, Kolkata", "Sector 62, Noida",
  "Cyber City, Gurgaon", "Connaught Place, Delhi", "Janakpuri, Delhi",
];

function makeOutlet(i) {
  const region    = REGIONS[i % REGIONS.length];
  const channel   = CHANNELS[i % CHANNELS.length];
  const tier      = TIERS[i % TIERS.length];
  const routePool = ROUTES.filter((r) => r.startsWith(region) || i % 5 === 0);
  const route     = routePool[i % routePool.length] || ROUTES[i % ROUTES.length];
  const territory = TERRITORIES[i % TERRITORIES.length];
  const state     = STATES[i % STATES.length];
  const hasCooler = i % 3 !== 2;                // ~67% have coolers
  const activeTasks = i % 5 === 1 ? 1 : i % 7 === 0 ? 2 : 0;
  const statusPool = ["Active", "Active", "Active", "Inactive"];
  const status    = statusPool[i % statusPool.length];
  const baseName  = OUTLET_NAMES[i % OUTLET_NAMES.length];
  const suffix    = region === "NCR" ? "Sector " + (12 + (i % 50)) : ADDRESSES[i % ADDRESSES.length].split(",")[0];
  return {
    id:          `o${i + 1}`,
    code:        `OUT-${String(10000 + i)}`,
    name:        `${baseName} — ${suffix}`,
    address:     ADDRESSES[i % ADDRESSES.length],
    region,
    channel,
    tier,
    route,
    territory,
    state,
    hasCooler,
    activeTasks,
    status,
    city:        region === "NCR" ? "Noida" : region === "South" ? "Chennai" : region === "West" ? "Mumbai" : "Kolkata",
    lastAudit:   i % 3 === 0 ? "3 days ago" : i % 3 === 1 ? "1 week ago" : "2 weeks ago",
  };
}
export const OUTLETS = Array.from({ length: 87 }, (_, i) => makeOutlet(i));

// Exported filter option arrays for the outlet selection UI
export const OUTLET_CHANNELS    = CHANNELS;
export const OUTLET_ROUTES      = ROUTES;
export const OUTLET_TIERS       = TIERS;
export const OUTLET_TERRITORIES = TERRITORIES;
export const OUTLET_STATES      = STATES;

// ── Simulated purchase history per outlet (powers AI tasks) ────────────────
// crossSellSkus: SKUs sold in last 30 days that had zero sales in prior 6 months
// focusProductSkus: focus/new products purchased in last 30 days
function makeHistory(outlet, i) {
  const hash = (i * 7 + 13) % PRODUCTS.length;
  const crossSell = [];
  const focus = [];
  // ~40% of outlets have a cross-sell opportunity
  if (i % 5 < 2) {
    crossSell.push(PRODUCTS[(hash + 3) % PRODUCTS.length].id);
    if (i % 7 === 0) crossSell.push(PRODUCTS[(hash + 7) % PRODUCTS.length].id);
  }
  // ~35% of outlets have a focus/new product
  if (i % 3 === 0) {
    focus.push(PRODUCTS[(hash + 1) % PRODUCTS.length].id);
  }
  // New product stores
  if (PRODUCTS[(hash + 2) % PRODUCTS.length].isNew && i % 4 < 2) {
    focus.push(PRODUCTS[(hash + 2) % PRODUCTS.length].id);
  }
  return {
    outletId: outlet.id,
    crossSellSkus: [...new Set(crossSell)],
    focusProductSkus: [...new Set(focus)],
    lastOrderDate: `${10 + (i % 20)} Apr 2026`,
    monthlyRevenue: 8000 + (hash * 1100) % 25000,
  };
}
export const PURCHASE_HISTORY = OUTLETS.map((o, i) => makeHistory(o, i));

// Helper: get outlets with cross-sell opportunities
export function getCrossSellOutlets() {
  return PURCHASE_HISTORY
    .filter((h) => h.crossSellSkus.length > 0)
    .map((h) => ({
      outlet: OUTLETS.find((o) => o.id === h.outletId),
      skus: h.crossSellSkus.map((sid) => PRODUCTS.find((p) => p.id === sid)).filter(Boolean),
      lastOrder: h.lastOrderDate,
    }));
}

// Helper: get outlets with focus/new product purchases
export function getFocusProductOutlets() {
  return PURCHASE_HISTORY
    .filter((h) => h.focusProductSkus.length > 0)
    .map((h) => ({
      outlet: OUTLETS.find((o) => o.id === h.outletId),
      skus: h.focusProductSkus.map((sid) => PRODUCTS.find((p) => p.id === sid)).filter(Boolean),
      lastOrder: h.lastOrderDate,
    }));
}

// ── Pre-seeded live + draft tasks ───────────────────────────────────────────
export const TASKS = [
  { id: "t1", name: "Availability Check — NCR",        template: "availability",   status: "live",      outlets: 342, progress: 94, compliance: 88, createdAt: "Mar 10", createdBy: "Amy",
    guidelines: "Check all shelves (top, middle, bottom) for listed SKUs. Capture a clear photo of each shelf section. Flag any expired or damaged stock. Ensure barcode labels are visible in photos." },
  { id: "t2", name: "Share of Shelf — Pan India",      template: "share_of_shelf", status: "live",      outlets: 540, progress: 42, compliance: 76, createdAt: "Mar 18", createdBy: "Amy",
    guidelines: "Photograph the full shelf from left to right without obstruction. Count all brand facings including competitor products. Ensure lighting is adequate for AI detection." },
  { id: "t3", name: "POSM — South Kirana",              template: "posm",           status: "live",      outlets: 187, progress: 65, compliance: 91, createdAt: "Mar 5",  createdBy: "Priya",
    guidelines: "Verify each POSM material (danglers, shelf strips, posters) is present and undamaged. Take a photo of each item in its installed position. Report missing or expired materials." },
  { id: "t4", name: "Competitor Watch — NCR Metro",     template: "competitor",     status: "live",      outlets: 220, progress: 23, compliance: 82, createdAt: "Mar 22", createdBy: "Amy",
    guidelines: "Document all competitor promotions, new product launches, and pricing changes. Take photos of competitor displays and shelf talkers. Note any trade schemes being offered." },
  { id: "t5", name: "Planogram Audit — MT Stores",      template: "planogram",      status: "scheduled", outlets: 450, progress: 0,  compliance: null, createdAt: "Apr 2",  createdBy: "Amy",
    guidelines: "Compare actual shelf arrangement against the reference planogram. Capture full-shelf photos at eye level. Note any unauthorized SKU placements or missing facings." },
  { id: "t6", name: "Cross-Sell Visibility — April",    template: "cross_sell",     status: "live",      outlets: 26,  progress: 38, compliance: 72, createdAt: "Apr 5",  createdBy: "AI Engine",
    guidelines: "Verify cross-sell bundles are placed adjacent to anchor products. Ensure POS signage highlights the combo offer. Record the shelf position of each bundle." },
  { id: "t7", name: "Focus SKU — Smartwater Launch",    template: "focus_product",  status: "live",      outlets: 22,  progress: 18, compliance: 68, createdAt: "Apr 8",  createdBy: "AI Engine",
    guidelines: "Confirm Smartwater is stocked with at least 3 facings at eye level. Check for launch promotional material near the chiller/shelf. Report any pricing discrepancies." },
  { id: "t8", name: "Q2 Display — Draft",               template: "share_of_shelf", status: "draft",     outlets: null,progress: 0,  compliance: null, createdAt: "Apr 12", createdBy: "Amy" },
  { id: "t9", name: "Cooler Purity — NCR Metro",       template: "cooler_purity",  status: "live",      outlets: 156, progress: 71, compliance: 94, createdAt: "Apr 15", createdBy: "Amy",
    guidelines: "Open each cooler door fully and photograph all shelves. Ensure no competitor products are placed inside our branded coolers. Check that the cooler is powered on and functioning." },
];

// ── Portal-level stats (Home top strip) ─────────────────────────────────────
export function computeStats(tasks = TASKS) {
  const live    = tasks.filter((t) => t.status === "live").length;
  const outlets = tasks.reduce((a, t) => a + (t.outlets || 0), 0);
  const active  = tasks.filter((t) => t.status === "live");
  const avgCompl =
    active.length === 0
      ? null
      : Math.round(
          active.reduce((a, t) => a + (t.compliance || 0), 0) / active.length
        );
  const photosToday = 1_247;
  return { live, outlets, avgCompl, photosToday };
}

// ── Per-outlet metrics (powers filterable Insights dashboard) ──────────────
// Deterministic hash for reproducible demo data
function _h(i, salt = 0) {
  let v = ((i + 1) * 2654435761 + salt * 131) >>> 0;
  return (v % 10000) / 10000; // 0..1
}

// Priority SKUs that sell fast and go OOS more often
const PRIORITY_IDS = PRODUCTS.filter(p => p.priority).map(p => p.id);
const NEW_IDS      = PRODUCTS.filter(p => p.isNew).map(p => p.id);

function _genOutletMetric(outlet, i) {
  const r = (s) => _h(i, s);

  // Baseline: tier and channel affect execution quality
  const tierBase    = { Platinum: 0.88, Gold: 0.78, Silver: 0.68, Bronze: 0.55 }[outlet.tier] || 0.65;
  const channelAdj  = outlet.channel.startsWith("MT") ? 0.06 : -0.04;
  const base        = Math.min(0.97, Math.max(0.45, tierBase + channelAdj + (r(1) - 0.5) * 0.12));

  // Daily revenue by tier (INR)
  const dailyRev = { Platinum: 22000, Gold: 13000, Silver: 7000, Bronze: 3500 }[outlet.tier];

  // ── Availability ──
  const oosRate       = Math.max(2, Math.min(32, Math.round((1 - base) * 35 + (r(2) - 0.5) * 10)));
  const mslCompliance = Math.max(52, Math.min(100, Math.round(base * 105 - 5 + (r(3) - 0.5) * 12)));
  const oosCount      = Math.max(0, Math.round(PRODUCTS.length * oosRate / 100));
  const revenueAtRisk = Math.round(dailyRev * (oosRate / 100) * 30);

  // Which specific SKUs are OOS at this outlet (priority SKUs more likely)
  const oosSkuIds = [];
  for (let s = 0; s < PRODUCTS.length && oosSkuIds.length < oosCount; s++) {
    const p = PRODUCTS[(Math.floor(r(50 + s) * PRODUCTS.length)) % PRODUCTS.length];
    if (oosSkuIds.includes(p.id)) continue;
    const chance = p.priority ? 0.55 : 0.3;
    if (r(100 + s + i) < chance) oosSkuIds.push(p.id);
  }

  // ── Share of shelf ──
  const ownShare  = Math.max(18, Math.min(62, Math.round(base * 55 + (r(4) - 0.5) * 15)));
  const compShare = Math.max(12, Math.min(55, Math.round((1 - base) * 50 + (r(5) - 0.5) * 10)));

  // ── POSM ──
  const posmTarget   = outlet.channel.startsWith("MT") ? 6 : 4;
  const posmVerified = Math.min(posmTarget, Math.max(0, Math.round(posmTarget * base + (r(6) - 0.5) * 1.5)));
  const posmMissing  = Math.max(0, Math.round((posmTarget - posmVerified) * r(7)));
  const posmDamaged  = Math.max(0, posmTarget - posmVerified - posmMissing);

  // ── Planogram ──
  const planogramScore = Math.max(38, Math.min(98, Math.round(base * 100 + (r(8) - 0.5) * 22)));

  // ── Competitor activation ──
  const compActivation = Math.max(8, Math.min(88, Math.round((1 - base) * 85 + (r(9) - 0.5) * 18)));
  const compNames      = ["PepsiCo", "Parle Agro", "Nestle", "ITC", "Dabur"];
  const topCompetitor  = compNames[Math.floor(r(10) * compNames.length)];
  const compPosmCount  = Math.round(compActivation / 15);

  // ── Perfect Store (weighted composite) ──
  const avail = 100 - oosRate;
  const posmPct = posmTarget > 0 ? (posmVerified / posmTarget) * 100 : 80;
  const perfectScore = Math.round(avail * 0.30 + ownShare * 0.20 + posmPct * 0.25 + planogramScore * 0.25);

  // ── Audit metadata ──
  const lastAuditDays = Math.round(r(11) * 14);
  const photosThisWeek = Math.round(3 + r(12) * 14);

  return {
    outletId: outlet.id,
    // availability
    oosRate, oosCount, mslCompliance, oosSkuIds, revenueAtRisk,
    // shelf
    ownShare, compShare,
    // posm
    posmTarget, posmVerified, posmMissing, posmDamaged,
    // planogram
    planogramScore,
    // competitor
    compActivation, topCompetitor, compPosmCount,
    // composite
    perfectScore,
    // meta
    dailyRevenue: dailyRev, lastAuditDays, photosThisWeek,
  };
}

export const OUTLET_METRICS = OUTLETS.map((o, i) => _genOutletMetric(o, i));

// ── Aggregation helper — slice by any filter combo ────────────────────────
export function aggregateMetrics(filteredMetrics) {
  const m = filteredMetrics;
  if (!m.length) return null;
  const avg = (k) => Math.round(m.reduce((a, x) => a + x[k], 0) / m.length);
  const sum = (k) => m.reduce((a, x) => a + x[k], 0);
  return {
    count:              m.length,
    avgOosRate:         avg("oosRate"),
    avgMsl:             avg("mslCompliance"),
    totalRevAtRisk:     sum("revenueAtRisk"),
    avgOwnShare:        avg("ownShare"),
    avgCompShare:       avg("compShare"),
    avgPlanogram:       avg("planogramScore"),
    avgCompActivation:  avg("compActivation"),
    avgPerfect:         avg("perfectScore"),
    posmVerified:       sum("posmVerified"),
    posmTarget:         sum("posmTarget"),
    posmMissing:        sum("posmMissing"),
    posmDamaged:        sum("posmDamaged"),
    totalPhotos:        sum("photosThisWeek"),
  };
}

// ── SKU-level OOS aggregation across outlets ──────────────────────────────
export function skuOosSummary(filteredMetrics) {
  const total = filteredMetrics.length || 1;
  const counts = {};
  filteredMetrics.forEach(m => {
    m.oosSkuIds.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
  });
  return PRODUCTS.map(p => {
    const oosOutlets = counts[p.id] || 0;
    const oosRate    = Math.round((oosOutlets / total) * 100);
    // Revenue impact: avg daily revenue across affected outlets * oosRate proxy
    const avgDailyRev = oosOutlets > 0
      ? filteredMetrics
          .filter(m => m.oosSkuIds.includes(p.id))
          .reduce((a, x) => a + x.dailyRevenue, 0) / oosOutlets / PRODUCTS.length
      : 0;
    return {
      ...p,
      oosOutlets,
      oosRate,
      monthlyImpact: Math.round(avgDailyRev * 30 * oosOutlets),
    };
  }).filter(r => r.oosOutlets > 0).sort((a, b) => b.oosRate - a.oosRate);
}

// ── Weekly trend data (pre-computed, not filterable) ──────────────────────
export const WEEKLY_TRENDS = [
  { week: "W1 Mar", oosRate: 14.2, perfectScore: 64, auditsCompleted: 48,  auditsTotal: 120, revAtRisk: 920000  },
  { week: "W2 Mar", oosRate: 12.8, perfectScore: 66, auditsCompleted: 72,  auditsTotal: 130, revAtRisk: 870000  },
  { week: "W3 Mar", oosRate: 11.5, perfectScore: 68, auditsCompleted: 95,  auditsTotal: 145, revAtRisk: 810000  },
  { week: "W4 Mar", oosRate: 10.1, perfectScore: 71, auditsCompleted: 110, auditsTotal: 150, revAtRisk: 780000  },
  { week: "W1 Apr", oosRate: 11.8, perfectScore: 69, auditsCompleted: 88,  auditsTotal: 160, revAtRisk: 840000  },
  { week: "W2 Apr", oosRate: 10.5, perfectScore: 72, auditsCompleted: 124, auditsTotal: 170, revAtRisk: 790000  },
];

// ── OOS rate by category over time ───────────────────────────────────────
export const OOS_BY_CATEGORY = [
  { week: "W1 Mar", CSD: 16, Juice: 20, Water: 9  },
  { week: "W2 Mar", CSD: 14, Juice: 17, Water: 8  },
  { week: "W3 Mar", CSD: 12, Juice: 14, Water: 7  },
  { week: "W4 Mar", CSD: 10, Juice: 12, Water: 6  },
  { week: "W1 Apr", CSD: 12, Juice: 15, Water: 7  },
  { week: "W2 Apr", CSD: 11, Juice: 13, Water: 6  },
];

// ── Share of shelf trend (own brand total) ───────────────────────────────
export const SOS_TREND = [
  { week: "W1 Mar", own: 38, competitor: 42 },
  { week: "W2 Mar", own: 39, competitor: 41 },
  { week: "W3 Mar", own: 41, competitor: 40 },
  { week: "W4 Mar", own: 42, competitor: 39 },
  { week: "W1 Apr", own: 40, competitor: 41 },
  { week: "W2 Apr", own: 43, competitor: 38 },
];

// ── Cross-sell & Focus product metrics (kept for AI tab) ─────────────────
export const AI_METRICS = {
  crossSell: {
    totalStores: 26, visibilityRate: 72, avgDaysSinceOrder: 14,
    estRevenueOpportunity: 340000,
    skus: [
      { name: "Smartwater 500ml",  stores: 8,  visiblePct: 62, revPerStore: 4200  },
      { name: "Diet Coke 300ml",   stores: 6,  visiblePct: 83, revPerStore: 3800  },
      { name: "Minute Maid 500ml", stores: 5,  visiblePct: 80, revPerStore: 2900  },
      { name: "Fanta 300ml",       stores: 4,  visiblePct: 75, revPerStore: 3100  },
      { name: "Kinley Water 1L",   stores: 3,  visiblePct: 67, revPerStore: 1800  },
    ],
  },
  focusProduct: {
    totalStores: 22, visibilityRate: 68,
    estRevenueOpportunity: 210000,
    products: [
      { name: "Smartwater 500ml",  stores: 12, visiblePct: 58, revPerStore: 3800, isNew: true  },
      { name: "Coca-Cola 300ml",   stores: 6,  visiblePct: 83, revPerStore: 5200, isNew: false },
      { name: "Thums Up 300ml",    stores: 4,  visiblePct: 75, revPerStore: 4600, isNew: false },
    ],
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// DISPLAY PROGRAMS
// ═════════════════════════════════════════════════════════════════════════════

export const DISPLAY_TYPES = [
  "Window Display", "Counter Display", "Shelf End-cap", "Cooler Branding",
  "Floor Stand", "Checkout Display", "Entrance Arch", "Wall Branding",
];

// Capture frequency options for display program scheduling
export const CAPTURE_FREQUENCIES = [
  { value: "daily",       label: "Daily" },
  { value: "weekly",      label: "Weekly" },
  { value: "biweekly",    label: "Bi-weekly" },
  { value: "monthly",     label: "Monthly" },
];

// End condition options
export const END_CONDITIONS = [
  { value: "end_date",     label: "Fixed End Date" },
  { value: "after_captures", label: "After N Captures" },
  { value: "until_cancelled", label: "Until Cancelled" },
];

// ── Sales reps ───────────────────────────────────────────────────────────
export const SALES_REPS = [
  { id: "sr1",  name: "Rajesh Kumar",   region: "NCR",   team: "NCR-A",   beats: 18 },
  { id: "sr2",  name: "Amit Sharma",    region: "NCR",   team: "NCR-A",   beats: 14 },
  { id: "sr3",  name: "Vikram Singh",   region: "NCR",   team: "NCR-B",   beats: 12 },
  { id: "sr4",  name: "Priya Nair",     region: "South", team: "South-A", beats: 16 },
  { id: "sr5",  name: "Deepa Menon",    region: "South", team: "South-A", beats: 13 },
  { id: "sr6",  name: "Suresh Patel",   region: "West",  team: "West-A",  beats: 15 },
  { id: "sr7",  name: "Neha Gupta",     region: "West",  team: "West-A",  beats: 11 },
  { id: "sr8",  name: "Arjun Das",      region: "East",  team: "East-A",  beats: 14 },
  { id: "sr9",  name: "Meera Roy",      region: "East",  team: "East-A",  beats: 10 },
  { id: "sr10", name: "Karthik Reddy",  region: "South", team: "South-B", beats: 12 },
];

// ── Display programs ─────────────────────────────────────────────────────
export const DISPLAY_PROGRAMS = [
  {
    id: "dp1",
    name: "Summer Window Display — NCR",
    type: "permanent",
    assignmentMode: "outlet",
    displayType: "Window Display",
    status: "active",
    startDate: "Apr 1, 2026",
    endDate: "Jun 30, 2026",
    costPerOutlet: 3000,
    description: "Premium window display for Coca-Cola summer campaign across NCR high-traffic outlets",
    selectedProducts: ["p1","p2","p3","p5","p10"],
    productTargets: { p1: 3, p2: 2, p3: 2, p5: 3, p10: 2 },
    outletIds: ["o1","o5","o9","o13","o17","o21","o25","o29","o33","o37","o41","o45","o49","o53","o57","o61"],
    repAssignments: {
      sr1: ["o1","o5","o9","o13","o17"],
      sr2: ["o21","o25","o29","o33"],
      sr3: ["o37","o41","o45","o49","o53","o57","o61"],
    },
    verification: { verified: 11, pending: 3, nonCompliant: 2, photos: 42, lastCheck: "1 day ago" },
    createdBy: "Amy", createdAt: "Mar 28",
  },
  {
    id: "dp2",
    name: "Thums Up Counter Push — Pan India",
    type: "temporary",
    assignmentMode: "rep_quota",
    displayType: "Counter Display",
    status: "active",
    startDate: "Apr 10, 2026",
    endDate: "Apr 24, 2026",
    costPerOutlet: null,
    description: "2-week counter display push for Thums Up 750ml across all regions",
    selectedProducts: ["p5","p6"],
    productTargets: { p5: 4, p6: 3 },
    outletIds: [],
    repAssignments: {},
    quotas: [
      { repId: "sr1", quota: 12, deployed: 8,  verified: 5  },
      { repId: "sr2", quota: 10, deployed: 7,  verified: 4  },
      { repId: "sr4", quota: 15, deployed: 11, verified: 8  },
      { repId: "sr5", quota: 10, deployed: 6,  verified: 3  },
      { repId: "sr6", quota: 12, deployed: 9,  verified: 6  },
      { repId: "sr8", quota: 10, deployed: 5,  verified: 2  },
    ],
    verification: { verified: 28, pending: 14, nonCompliant: 4, photos: 78, lastCheck: "3 hours ago" },
    createdBy: "Amy", createdAt: "Apr 8",
  },
  {
    id: "dp3",
    name: "Smartwater Launch — MT End-caps",
    type: "temporary",
    assignmentMode: "outlet",
    displayType: "Shelf End-cap",
    status: "active",
    startDate: "Apr 5, 2026",
    endDate: "Apr 30, 2026",
    costPerOutlet: null,
    description: "End-cap display for Smartwater launch in modern trade outlets",
    selectedProducts: ["p15","p13","p14"],
    productTargets: { p15: 6, p13: 3, p14: 3 },
    outletIds: ["o3","o7","o11","o15","o19","o23","o27","o31"],
    repAssignments: {
      sr4: ["o3","o7","o11","o15"],
      sr6: ["o19","o23","o27","o31"],
    },
    quotas: [],
    verification: { verified: 5, pending: 2, nonCompliant: 1, photos: 18, lastCheck: "5 hours ago" },
    createdBy: "Priya", createdAt: "Apr 3",
  },
  {
    id: "dp4",
    name: "Festive Cooler Branding — South",
    type: "permanent",
    assignmentMode: "outlet",
    displayType: "Cooler Branding",
    status: "draft",
    startDate: null,
    endDate: null,
    costPerOutlet: 2500,
    description: "Branded cooler wraps for upcoming festive season in South region",
    selectedProducts: [],
    productTargets: {},
    outletIds: [],
    repAssignments: {},
    quotas: [],
    verification: { verified: 0, pending: 0, nonCompliant: 0, photos: 0, lastCheck: null },
    createdBy: "Amy", createdAt: "Apr 15",
  },
  {
    id: "dp5",
    name: "Maaza Floor Stand — East Kirana",
    type: "temporary",
    assignmentMode: "rep_quota",
    displayType: "Floor Stand",
    status: "completed",
    startDate: "Mar 1, 2026",
    endDate: "Mar 15, 2026",
    costPerOutlet: null,
    description: "Floor stand deployment for Maaza summer push in East region kiranas",
    selectedProducts: ["p10","p11"],
    productTargets: { p10: 5, p11: 4 },
    outletIds: [],
    repAssignments: {},
    quotas: [
      { repId: "sr8", quota: 8, deployed: 8, verified: 8 },
      { repId: "sr9", quota: 6, deployed: 6, verified: 6 },
    ],
    verification: { verified: 14, pending: 0, nonCompliant: 0, photos: 34, lastCheck: "Mar 16" },
    createdBy: "Amy", createdAt: "Feb 25",
  },
];

// ── Display program tracking data (powers the detail dashboard) ─────────
// Per-outlet tracking for outlet-assigned programs
function _dpHash(i, salt) { return ((i * 2654435761 + salt) >>> 0) % 100; }

export function dpOutletTracking(program) {
  if (!program || program.assignmentMode !== "outlet") return [];
  const outlets = OUTLETS.filter(o => (program.outletIds || []).includes(o.id));
  return outlets.map((outlet, i) => {
    const h = _dpHash(i, 42);
    const isVerified = i < program.verification.verified;
    const isPending = i >= program.verification.verified && i < program.verification.verified + program.verification.pending;
    const status = isVerified ? "Verified" : isPending ? "Pending" : "Non-compliant";
    const baseRevenue = 18000 + h * 320;
    const liftPct = isVerified ? 8 + (h % 28) : isPending ? 2 + (h % 8) : -(h % 10);
    const revenueBefore = baseRevenue;
    const revenueAfter = Math.round(baseRevenue * (1 + liftPct / 100));
    const daysAgo = isVerified ? 1 + (h % 5) : isPending ? 5 + (h % 10) : 10 + (h % 15);
    const aiScore = isVerified ? 78 + (h % 22) : isPending ? 0 : 30 + (h % 35);
    // Find assigned rep
    let repId = null;
    Object.entries(program.repAssignments || {}).forEach(([rid, oids]) => {
      if (oids.includes(outlet.id)) repId = rid;
    });
    const rep = SALES_REPS.find(r => r.id === repId);
    // Per-product detection results (simulated from model output)
    const productResults = (program.selectedProducts || []).map((pid, pi) => {
      const prod = PRODUCTS.find(p => p.id === pid);
      const ph = _dpHash(i * 10 + pi, 88);
      const target = (program.productTargets || {})[pid] || 0;
      const detected = isVerified
        ? Math.max(0, target + (ph % 3) - 1)               // mostly meets or exceeds target
        : isPending ? 0                                       // not yet captured
        : Math.max(0, Math.floor(target * 0.4) + (ph % 2));  // non-compliant: partial
      return {
        productId: pid,
        productName: prod?.name || pid,
        sku: prod?.sku || pid,
        target,
        detected,
        present: detected > 0,
        met: target > 0 ? detected >= target : detected > 0,
      };
    });
    const prodPresent = productResults.filter(p => p.present).length;
    const prodTotal = productResults.length;
    const prodMet = productResults.filter(p => p.met).length;
    const presenceScore = prodTotal > 0 ? Math.round((prodPresent / prodTotal) * 100) : 0;
    const quantityScore = prodTotal > 0 ? Math.round((prodMet / prodTotal) * 100) : 0;
    const hasTargets = Object.keys(program.productTargets || {}).length > 0;
    const displayCompliance = hasTargets
      ? Math.round(presenceScore * 0.6 + quantityScore * 0.4)
      : presenceScore;

    return {
      outletId: outlet.id, outletName: outlet.name, region: outlet.region,
      channel: outlet.channel, tier: outlet.tier, status,
      repId, repName: rep?.name || "Unassigned",
      revenueBefore, revenueAfter, revenueLift: liftPct,
      revenueImpact: revenueAfter - revenueBefore,
      costPerMonth: program.costPerOutlet || 0,
      roi: program.costPerOutlet ? +((revenueAfter - revenueBefore) / program.costPerOutlet).toFixed(1) : 0,
      lastVerified: isVerified ? `${daysAgo}d ago` : isPending ? "Not yet" : `${daysAgo}d ago (failed)`,
      daysSinceVerification: daysAgo,
      aiConfidence: aiScore,
      displayCount: 1 + (h % 3 === 0 ? 1 : 0),
      productResults,
      displayCompliance,
    };
  });
}

// Per-rep tracking for all programs
export function dpRepTracking(program) {
  if (!program) return [];
  if (program.assignmentMode === "rep_quota") {
    return (program.quotas || []).map((q, i) => {
      const rep = SALES_REPS.find(r => r.id === q.repId);
      const h = _dpHash(i, 77);
      const deployRate = q.quota > 0 ? Math.round((q.deployed / q.quota) * 100) : 0;
      const verifyRate = q.deployed > 0 ? Math.round((q.verified / q.deployed) * 100) : 0;
      const avgTime = 1.2 + (h % 30) / 10;
      const flags = Math.max(0, q.deployed - q.verified - (h % 3));
      const composite = Math.round(deployRate * 0.3 + verifyRate * 0.4 + Math.max(0, 100 - flags * 15) * 0.3);
      const prevComposite = composite + (h % 11) - 5;
      return {
        repId: q.repId, repName: rep?.name || "Unknown", region: rep?.region || "-",
        team: rep?.team || "-", quota: q.quota, deployed: q.deployed, verified: q.verified,
        deploymentRate: deployRate, verificationRate: verifyRate,
        avgVerificationDays: +avgTime.toFixed(1), aiFlags: flags,
        compositeScore: Math.min(100, Math.max(0, composite)),
        prevScore: Math.min(100, Math.max(0, prevComposite)),
        movement: composite - prevComposite,
        incentiveEarned: q.verified * 150,
      };
    }).sort((a, b) => b.compositeScore - a.compositeScore);
  }
  // For outlet-assigned: aggregate from outlet tracking
  const outletData = dpOutletTracking(program);
  const repMap = {};
  outletData.forEach(o => {
    if (!o.repId) return;
    if (!repMap[o.repId]) {
      const rep = SALES_REPS.find(r => r.id === o.repId);
      repMap[o.repId] = {
        repId: o.repId, repName: rep?.name || "Unknown", region: rep?.region || "-",
        team: rep?.team || "-", outlets: 0, verified: 0, pending: 0, nonCompliant: 0,
        totalLift: 0, totalCost: 0, totalRevImpact: 0, totalAiScore: 0, flags: 0,
      };
    }
    const r = repMap[o.repId];
    r.outlets++;
    if (o.status === "Verified") r.verified++;
    else if (o.status === "Pending") r.pending++;
    else r.nonCompliant++;
    r.totalLift += o.revenueLift;
    r.totalCost += o.costPerMonth;
    r.totalRevImpact += o.revenueImpact;
    r.totalAiScore += o.aiConfidence;
    if (o.aiConfidence > 0 && o.aiConfidence < 70) r.flags++;
  });
  return Object.values(repMap).map((r, i) => {
    const h = _dpHash(i, 99);
    const complianceRate = r.outlets > 0 ? Math.round((r.verified / r.outlets) * 100) : 0;
    const avgAi = r.verified > 0 ? Math.round(r.totalAiScore / r.outlets) : 0;
    const composite = Math.round(complianceRate * 0.4 + avgAi * 0.3 + Math.max(0, 100 - r.flags * 20) * 0.3);
    const prev = composite + (h % 9) - 4;
    return {
      ...r, complianceRate, avgAiScore: avgAi,
      avgLiftPct: r.outlets > 0 ? +(r.totalLift / r.outlets).toFixed(1) : 0,
      roi: r.totalCost > 0 ? +(r.totalRevImpact / r.totalCost).toFixed(1) : 0,
      compositeScore: Math.min(100, Math.max(0, composite)),
      prevScore: Math.min(100, Math.max(0, prev)),
      movement: composite - prev,
      incentiveEarned: r.verified * 200,
    };
  }).sort((a, b) => b.compositeScore - a.compositeScore);
}

// Weekly compliance trend (last 8 weeks)
export function dpComplianceTrend(program) {
  if (!program) return [];
  const base = program.verification.verified;
  const total = base + program.verification.pending + program.verification.nonCompliant;
  if (total === 0) return [];
  return Array.from({ length: 8 }, (_, i) => {
    const h = _dpHash(i, 33);
    const weekOffset = 7 - i;
    const noise = (h % 15) - 7;
    const rate = Math.min(100, Math.max(20, Math.round((base / total) * 100) - weekOffset * 4 + noise));
    return { week: `W${i + 1}`, label: `${8 - i} wk ago`, compliance: rate };
  });
}

// Verification photo feed
export function dpVerificationFeed(program) {
  if (!program) return [];
  const count = Math.min(program.verification.photos || 0, 18);
  const outletPool = program.assignmentMode === "outlet"
    ? OUTLETS.filter(o => (program.outletIds || []).includes(o.id))
    : OUTLETS.slice(0, 20);
  const repPool = program.assignmentMode === "rep_quota"
    ? (program.quotas || []).map(q => SALES_REPS.find(r => r.id === q.repId)).filter(Boolean)
    : Object.keys(program.repAssignments || {}).map(rid => SALES_REPS.find(r => r.id === rid)).filter(Boolean);
  return Array.from({ length: count }, (_, i) => {
    const h = _dpHash(i, 55);
    const outlet = outletPool[i % outletPool.length] || { name: `Outlet ${i + 1}`, region: "Unknown" };
    const rep = repPool.length > 0 ? repPool[i % repPool.length] : { name: "Unknown" };
    const aiScore = 55 + (h % 45);
    const isFlagged = aiScore < 70;
    const hoursAgo = 2 + i * 6 + (h % 12);
    const status = isFlagged ? "Flagged" : aiScore >= 90 ? "Approved" : "Reviewed";
    return {
      id: `v${i + 1}`, outletName: outlet.name, region: outlet.region,
      repName: rep.name, aiConfidence: aiScore, status, isFlagged,
      timestamp: hoursAgo < 24 ? `${hoursAgo}h ago` : `${Math.round(hoursAgo / 24)}d ago`,
      hoursAgo,
      issues: isFlagged ? ["Display partially obscured", "Wrong product placement", "Poor lighting", "Missing branding"][h % 4] : null,
    };
  }).sort((a, b) => a.hoursAgo - b.hoursAgo);
}

// ── Display program helpers ──────────────────────────────────────────────
export function dpStats(programs = DISPLAY_PROGRAMS) {
  const active    = programs.filter(p => p.status === "active");
  const totalOutlets = active.reduce((a, p) => {
    if (p.assignmentMode === "rep_quota") {
      return a + (p.quotas || []).reduce((s, q) => s + q.deployed, 0);
    }
    return a + (p.outletIds || []).length;
  }, 0);
  const totalVerified = active.reduce((a, p) => a + p.verification.verified, 0);
  const totalPending  = active.reduce((a, p) => a + p.verification.pending, 0);
  const totalNonCompl = active.reduce((a, p) => a + p.verification.nonCompliant, 0);
  const totalTarget   = totalVerified + totalPending + totalNonCompl;
  const complianceRate = totalTarget > 0 ? Math.round((totalVerified / totalTarget) * 100) : 0;
  const monthlySpend  = active
    .filter(p => p.type === "permanent" && p.costPerOutlet)
    .reduce((a, p) => a + p.costPerOutlet * (p.outletIds || []).length, 0);
  return { active: active.length, totalOutlets, complianceRate, monthlySpend, totalVerified, totalPending, totalNonCompl };
}

// Per-product compliance aggregated across all verified outlets
export function dpProductCompliance(program) {
  if (!program || !(program.selectedProducts || []).length) return [];

  // For outlet-assigned programs, use per-outlet tracking data
  if (program.assignmentMode === "outlet") {
    const outletData = dpOutletTracking(program);
    const verified = outletData.filter(o => o.status === "Verified");
    if (verified.length === 0) return [];

    return (program.selectedProducts || []).map(pid => {
      const prod = PRODUCTS.find(p => p.id === pid);
      let presentCount = 0;
      let metCount = 0;
      let totalDetected = 0;

      verified.forEach(outlet => {
        const pr = (outlet.productResults || []).find(r => r.productId === pid);
        if (pr) {
          if (pr.present) presentCount++;
          if (pr.met) metCount++;
          totalDetected += pr.detected;
        }
      });

      const target = (program.productTargets || {})[pid] || 0;
      return {
        productId: pid,
        productName: prod?.name || pid,
        sku: prod?.sku || pid,
        target,
        outletsVerified: verified.length,
        outletsPresent: presentCount,
        outletsMetTarget: metCount,
        presenceRate: Math.round((presentCount / verified.length) * 100),
        targetMetRate: target > 0 ? Math.round((metCount / verified.length) * 100) : null,
        avgDetected: +(totalDetected / verified.length).toFixed(1),
      };
    }).sort((a, b) => a.presenceRate - b.presenceRate);
  }

  // For rep_quota (temporary) programs, aggregate from verified quota counts
  const totalVerified = (program.quotas || []).reduce((a, q) => a + q.verified, 0);
  if (totalVerified === 0) return [];

  return (program.selectedProducts || []).map((pid, pi) => {
    const prod = PRODUCTS.find(p => p.id === pid);
    const target = (program.productTargets || {})[pid] || 0;
    // Simulate per-product results across verified displays
    const h = _dpHash(pi, 66);
    const presenceRate = Math.min(100, 70 + (h % 30));
    const presentCount = Math.round((presenceRate / 100) * totalVerified);
    const metRate = target > 0 ? Math.min(presenceRate, 60 + (h % 35)) : null;
    const metCount = metRate !== null ? Math.round((metRate / 100) * totalVerified) : 0;
    const avgDetected = target > 0 ? +(target * (0.6 + (h % 40) / 100)).toFixed(1) : +(1 + (h % 5)).toFixed(1);

    return {
      productId: pid,
      productName: prod?.name || pid,
      sku: prod?.sku || pid,
      target,
      outletsVerified: totalVerified,
      outletsPresent: presentCount,
      outletsMetTarget: metCount,
      presenceRate,
      targetMetRate: metRate,
      avgDetected,
    };
  }).sort((a, b) => a.presenceRate - b.presenceRate);
}
