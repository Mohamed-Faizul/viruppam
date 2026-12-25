import { PRODUCTS } from "@/data/products";
import { SITE } from "@/data/site";
import type {
  AdminUserRecord,
  AuditLog,
  ContactMessage,
  DistributorEnquiry,
  NewsletterSubscriber,
  OfferRecord,
  OrderRecord,
  PressingBatch,
  SiteSettingsMap,
  StockItem,
  StockLog,
} from "./admin-types";
import { ROLE_META } from "./admin-types";
import crypto from "crypto";

function hashSeedPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function getSeedAdminCredentials() {
  return {
    email: (process.env.ADMIN_EMAIL || "ennembodi@gmail.com").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "bodi9965",
    name: (process.env.ADMIN_NAME || "VIRUPPAM Owner").trim(),
  };
}

export interface LocalDbShape {
  adminUsers: AdminUserRecord[];
  stockItems: StockItem[];
  stockLogs: StockLog[];
  offers: OfferRecord[];
  orders: OrderRecord[];
  pressingBatches: PressingBatch[];
  distributorEnquiries: DistributorEnquiry[];
  contactMessages: ContactMessage[];
  newsletterSubscribers: NewsletterSubscriber[];
  siteSettings: SiteSettingsMap;
  auditLogs: AuditLog[];
}

const INITIAL_QUANTITIES: Record<string, { qty: number; threshold: number; batch: string }> = {
  "VRP-CP-GN-500": { qty: 68, threshold: 20, batch: "VRP-26W49-GN" },
  "VRP-CP-GN-1L": { qty: 54, threshold: 20, batch: "VRP-26W49-GN" },
  "VRP-CP-GN-5L": { qty: 11, threshold: 12, batch: "VRP-26W49-GN" },
  "VRP-CP-SS-500": { qty: 42, threshold: 18, batch: "VRP-26W49-SS" },
  "VRP-CP-SS-1L": { qty: 36, threshold: 15, batch: "VRP-26W49-SS" },
  "VRP-CP-SS-5L": { qty: 8, threshold: 10, batch: "VRP-26W48-SS" },
  "VRP-CP-CC-500": { qty: 75, threshold: 20, batch: "VRP-26W49-CC" },
  "VRP-CP-CC-1L": { qty: 49, threshold: 18, batch: "VRP-26W49-CC" },
  "VRP-CP-CC-5L": { qty: 14, threshold: 10, batch: "VRP-26W48-CC" },
  "VRP-WP-GN-500": { qty: 24, threshold: 15, batch: "VRP-26W49-WGN" },
  "VRP-WP-GN-1L": { qty: 12, threshold: 15, batch: "VRP-26W49-WGN" },
  "VRP-WP-SS-500": { qty: 19, threshold: 12, batch: "VRP-26W48-WSS" },
  "VRP-WP-SS-1L": { qty: 6, threshold: 12, batch: "VRP-26W48-WSS" },
  "VRP-WP-CC-500": { qty: 31, threshold: 12, batch: "VRP-26W49-WCC" },
  "VRP-WP-CC-1L": { qty: 22, threshold: 12, batch: "VRP-26W49-WCC" },
};

function makeSku(method: string, category: string, label: string): string {
  const m = method === "WOOD_PRESSED" ? "WP" : "CP";
  const c = category === "groundnut" ? "GN" : category === "sesame" ? "SS" : "CC";
  const s = label === "500 ml" ? "500" : label.replace(/\s+/g, "").toUpperCase();
  return `VRP-${m}-${c}-${s}`;
}

function parseLitres(label: string): number {
  const lower = label.toLowerCase();
  if (lower.includes("500")) return 0.5;
  if (lower.includes("250")) return 0.25;
  const num = parseFloat(lower.replace(/[^\d.]/g, ""));
  return Number.isFinite(num) && num > 0 ? num : 1;
}

export function buildSeedData(): LocalDbShape {
  const superCreds = getSeedAdminCredentials();
  const nowIso = "2026-12-05T08:30:00.000Z";

  const stockItems: StockItem[] = [];
  let idx = 1;
  // Only the three current Viruppam oil products are seeded; legacy duplicate wood-pressed rows are not re-created.
  const primaryProducts = PRODUCTS.filter((product) => !product.slug.startsWith("wood-pressed-"));
  for (const product of primaryProducts) {
    for (const v of product.variants) {
      const sku = makeSku(product.method, product.category, v.label);
      const preset = INITIAL_QUANTITIES[sku] ?? {
        qty: 25,
        threshold: 12,
        batch: "VRP-26W49-GN",
      };
      stockItems.push({
        id: `stk-${String(idx++).padStart(3, "0")}`,
        sku,
        productSlug: product.slug,
        productName: product.name,
        tamilName: product.tamilName,
        category: product.category,
        method: product.method,
        variantLabel: v.label,
        litresPerUnit: parseLitres(v.label),
        price: v.price,
        mrp: v.mrp,
        stockQty: preset.qty,
        lowStockThreshold: preset.threshold,
        batchCode: preset.batch,
        packedDate: "2026-12-03",
        isActive: v.inStock,
        image: v.image ?? product.image,
        updatedAt: nowIso,
      });
    }
  }

  const brandSkus: Array<Omit<StockItem, "id" | "updatedAt">> = [
    { sku: "KAV-WP-GN-500", productSlug: "kavigai-wood-pressed-groundnut-oil", productName: "Kavigai Wood Pressed Groundnut Oil", tamilName: "மரச்செக்கு கடலை எண்ணெய்", category: "groundnut", method: "WOOD_PRESSED", variantLabel: "500 ml", litresPerUnit: 0.5, price: 191, mrp: 191, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/kavigai-groundnut-500ml-front.webp" },
    { sku: "KAV-WP-GN-1L", productSlug: "kavigai-wood-pressed-groundnut-oil", productName: "Kavigai Wood Pressed Groundnut Oil", tamilName: "மரச்செக்கு கடலை எண்ணெய்", category: "groundnut", method: "WOOD_PRESSED", variantLabel: "1 L", litresPerUnit: 1, price: 369, mrp: 369, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/kavigai-groundnut-1l-front.webp" },
    { sku: "KAV-WP-GN-5L", productSlug: "kavigai-wood-pressed-groundnut-oil", productName: "Kavigai Wood Pressed Groundnut Oil", tamilName: "மரச்செக்கு கடலை எண்ணெய்", category: "groundnut", method: "WOOD_PRESSED", variantLabel: "5 L", litresPerUnit: 5, price: 1770, mrp: 1770, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/kavigai-groundnut-5l-front.webp" },
    { sku: "KAV-WP-GN-15KG", productSlug: "kavigai-wood-pressed-groundnut-oil", productName: "Kavigai Wood Pressed Groundnut Oil", tamilName: "மரச்செக்கு கடலை எண்ணெய்", category: "groundnut", method: "WOOD_PRESSED", variantLabel: "15 kg", litresPerUnit: 16.45, price: 11117, mrp: 11117, stockQty: 0, lowStockThreshold: 2, batchCode: "", packedDate: "", isActive: true, image: "/images/kavigai-groundnut-15kg-label.webp" },
    { sku: "NTR-WP-GN-500", productSlug: "natrinai-groundnut-oil", productName: "Natrinai Groundnut Oil", tamilName: "செக்கு கடலை எண்ணெய்", category: "groundnut", method: "WOOD_PRESSED", variantLabel: "500 ml", litresPerUnit: 0.5, price: 147, mrp: 147, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/natrinai-groundnut-500ml-front.webp" },
    { sku: "NTR-WP-GN-1L", productSlug: "natrinai-groundnut-oil", productName: "Natrinai Groundnut Oil", tamilName: "செக்கு கடலை எண்ணெய்", category: "groundnut", method: "WOOD_PRESSED", variantLabel: "1 L", litresPerUnit: 1, price: 287, mrp: 287, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/brand-natrinai.webp" },
    { sku: "NTR-WP-SS-500", productSlug: "natrinai-sesame-oil", productName: "Natrinai Sesame Oil", tamilName: "செக்கு நல்லெண்ணெய்", category: "sesame", method: "WOOD_PRESSED", variantLabel: "500 ml", litresPerUnit: 0.5, price: 210, mrp: 210, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/natrinai-sesame-500ml-front.webp" },
    { sku: "NTR-WP-SS-1L", productSlug: "natrinai-sesame-oil", productName: "Natrinai Sesame Oil", tamilName: "செக்கு நல்லெண்ணெய்", category: "sesame", method: "WOOD_PRESSED", variantLabel: "1 L", litresPerUnit: 1, price: 412, mrp: 412, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/natrinai-sesame-1l-front.webp" },
    { sku: "NTR-WP-CC-500", productSlug: "natrinai-coconut-oil", productName: "Natrinai Coconut Oil", tamilName: "செக்கு தேங்காய் எண்ணெய்", category: "coconut", method: "WOOD_PRESSED", variantLabel: "500 ml", litresPerUnit: 0.5, price: 210, mrp: 210, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/natrinai-coconut-500ml-front.webp" },
    { sku: "NTR-WP-CC-1L", productSlug: "natrinai-coconut-oil", productName: "Natrinai Coconut Oil", tamilName: "செக்கு தேங்காய் எண்ணெய்", category: "coconut", method: "WOOD_PRESSED", variantLabel: "1 L", litresPerUnit: 1, price: 412, mrp: 412, stockQty: 0, lowStockThreshold: 5, batchCode: "", packedDate: "", isActive: true, image: "/images/natrinai-coconut-1l-front.webp" },
  ];
  for (const item of brandSkus) stockItems.push({ ...item, id: `stk-${String(idx++).padStart(3, "0")}`, updatedAt: nowIso });

  return {
    adminUsers: [
      {
        id: "adm-super-001",
        name: superCreds.name,
        email: superCreds.email,
        phone: "+91 76397 81546",
        passwordHash: hashSeedPassword(superCreds.password),
        role: "SUPER_ADMIN",
        permissions: [...ROLE_META.SUPER_ADMIN.defaultPermissions],
        status: "ACTIVE",
        lastLoginAt: null,
        createdAt: "2026-08-01T09:00:00.000Z",
      },
      {
        id: "adm-mgr-002",
        name: "Karthik Sundaram",
        email: "mill.manager@viruppam.in",
        phone: "+91 98421 44120",
        passwordHash: hashSeedPassword("viruppam-mill-2026"),
        role: "MANAGER",
        permissions: [...ROLE_META.MANAGER.defaultPermissions],
        status: "ACTIVE",
        lastLoginAt: "2026-12-04T12:15:00.000Z",
        createdAt: "2026-09-12T10:30:00.000Z",
      },
      {
        id: "adm-stk-003",
        name: "Meena Lakshmi",
        email: "stock.vaigai@viruppam.in",
        phone: "+91 97892 10845",
        passwordHash: hashSeedPassword("viruppam-stock-2026"),
        role: "STOCK_CLERK",
        permissions: [...ROLE_META.STOCK_CLERK.defaultPermissions],
        status: "ACTIVE",
        lastLoginAt: "2026-12-04T07:40:00.000Z",
        createdAt: "2026-10-05T08:00:00.000Z",
      },
    ],
    stockItems,
    stockLogs: [
      {
        id: "slog-001",
        stockItemId: "stk-002",
        sku: "VRP-CP-GN-1L",
        productLabel: "Cold Pressed Groundnut Oil (1 L)",
        delta: 40,
        previousQty: 14,
        newQty: 54,
        reason: "Fresh batch bottled — VRP-26W49-GN",
        actorEmail: "stock.vaigai@viruppam.in",
        createdAt: "2026-12-03T11:20:00.000Z",
      },
      {
        id: "slog-002",
        stockItemId: "stk-013",
        sku: "VRP-WP-SS-1L",
        productLabel: "Wood Pressed Sesame Oil (1 L)",
        delta: -8,
        previousQty: 14,
        newQty: 6,
        reason: "Order #VRP-2612-104 dispatched",
        actorEmail: "mill.manager@viruppam.in",
        createdAt: "2026-12-04T15:10:00.000Z",
      },
      {
        id: "slog-003",
        stockItemId: "stk-007",
        sku: "VRP-CP-CC-500",
        productLabel: "Cold Pressed Coconut Oil (500 ml)",
        delta: 50,
        previousQty: 25,
        newQty: 75,
        reason: "Weekly Vaigai copra pressing bottled",
        actorEmail: "stock.vaigai@viruppam.in",
        createdAt: "2026-12-03T16:45:00.000Z",
      },
    ],
    offers: [
      {
        id: "ofr-001",
        title: "Pongal Harvest Special",
        code: "PONGAL15",
        description: "Early harvest savings on all cold-pressed & wood-pressed packs above ₹999.",
        discountType: "PERCENT",
        discountValue: 15,
        minOrderAmount: 999,
        maxDiscount: 450,
        appliesTo: "ALL",
        usageCount: 34,
        usageLimit: 200,
        startsAt: "2026-12-01",
        endsAt: "2027-01-20",
        isActive: true,
        showBanner: false,
        bannerText: "Pongal Harvest Special: Use code PONGAL15 for 15% off orders above ₹999",
        createdAt: "2026-12-01T06:00:00.000Z",
      },
      {
        id: "ofr-002",
        title: "First Kitchen Order",
        code: "PURE10",
        description: "Welcome 10% discount on first direct WhatsApp or site order.",
        discountType: "PERCENT",
        discountValue: 10,
        minOrderAmount: 500,
        maxDiscount: 250,
        appliesTo: "ALL",
        usageCount: 82,
        usageLimit: null,
        startsAt: "2026-09-01",
        endsAt: "2027-03-31",
        isActive: true,
        showBanner: false,
        bannerText: "First order? Get 10% OFF pure chekku oils with code PURE10",
        createdAt: "2026-09-01T06:00:00.000Z",
      },
      {
        id: "ofr-003",
        title: "Mara Chekku Heritage Pack",
        code: "WOOD100",
        description: "Flat ₹100 off on Wood Pressed (Vagai Mara Chekku) orders above ₹1,000.",
        discountType: "FLAT",
        discountValue: 100,
        minOrderAmount: 1000,
        maxDiscount: 100,
        appliesTo: "WOOD_PRESSED",
        usageCount: 19,
        usageLimit: 100,
        startsAt: "2026-11-15",
        endsAt: "2026-12-31",
        isActive: true,
        showBanner: false,
        bannerText: "Flat ₹100 OFF traditional Wood Pressed oils · Code: WOOD100",
        createdAt: "2026-11-15T06:00:00.000Z",
      },
      {
        id: "ofr-004",
        title: "Free TN Delivery (5L Cans)",
        code: "FREESHIP5L",
        description: "Complimentary Tamil Nadu courier delivery on orders above ₹1,600.",
        discountType: "FREE_SHIPPING",
        discountValue: 0,
        minOrderAmount: 1600,
        maxDiscount: null,
        appliesTo: "ALL",
        usageCount: 41,
        usageLimit: null,
        startsAt: "2026-10-01",
        endsAt: "2027-02-28",
        isActive: false,
        showBanner: false,
        bannerText: "Free Tamil Nadu delivery on 5L family packs · Code: FREESHIP5L",
        createdAt: "2026-10-01T06:00:00.000Z",
      },
    ],
    orders: [
      {
        id: "ord-001",
        orderNumber: "VRP-2612-105",
        customerName: "Anitha Rajendran",
        customerPhone: "+91 98940 22311",
        customerCity: "Madurai",
        channel: "WHATSAPP",
        items: [
          { sku: "VRP-CP-GN-5L", productName: "Cold Pressed Groundnut Oil", variantLabel: "5 L", qty: 1, unitPrice: 1700, stockItemId: "stk-003" },
          { sku: "VRP-WP-SS-1L", productName: "Wood Pressed Sesame Oil", variantLabel: "1 L", qty: 2, unitPrice: 520, stockItemId: "stk-013" },
        ],
        subtotal: 2740,
        discount: 411,
        offerCode: "PONGAL15",
        totalAmount: 2329,
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        notes: "Deliver near Anna Nagar, Madurai before 5 PM.",
        createdAt: "2026-12-05T06:12:00.000Z",
      },
      {
        id: "ord-002",
        orderNumber: "VRP-2612-104",
        customerName: "Sri Murugan Organic Mart",
        customerPhone: "+91 94431 78110",
        customerCity: "Coimbatore",
        channel: "DISTRIBUTOR",
        items: [
          { sku: "VRP-WP-SS-1L", productName: "Wood Pressed Sesame Oil", variantLabel: "1 L", qty: 8, unitPrice: 520, stockItemId: "stk-013" },
          { sku: "VRP-CP-CC-1L", productName: "Cold Pressed Coconut Oil", variantLabel: "1 L", qty: 10, unitPrice: 440, stockItemId: "stk-008" },
        ],
        subtotal: 8560,
        discount: 856,
        offerCode: "DEALER10",
        totalAmount: 7704,
        paymentStatus: "PAID",
        orderStatus: "DISPATCHED",
        notes: "Sent via KPN Parcel Service — LR #448912.",
        createdAt: "2026-12-04T14:05:00.000Z",
      },
      {
        id: "ord-003",
        orderNumber: "VRP-2612-103",
        customerName: "Senthil Kumar",
        customerPhone: "+91 97870 55412",
        customerCity: "Theni",
        channel: "WALK_IN",
        items: [
          { sku: "VRP-CP-GN-1L", productName: "Cold Pressed Groundnut Oil", variantLabel: "1 L", qty: 3, unitPrice: 360, stockItemId: "stk-002" },
          { sku: "VRP-CP-CC-500", productName: "Cold Pressed Coconut Oil", variantLabel: "500 ml", qty: 2, unitPrice: 230, stockItemId: "stk-007" },
        ],
        subtotal: 1540,
        discount: 0,
        offerCode: "",
        totalAmount: 1540,
        paymentStatus: "PAID",
        orderStatus: "DELIVERED",
        notes: "Picked up at Boothipuram Road office.",
        createdAt: "2026-12-03T10:30:00.000Z",
      },
      {
        id: "ord-004",
        orderNumber: "VRP-2612-102",
        customerName: "Priya Narayanan",
        customerPhone: "+91 99402 61820",
        customerCity: "Chennai",
        channel: "WHATSAPP",
        items: [
          { sku: "VRP-WP-GN-1L", productName: "Wood Pressed Groundnut Oil", variantLabel: "1 L", qty: 2, unitPrice: 400, stockItemId: "stk-011" },
          { sku: "VRP-WP-CC-1L", productName: "Wood Pressed Coconut Oil", variantLabel: "1 L", qty: 1, unitPrice: 480, stockItemId: "stk-015" },
        ],
        subtotal: 1280,
        discount: 100,
        offerCode: "WOOD100",
        totalAmount: 1180,
        paymentStatus: "PENDING",
        orderStatus: "NEW",
        notes: "Awaiting UPI confirmation on WhatsApp.",
        createdAt: "2026-12-05T07:50:00.000Z",
      },
      {
        id: "ord-005",
        orderNumber: "VRP-2611-099",
        customerName: "Hotel Chettinad Virundhu",
        customerPhone: "+91 98422 89034",
        customerCity: "Dindigul",
        channel: "PHONE",
        items: [
          { sku: "VRP-CP-GN-5L", productName: "Cold Pressed Groundnut Oil", variantLabel: "5 L", qty: 4, unitPrice: 1700, stockItemId: "stk-003" },
          { sku: "VRP-CP-SS-5L", productName: "Cold Pressed Sesame Oil", variantLabel: "5 L", qty: 2, unitPrice: 2200, stockItemId: "stk-006" },
        ],
        subtotal: 11200,
        discount: 450,
        offerCode: "PONGAL15",
        totalAmount: 10750,
        paymentStatus: "PAID",
        orderStatus: "DELIVERED",
        notes: "Monthly restaurant kitchen repeat order.",
        createdAt: "2026-11-29T09:15:00.000Z",
      },
    ],
    pressingBatches: [
      {
        id: "bch-001",
        batchCode: "VRP-26W49-GN",
        oilCategory: "groundnut",
        method: "COLD_PRESSED",
        seedOrigin: "Andipatti & Vaigai Dam farms, Theni",
        rawSeedKg: 320,
        oilYieldLitres: 138,
        pressTempC: 39.2,
        stage: "BOTTLED",
        pressedDate: "2026-12-03",
        operatorName: "Murugan K.",
        notes: "Plump sun-dried kernels, rich golden clarity after 4-day settle.",
        createdAt: "2026-12-03T06:30:00.000Z",
      },
      {
        id: "bch-002",
        batchCode: "VRP-26W49-WSS",
        oilCategory: "sesame",
        method: "WOOD_PRESSED",
        seedOrigin: "Periyakulam black sesame farmers",
        rawSeedKg: 140,
        oilYieldLitres: 56,
        pressTempC: 36.8,
        stage: "SETTLING",
        pressedDate: "2026-12-04",
        operatorName: "Rajan P.",
        notes: "Vagai wood mara chekku slow press with touch of palm jaggery. Bottle on 08 Dec.",
        createdAt: "2026-12-04T07:00:00.000Z",
      },
      {
        id: "bch-003",
        batchCode: "VRP-26W49-CC",
        oilCategory: "coconut",
        method: "COLD_PRESSED",
        seedOrigin: "Cumbum Valley mature copra",
        rawSeedKg: 260,
        oilYieldLitres: 158,
        pressTempC: 35.4,
        stage: "FILTERING",
        pressedDate: "2026-12-04",
        operatorName: "Murugan K.",
        notes: "Sweet copra aroma, crystal clear on double muslin cloth.",
        createdAt: "2026-12-04T09:15:00.000Z",
      },
      {
        id: "bch-004",
        batchCode: "VRP-26W49-WGN",
        oilCategory: "groundnut",
        method: "WOOD_PRESSED",
        seedOrigin: "Bodinayakanur dryland harvest",
        rawSeedKg: 180,
        oilYieldLitres: 72,
        pressTempC: 35.9,
        stage: "SUN_DRYING",
        pressedDate: "2026-12-05",
        operatorName: "Rajan P.",
        notes: "De-shelled kernels drying on clean yard mats; moisture dropping well.",
        createdAt: "2026-12-05T05:30:00.000Z",
      },
    ],
    distributorEnquiries: [
      {
        id: "dst-001",
        name: "Ramesh Babu",
        phone: "+91 98430 11298",
        email: "ramesh@greenleafmadurai.in",
        businessName: "GreenLeaf Organic Stores",
        city: "Madurai",
        district: "Madurai",
        businessType: "Organic / Health store",
        message: "We run 2 organic outlets in KK Nagar & Bypass Road. Looking for 1L and 500ml wood-pressed range.",
        status: "NEW",
        internalNotes: "High potential retail chain — call back today.",
        createdAt: "2026-12-05T05:45:00.000Z",
      },
      {
        id: "dst-002",
        name: "Kavitha Subramanian",
        phone: "+91 94421 66789",
        email: "kavitha.agencies@gmail.com",
        businessName: "Thenmozhi Agencies",
        city: "Trichy",
        district: "Tiruchirappalli",
        businessType: "Wholesale distributor",
        message: "Covering 45 supermarkets in Trichy. Please share dealer margin sheet and MOQ.",
        status: "SAMPLE_SENT",
        internalNotes: "Dispatched 3x 250ml tasting kit on 02 Dec.",
        createdAt: "2026-12-01T11:20:00.000Z",
      },
      {
        id: "dst-003",
        name: "Vigneshwaran M.",
        phone: "+91 97901 34521",
        email: "vignesh@kongufresh.co.in",
        businessName: "Kongu Fresh Supermarket",
        city: "Erode",
        district: "Erode",
        businessType: "Retail store / Supermarket",
        message: "Interested in monthly 120L cold-pressed groundnut and sesame supply.",
        status: "APPROVED",
        internalNotes: "Onboarded at Tier-B wholesale margin.",
        createdAt: "2026-11-24T13:10:00.000Z",
      },
    ],
    contactMessages: [
      {
        id: "msg-001",
        topic: "ORDER",
        name: "Lakshmi Priya",
        phone: "+91 98409 77312",
        email: "lakshmi.p@gmail.com",
        city: "Bengaluru",
        message: "Do you ship 5L cold pressed groundnut oil to Whitefield, Bengaluru? How many days for delivery?",
        status: "UNREAD",
        createdAt: "2026-12-05T04:20:00.000Z",
      },
      {
        id: "msg-002",
        topic: "BULK",
        name: "Chef Balaji",
        phone: "+91 94435 20194",
        email: "balajicaterers@gmail.com",
        city: "Madurai",
        message: "Need 60 litres of nallennai and 80 litres of groundnut oil for a January wedding catering order.",
        status: "READ",
        createdAt: "2026-12-03T16:15:00.000Z",
      },
    ],
    newsletterSubscribers: [
      { id: "sub-001", email: "anitha.mdu@gmail.com", createdAt: "2026-11-18T10:00:00.000Z" },
      { id: "sub-002", email: "priya.n@outlook.com", createdAt: "2026-11-25T14:22:00.000Z" },
      { id: "sub-003", email: "deepak.theni@gmail.com", createdAt: "2026-12-02T09:40:00.000Z" },
    ],
    siteSettings: {
      announcement: SITE.announcement,
      phone: SITE.phone,
      whatsappNumber: SITE.whatsappNumber,
      email: SITE.email,
      hours: SITE.hours,
      officeAddress: SITE.officeAddress,
      millAddress: SITE.millAddress,
      freeShippingAbove: "1600",
      nextPressingDay: "Tuesday, 08 Dec 2026",
    },
    auditLogs: [
      {
        id: "aud-001",
        actorEmail: superCreds.email,
        actorRole: "SUPER_ADMIN",
        action: "SEED_INIT",
        entityType: "SYSTEM",
        summary: "Initialized VIRUPPAM Admin Panel with 15 oil SKUs, 4 offers & mill logs.",
        createdAt: "2026-12-01T08:00:00.000Z",
      },
      {
        id: "aud-002",
        actorEmail: "stock.vaigai@viruppam.in",
        actorRole: "STOCK_CLERK",
        action: "STOCK_RESTOCK",
        entityType: "STOCK",
        summary: "Restocked +40 units of VRP-CP-GN-1L (Batch VRP-26W49-GN).",
        createdAt: "2026-12-03T11:20:00.000Z",
      },
      {
        id: "aud-003",
        actorEmail: "mill.manager@viruppam.in",
        actorRole: "MANAGER",
        action: "ORDER_DISPATCH",
        entityType: "ORDER",
        summary: "Marked order VRP-2612-104 (Sri Murugan Organic Mart) as DISPATCHED.",
        createdAt: "2026-12-04T15:10:00.000Z",
      },
    ],
  };
}
