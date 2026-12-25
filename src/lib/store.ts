import crypto from "crypto";
import fs from "fs";
import path from "path";
import type { Pool, RowDataPacket } from "mysql2/promise";
import {
  getDbMode,
  getTiDBPool,
  isTiDBConfigured,
  TIDB_TABLE_STATEMENTS,
} from "./db";
import { buildSeedData, type LocalDbShape } from "./seed-data";
import type {
  AdminPermission,
  AdminRole,
  AdminUserPublic,
  AdminUserRecord,
  AuditLog,
  BatchStage,
  ContactMessage,
  DashboardSummary,
  DiscountType,
  DistributorEnquiry,
  DistributorStatus,
  NewsletterSubscriber,
  OfferRecord,
  OfferScope,
  OrderChannel,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  PressingBatch,
  SiteSettingsMap,
  StockItem,
  StockLog,
} from "./admin-types";
import { SITE } from "@/data/site";
import { PRODUCTS } from "@/data/products";

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "local-db.json");

function canonicalViruppamImage(category: StockItem["category"], variantLabel: string): string {
  const product = PRODUCTS.find((p) => p.category === category && !p.slug.startsWith("wood-pressed-"));
  return product?.variants.find((variant) => variant.label === variantLabel)?.image || product?.image || `/images/viruppam-${category}-1l-front.webp`;
}

function normalizeLegacyViruppamItem(item: StockItem, knownSkus: Set<string>) {
  if (!item.productSlug.startsWith("cold-pressed-") || !item.productName.startsWith("Cold Pressed ")) return false;
  const targetSku = item.sku.replace(/^VRP-CP-/, "VRP-WP-");
  if (targetSku !== item.sku && !knownSkus.has(targetSku)) {
    knownSkus.delete(item.sku);
    item.sku = targetSku;
    knownSkus.add(targetSku);
  }
  item.productName = item.productName.replace(/^Cold Pressed /, "Wood Pressed ");
  item.method = "WOOD_PRESSED";
  item.image = canonicalViruppamImage(item.category, item.variantLabel);
  return true;
}

function makeId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
}

function toMySqlDateTime(iso?: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace("T", " ");
}

function fromDbDate(val: unknown): string {
  if (!val) return new Date().toISOString();
  const s = String(val);
  if (s.includes("T")) return s;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) {
    return s.replace(" ", "T") + "Z";
  }
  return s;
}

function parseJsonField<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return val as T;
  try {
    return JSON.parse(String(val)) as T;
  } catch {
    return fallback;
  }
}

function stripPassword(u: AdminUserRecord): AdminUserPublic {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...pub } = u;
  return pub;
}

// ============================================================================
// Local JSON Store Helpers (used automatically when TiDB env vars aren't set)
// ============================================================================
function readLocalDb(): LocalDbShape {
  try {
    if (!fs.existsSync(LOCAL_DB_PATH)) {
      const dir = path.dirname(LOCAL_DB_PATH);
      fs.mkdirSync(dir, { recursive: true });
      const seeded = buildSeedData();
      fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(seeded, null, 2), "utf8");
      return seeded;
    }
    const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDbShape>;
    const fallback = buildSeedData();
    return {
      adminUsers: parsed.adminUsers?.length ? parsed.adminUsers : fallback.adminUsers,
      stockItems: parsed.stockItems ?? fallback.stockItems,
      stockLogs: parsed.stockLogs ?? fallback.stockLogs,
      offers: parsed.offers ?? fallback.offers,
      orders: parsed.orders ?? fallback.orders,
      pressingBatches: parsed.pressingBatches ?? fallback.pressingBatches,
      distributorEnquiries: parsed.distributorEnquiries ?? fallback.distributorEnquiries,
      contactMessages: parsed.contactMessages ?? fallback.contactMessages,
      newsletterSubscribers: parsed.newsletterSubscribers ?? fallback.newsletterSubscribers,
      siteSettings: { ...fallback.siteSettings, ...(parsed.siteSettings ?? {}) },
      auditLogs: parsed.auditLogs ?? fallback.auditLogs,
    };
  } catch {
    return buildSeedData();
  }
}

function writeLocalDb(db: LocalDbShape): void {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = `${LOCAL_DB_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, LOCAL_DB_PATH);
}

async function syncCatalogStock(pool: Pool): Promise<void> {
  // Migrate the old Viruppam cold-pressed labels/placeholder photos in-place, preserving current prices, MRP, quantity, and history.
  const [natrinaiRows] = await pool.query<RowDataPacket[]>(
    "SELECT id, sku, category, variant_label FROM stock_items WHERE product_slug LIKE 'natrinai-%' AND (method = 'COLD_PRESSED' OR image LIKE '/images/oil-%' OR sku LIKE 'NTR-CP-%')"
  );
  for (const row of natrinaiRows) {
    const category = String(row.category) as StockItem["category"];
    const label = String(row.variant_label);
    const oldSku = String(row.sku);
    const targetSku = oldSku.replace(/^NTR-CP-/, "NTR-WP-");
    let safeSku = oldSku;
    if (targetSku !== oldSku) {
      const [targetRows] = await pool.query<RowDataPacket[]>("SELECT id FROM stock_items WHERE sku = ? LIMIT 1", [targetSku]);
      if (!targetRows.length) safeSku = targetSku;
    }
    const image = category === "groundnut"
      ? label === "1 L" ? "/images/brand-natrinai.webp" : "/images/natrinai-groundnut-500ml-front.webp"
      : `/images/natrinai-${category}-${label === "1 L" ? "1l" : "500ml"}-front.webp`;
    await pool.query("UPDATE stock_items SET sku = ?, method = 'WOOD_PRESSED', image = ? WHERE id = ?", [safeSku, image, String(row.id)]);
  }

  const [legacyViruppamRows] = await pool.query<RowDataPacket[]>(
    "SELECT id, sku, product_name, product_slug, category, variant_label FROM stock_items WHERE product_slug LIKE 'cold-pressed-%' AND product_name LIKE 'Cold Pressed %'"
  );
  for (const row of legacyViruppamRows) {
    const oldSku = String(row.sku);
    const targetSku = oldSku.replace(/^VRP-CP-/, "VRP-WP-");
    let safeSku = oldSku;
    if (targetSku !== oldSku) {
      const [targetRows] = await pool.query<RowDataPacket[]>("SELECT id FROM stock_items WHERE sku = ? LIMIT 1", [targetSku]);
      if (!targetRows.length) safeSku = targetSku;
    }
    const image = canonicalViruppamImage(String(row.category) as StockItem["category"], String(row.variant_label));
    await pool.query(
      "UPDATE stock_items SET sku = ?, product_name = ?, method = 'WOOD_PRESSED', image = ? WHERE id = ?",
      [safeSku, String(row.product_name).replace(/^Cold Pressed /, "Wood Pressed "), image, String(row.id)]
    );
  }

  // Insert newly introduced catalog SKUs without replacing prices, quantities, or any admin edits already stored in TiDB.
  const catalogSeed = buildSeedData().stockItems;
  for (const s of catalogSeed) {
    await pool.query(
      `INSERT IGNORE INTO stock_items
       (id, sku, product_slug, product_name, tamil_name, category, method, variant_label,
        litres_per_unit, price, mrp, stock_qty, low_stock_threshold, batch_code, packed_date, is_active, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.id, s.sku, s.productSlug, s.productName, s.tamilName, s.category, s.method, s.variantLabel,
       s.litresPerUnit, s.price, s.mrp, s.stockQty, s.lowStockThreshold, s.batchCode,
       s.packedDate || null, s.isActive ? 1 : 0, s.image]
    );
    if (s.image.startsWith("/images/viruppam-")) {
      await pool.query(
        "UPDATE stock_items SET image = ? WHERE sku = ? AND image IN ('/images/oil-groundnut.webp', '/images/oil-sesame.webp', '/images/oil-coconut.webp')",
        [s.image, s.sku]
      );
    }
  }

}

// ============================================================================
// TiDB Auto-Bootstrap (idempotent once per serverless instance)
// ============================================================================
export async function ensureTiDBReady(forceSeed = false): Promise<void> {
  if (!isTiDBConfigured()) return;
  if (globalThis.__viruppamTidbBootstrapped && !forceSeed) return;

  const pool = getTiDBPool();
  for (const stmt of TIDB_TABLE_STATEMENTS) {
    await pool.query(stmt);
  }

  const [countRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM admin_users"
  );
  const adminCount = Number(countRows[0]?.cnt ?? 0);

  if (adminCount === 0 || forceSeed) {
    const seed = buildSeedData();

    for (const u of seed.adminUsers) {
      await pool.query(
        `INSERT IGNORE INTO admin_users
         (id, name, email, phone, password_hash, role, permissions, status, last_login_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          u.id,
          u.name,
          u.email,
          u.phone,
          u.passwordHash,
          u.role,
          JSON.stringify(u.permissions),
          u.status,
          toMySqlDateTime(u.lastLoginAt),
          toMySqlDateTime(u.createdAt),
        ]
      );
    }

    const [stkCountRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM stock_items"
    );
    if (Number(stkCountRows[0]?.cnt ?? 0) === 0 || forceSeed) {
      for (const s of seed.stockItems) {
        await pool.query(
          `INSERT IGNORE INTO stock_items
           (id, sku, product_slug, product_name, tamil_name, category, method, variant_label,
            litres_per_unit, price, mrp, stock_qty, low_stock_threshold, batch_code, packed_date, is_active, image)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            s.id,
            s.sku,
            s.productSlug,
            s.productName,
            s.tamilName,
            s.category,
            s.method,
            s.variantLabel,
            s.litresPerUnit,
            s.price,
            s.mrp,
            s.stockQty,
            s.lowStockThreshold,
            s.batchCode,
            s.packedDate || null,
            s.isActive ? 1 : 0,
            s.image,
          ]
        );
      }
      for (const l of seed.stockLogs) {
        await pool.query(
          `INSERT IGNORE INTO stock_logs
           (id, stock_item_id, sku, product_label, delta, previous_qty, new_qty, reason, actor_email, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            l.id,
            l.stockItemId,
            l.sku,
            l.productLabel,
            l.delta,
            l.previousQty,
            l.newQty,
            l.reason,
            l.actorEmail,
            toMySqlDateTime(l.createdAt),
          ]
        );
      }
    }

    const [ofrCountRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM offers"
    );
    if (Number(ofrCountRows[0]?.cnt ?? 0) === 0 || forceSeed) {
      for (const o of seed.offers) {
        await pool.query(
          `INSERT IGNORE INTO offers
           (id, title, code, description, discount_type, discount_value, min_order_amount,
            max_discount, applies_to, usage_count, usage_limit, starts_at, ends_at,
            is_active, show_banner, banner_text, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            o.id,
            o.title,
            o.code,
            o.description,
            o.discountType,
            o.discountValue,
            o.minOrderAmount,
            o.maxDiscount,
            o.appliesTo,
            o.usageCount,
            o.usageLimit,
            o.startsAt,
            o.endsAt,
            o.isActive ? 1 : 0,
            o.showBanner ? 1 : 0,
            o.bannerText,
            toMySqlDateTime(o.createdAt),
          ]
        );
      }
    }

    const [ordCountRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM orders"
    );
    if (Number(ordCountRows[0]?.cnt ?? 0) === 0 || forceSeed) {
      for (const ord of seed.orders) {
        await pool.query(
          `INSERT IGNORE INTO orders
           (id, order_number, customer_name, customer_phone, customer_city, channel, items,
            subtotal, discount, offer_code, total_amount, payment_status, order_status, notes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ord.id,
            ord.orderNumber,
            ord.customerName,
            ord.customerPhone,
            ord.customerCity,
            ord.channel,
            JSON.stringify(ord.items),
            ord.subtotal,
            ord.discount,
            ord.offerCode,
            ord.totalAmount,
            ord.paymentStatus,
            ord.orderStatus,
            ord.notes,
            toMySqlDateTime(ord.createdAt),
          ]
        );
      }
    }

    const [bchCountRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM pressing_batches"
    );
    if (Number(bchCountRows[0]?.cnt ?? 0) === 0 || forceSeed) {
      for (const b of seed.pressingBatches) {
        await pool.query(
          `INSERT IGNORE INTO pressing_batches
           (id, batch_code, oil_category, method, seed_origin, raw_seed_kg, oil_yield_litres,
            press_temp_c, stage, pressed_date, operator_name, notes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            b.id,
            b.batchCode,
            b.oilCategory,
            b.method,
            b.seedOrigin,
            b.rawSeedKg,
            b.oilYieldLitres,
            b.pressTempC,
            b.stage,
            b.pressedDate,
            b.operatorName,
            b.notes,
            toMySqlDateTime(b.createdAt),
          ]
        );
      }
    }

    const [dstCountRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM distributor_enquiries"
    );
    if (Number(dstCountRows[0]?.cnt ?? 0) === 0 || forceSeed) {
      for (const d of seed.distributorEnquiries) {
        await pool.query(
          `INSERT IGNORE INTO distributor_enquiries
           (id, name, phone, email, business_name, city, district, business_type, message, status, internal_notes, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            d.id,
            d.name,
            d.phone,
            d.email,
            d.businessName,
            d.city,
            d.district,
            d.businessType,
            d.message,
            d.status,
            d.internalNotes,
            toMySqlDateTime(d.createdAt),
          ]
        );
      }
    }

    const [msgCountRows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM contact_messages"
    );
    if (Number(msgCountRows[0]?.cnt ?? 0) === 0 || forceSeed) {
      for (const m of seed.contactMessages) {
        await pool.query(
          `INSERT IGNORE INTO contact_messages
           (id, topic, name, phone, email, city, message, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            m.id,
            m.topic,
            m.name,
            m.phone,
            m.email,
            m.city,
            m.message,
            m.status,
            toMySqlDateTime(m.createdAt),
          ]
        );
      }
    }

    for (const sub of seed.newsletterSubscribers) {
      await pool.query(
        `INSERT IGNORE INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)`,
        [sub.id, sub.email, toMySqlDateTime(sub.createdAt)]
      );
    }

    for (const [k, v] of Object.entries(seed.siteSettings)) {
      await pool.query(
        `INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)`,
        [k, v]
      );
    }

    for (const a of seed.auditLogs) {
      await pool.query(
        `INSERT IGNORE INTO audit_logs (id, actor_email, actor_role, action, entity_type, summary, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          a.id,
          a.actorEmail,
          a.actorRole,
          a.action,
          a.entityType,
          a.summary,
          toMySqlDateTime(a.createdAt),
        ]
      );
    }
  }

  globalThis.__viruppamTidbBootstrapped = true;
}

// ============================================================================
// Row Mappers for TiDB
// ============================================================================
function mapAdminRow(r: RowDataPacket): AdminUserRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone || ""),
    passwordHash: String(r.password_hash),
    role: r.role as AdminRole,
    permissions: parseJsonField<AdminPermission[]>(r.permissions, []),
    status: r.status as "ACTIVE" | "SUSPENDED",
    lastLoginAt: r.last_login_at ? fromDbDate(r.last_login_at) : null,
    createdAt: fromDbDate(r.created_at),
  };
}

function mapStockRow(r: RowDataPacket): StockItem {
  return {
    id: String(r.id),
    sku: String(r.sku),
    productSlug: String(r.product_slug),
    productName: String(r.product_name),
    tamilName: String(r.tamil_name || ""),
    category: r.category,
    method: r.method,
    variantLabel: String(r.variant_label),
    litresPerUnit: Number(r.litres_per_unit || 1),
    price: Number(r.price),
    mrp: Number(r.mrp),
    stockQty: Number(r.stock_qty),
    lowStockThreshold: Number(r.low_stock_threshold),
    batchCode: String(r.batch_code || ""),
    packedDate: r.packed_date ? String(r.packed_date).slice(0, 10) : "",
    isActive: Boolean(r.is_active),
    image: String(r.image || "/images/oil-groundnut.webp"),
    updatedAt: fromDbDate(r.updated_at),
  };
}

function mapOfferRow(r: RowDataPacket): OfferRecord {
  return {
    id: String(r.id),
    title: String(r.title),
    code: String(r.code),
    description: String(r.description || ""),
    discountType: r.discount_type as DiscountType,
    discountValue: Number(r.discount_value),
    minOrderAmount: Number(r.min_order_amount),
    maxDiscount: r.max_discount !== null && r.max_discount !== undefined ? Number(r.max_discount) : null,
    appliesTo: r.applies_to as OfferScope,
    usageCount: Number(r.usage_count || 0),
    usageLimit: r.usage_limit !== null && r.usage_limit !== undefined ? Number(r.usage_limit) : null,
    startsAt: String(r.starts_at).slice(0, 10),
    endsAt: String(r.ends_at).slice(0, 10),
    isActive: Boolean(r.is_active),
    showBanner: Boolean(r.show_banner),
    bannerText: String(r.banner_text || ""),
    createdAt: fromDbDate(r.created_at),
  };
}

function mapOrderRow(r: RowDataPacket): OrderRecord {
  return {
    id: String(r.id),
    orderNumber: String(r.order_number),
    customerName: String(r.customer_name),
    customerPhone: String(r.customer_phone),
    customerCity: String(r.customer_city || ""),
    channel: r.channel as OrderChannel,
    items: parseJsonField<OrderLineItem[]>(r.items, []),
    subtotal: Number(r.subtotal),
    discount: Number(r.discount),
    offerCode: String(r.offer_code || ""),
    totalAmount: Number(r.total_amount),
    paymentStatus: r.payment_status as PaymentStatus,
    orderStatus: r.order_status as OrderStatus,
    notes: String(r.notes || ""),
    createdAt: fromDbDate(r.created_at),
  };
}

function mapBatchRow(r: RowDataPacket): PressingBatch {
  return {
    id: String(r.id),
    batchCode: String(r.batch_code),
    oilCategory: r.oil_category,
    method: r.method,
    seedOrigin: String(r.seed_origin || ""),
    rawSeedKg: Number(r.raw_seed_kg),
    oilYieldLitres: Number(r.oil_yield_litres),
    pressTempC: Number(r.press_temp_c),
    stage: r.stage as BatchStage,
    pressedDate: String(r.pressed_date).slice(0, 10),
    operatorName: String(r.operator_name || ""),
    notes: String(r.notes || ""),
    createdAt: fromDbDate(r.created_at),
  };
}

// ============================================================================
// Audit Logs
// ============================================================================
export async function appendAuditLog(entry: {
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  summary: string;
}): Promise<void> {
  const id = makeId("aud");
  const now = new Date().toISOString();
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO audit_logs (id, actor_email, actor_role, action, entity_type, summary, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, entry.actorEmail, entry.actorRole, entry.action, entry.entityType, entry.summary, toMySqlDateTime(now)]
    );
    return;
  }
  const db = readLocalDb();
  db.auditLogs.unshift({ id, ...entry, createdAt: now });
  db.auditLogs = db.auditLogs.slice(0, 150);
  writeLocalDb(db);
}

export async function listAuditLogs(limit = 50): Promise<AuditLog[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    return rows.map((r) => ({
      id: String(r.id),
      actorEmail: String(r.actor_email),
      actorRole: String(r.actor_role),
      action: String(r.action),
      entityType: String(r.entity_type),
      summary: String(r.summary),
      createdAt: fromDbDate(r.created_at),
    }));
  }
  return readLocalDb().auditLogs.slice(0, limit);
}

// ============================================================================
// Admin Users & Sub-Admins
// ============================================================================
export async function findAdminByEmailWithPassword(
  email: string
): Promise<AdminUserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM admin_users WHERE LOWER(email) = ? LIMIT 1",
      [normalized]
    );
    return rows[0] ? mapAdminRow(rows[0]) : null;
  }
  const db = readLocalDb();
  return db.adminUsers.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findAdminById(id: string): Promise<AdminUserPublic | null> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM admin_users WHERE id = ? LIMIT 1",
      [id]
    );
    return rows[0] ? stripPassword(mapAdminRow(rows[0])) : null;
  }
  const found = readLocalDb().adminUsers.find((u) => u.id === id);
  return found ? stripPassword(found) : null;
}

export async function touchAdminLastLogin(id: string): Promise<void> {
  const now = new Date().toISOString();
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query("UPDATE admin_users SET last_login_at = ? WHERE id = ?", [
      toMySqlDateTime(now),
      id,
    ]);
    return;
  }
  const db = readLocalDb();
  const u = db.adminUsers.find((x) => x.id === id);
  if (u) {
    u.lastLoginAt = now;
    writeLocalDb(db);
  }
}

export async function listAdminUsers(): Promise<AdminUserPublic[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM admin_users ORDER BY FIELD(role, 'SUPER_ADMIN','MANAGER','STOCK_CLERK','SALES','MARKETING'), created_at ASC"
    );
    return rows.map((r) => stripPassword(mapAdminRow(r)));
  }
  return readLocalDb().adminUsers.map(stripPassword);
}

export async function createAdminUser(input: {
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminPermission[];
}): Promise<AdminUserPublic> {
  const email = input.email.trim().toLowerCase();
  const existing = await findAdminByEmailWithPassword(email);
  if (existing) throw new Error("An admin with this email already exists.");

  const record: AdminUserRecord = {
    id: makeId("adm"),
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    passwordHash: input.passwordHash,
    role: input.role,
    permissions: input.permissions,
    status: "ACTIVE",
    lastLoginAt: null,
    createdAt: new Date().toISOString(),
  };

  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO admin_users (id, name, email, phone, password_hash, role, permissions, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.name,
        record.email,
        record.phone,
        record.passwordHash,
        record.role,
        JSON.stringify(record.permissions),
        record.status,
        toMySqlDateTime(record.createdAt),
      ]
    );
    return stripPassword(record);
  }
  const db = readLocalDb();
  db.adminUsers.push(record);
  writeLocalDb(db);
  return stripPassword(record);
}

export async function updateAdminUser(
  id: string,
  patch: {
    name?: string;
    phone?: string;
    role?: AdminRole;
    permissions?: AdminPermission[];
    status?: "ACTIVE" | "SUSPENDED";
    passwordHash?: string;
  }
): Promise<AdminUserPublic | null> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const fields: string[] = [];
    const vals: unknown[] = [];
    if (patch.name !== undefined) { fields.push("name = ?"); vals.push(patch.name.trim()); }
    if (patch.phone !== undefined) { fields.push("phone = ?"); vals.push(patch.phone.trim()); }
    if (patch.role !== undefined) { fields.push("role = ?"); vals.push(patch.role); }
    if (patch.permissions !== undefined) { fields.push("permissions = ?"); vals.push(JSON.stringify(patch.permissions)); }
    if (patch.status !== undefined) { fields.push("status = ?"); vals.push(patch.status); }
    if (patch.passwordHash !== undefined) { fields.push("password_hash = ?"); vals.push(patch.passwordHash); }
    if (fields.length > 0) {
      vals.push(id);
      await pool.query(`UPDATE admin_users SET ${fields.join(", ")} WHERE id = ?`, vals);
    }
    return findAdminById(id);
  }
  const db = readLocalDb();
  const u = db.adminUsers.find((x) => x.id === id);
  if (!u) return null;
  if (patch.name !== undefined) u.name = patch.name.trim();
  if (patch.phone !== undefined) u.phone = patch.phone.trim();
  if (patch.role !== undefined) u.role = patch.role;
  if (patch.permissions !== undefined) u.permissions = patch.permissions;
  if (patch.status !== undefined) u.status = patch.status;
  if (patch.passwordHash !== undefined) u.passwordHash = patch.passwordHash;
  writeLocalDb(db);
  return stripPassword(u);
}

export async function deleteAdminUser(id: string): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("DELETE FROM admin_users WHERE id = ?", [id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const before = db.adminUsers.length;
  db.adminUsers = db.adminUsers.filter((x) => x.id !== id);
  if (db.adminUsers.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// Stock Items & Logs
// ============================================================================
export async function listStockItems(): Promise<StockItem[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await syncCatalogStock(pool);
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM stock_items ORDER BY method ASC, category ASC, litres_per_unit ASC"
    );
    return rows.map(mapStockRow);
  }
  const db = readLocalDb();
  let added = false;
  const knownSkus = new Set(db.stockItems.map((item) => item.sku.toUpperCase()));
  const seedItems = buildSeedData().stockItems;
  for (const item of db.stockItems) {
    if (normalizeLegacyViruppamItem(item, knownSkus)) added = true;
    if (item.productSlug.startsWith("natrinai-")) {
      const targetSku = item.sku.replace(/^NTR-CP-/, "NTR-WP-");
      if (targetSku !== item.sku && !knownSkus.has(targetSku)) {
        knownSkus.delete(item.sku.toUpperCase());
        item.sku = targetSku;
        knownSkus.add(targetSku.toUpperCase());
        added = true;
      }
      const seed = seedItems.find((candidate) => candidate.sku === item.sku);
      if (seed && (item.method !== "WOOD_PRESSED" || item.image.startsWith("/images/oil-"))) {
        item.method = "WOOD_PRESSED";
        item.image = seed.image;
        added = true;
      }
    }
  }
  for (const seeded of seedItems) {
    const existing = db.stockItems.find((item) => item.sku.toUpperCase() === seeded.sku.toUpperCase());
    if (!existing) {
      db.stockItems.push(seeded);
      added = true;
    } else if (existing.image.startsWith("/images/oil-") && seeded.image.startsWith("/images/viruppam-")) {
      existing.image = seeded.image;
      existing.updatedAt = new Date().toISOString();
      added = true;
    }
  }
  if (added) writeLocalDb(db);
  return db.stockItems;
}

export async function listStockLogs(limit = 40): Promise<StockLog[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM stock_logs ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    return rows.map((r) => ({
      id: String(r.id),
      stockItemId: String(r.stock_item_id),
      sku: String(r.sku),
      productLabel: String(r.product_label),
      delta: Number(r.delta),
      previousQty: Number(r.previous_qty),
      newQty: Number(r.new_qty),
      reason: String(r.reason),
      actorEmail: String(r.actor_email),
      createdAt: fromDbDate(r.created_at),
    }));
  }
  return readLocalDb().stockLogs.slice(0, limit);
}

export async function createStockItem(
  input: Omit<StockItem, "id" | "updatedAt">,
  actorEmail: string
): Promise<StockItem> {
  const item: StockItem = {
    ...input,
    sku: input.sku.trim().toUpperCase(),
    id: makeId("stk"),
    updatedAt: new Date().toISOString(),
  };

  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO stock_items
       (id, sku, product_slug, product_name, tamil_name, category, method, variant_label,
        litres_per_unit, price, mrp, stock_qty, low_stock_threshold, batch_code, packed_date, is_active, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.id,
        item.sku,
        item.productSlug,
        item.productName,
        item.tamilName,
        item.category,
        item.method,
        item.variantLabel,
        item.litresPerUnit,
        item.price,
        item.mrp,
        item.stockQty,
        item.lowStockThreshold,
        item.batchCode,
        item.packedDate || null,
        item.isActive ? 1 : 0,
        item.image,
      ]
    );
    if (item.stockQty > 0) {
      await pool.query(
        `INSERT INTO stock_logs (id, stock_item_id, sku, product_label, delta, previous_qty, new_qty, reason, actor_email)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [makeId("slog"), item.id, item.sku, `${item.productName} (${item.variantLabel})`, item.stockQty, 0, item.stockQty, "Initial SKU created", actorEmail]
      );
    }
    return item;
  }

  const db = readLocalDb();
  if (db.stockItems.some((s) => s.sku.toUpperCase() === item.sku)) {
    throw new Error(`SKU '${item.sku}' already exists.`);
  }
  db.stockItems.push(item);
  if (item.stockQty > 0) {
    db.stockLogs.unshift({
      id: makeId("slog"),
      stockItemId: item.id,
      sku: item.sku,
      productLabel: `${item.productName} (${item.variantLabel})`,
      delta: item.stockQty,
      previousQty: 0,
      newQty: item.stockQty,
      reason: "Initial SKU created",
      actorEmail,
      createdAt: item.updatedAt,
    });
  }
  writeLocalDb(db);
  return item;
}

export async function updateStockItem(
  id: string,
  patch: {
    productName?: string;
    tamilName?: string;
    productSlug?: string;
    category?: StockItem["category"];
    method?: StockItem["method"];
    variantLabel?: string;
    litresPerUnit?: number;
    image?: string;
    price?: number;
    mrp?: number;
    stockQty?: number;
    delta?: number;
    lowStockThreshold?: number;
    batchCode?: string;
    packedDate?: string;
    isActive?: boolean;
    reason?: string;
  },
  actorEmail: string
): Promise<StockItem | null> {
  const now = new Date().toISOString();

  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM stock_items WHERE id = ? LIMIT 1",
      [id]
    );
    if (!rows[0]) return null;
    const prev = mapStockRow(rows[0]);
    const nextQty =
      patch.delta !== undefined
        ? Math.max(0, prev.stockQty + Math.trunc(patch.delta))
        : patch.stockQty !== undefined
        ? Math.max(0, Math.trunc(patch.stockQty))
        : prev.stockQty;

    const nextPrice = patch.price !== undefined ? Math.max(1, Math.trunc(patch.price)) : prev.price;
    const nextMrp = patch.mrp !== undefined ? Math.max(nextPrice, Math.trunc(patch.mrp)) : prev.mrp;
    const nextThreshold =
      patch.lowStockThreshold !== undefined
        ? Math.max(0, Math.trunc(patch.lowStockThreshold))
        : prev.lowStockThreshold;
    const nextBatch = patch.batchCode !== undefined ? patch.batchCode.trim() : prev.batchCode;
    const nextPacked = patch.packedDate !== undefined ? patch.packedDate : prev.packedDate;
    const nextActive = patch.isActive !== undefined ? patch.isActive : prev.isActive;
    const nextName = patch.productName?.trim() || prev.productName;
    const nextTamil = patch.tamilName?.trim() ?? prev.tamilName;
    const nextSlug = patch.productSlug?.trim() || prev.productSlug;
    const nextCategory = patch.category ?? prev.category;
    const nextMethod = patch.method ?? prev.method;
    const nextLabel = patch.variantLabel?.trim() || prev.variantLabel;
    const nextLitres = patch.litresPerUnit !== undefined ? Math.max(0.01, patch.litresPerUnit) : prev.litresPerUnit;
    const nextImage = patch.image?.trim() || prev.image;

    await pool.query(
      `UPDATE stock_items
       SET product_name = ?, tamil_name = ?, product_slug = ?, category = ?, method = ?, variant_label = ?, litres_per_unit = ?, image = ?, price = ?, mrp = ?, stock_qty = ?, low_stock_threshold = ?, batch_code = ?, packed_date = ?, is_active = ?
       WHERE id = ?`,
      [nextName, nextTamil, nextSlug, nextCategory, nextMethod, nextLabel, nextLitres, nextImage, nextPrice, nextMrp, nextQty, nextThreshold, nextBatch, nextPacked || null, nextActive ? 1 : 0, id]
    );

    const diff = nextQty - prev.stockQty;
    if (diff !== 0) {
      await pool.query(
        `INSERT INTO stock_logs (id, stock_item_id, sku, product_label, delta, previous_qty, new_qty, reason, actor_email, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          makeId("slog"),
          prev.id,
          prev.sku,
          `${prev.productName} (${prev.variantLabel})`,
          diff,
          prev.stockQty,
          nextQty,
          patch.reason?.trim() || (diff > 0 ? "Manual restock" : "Manual stock adjustment"),
          actorEmail,
          toMySqlDateTime(now),
        ]
      );
    }

    const [updated] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM stock_items WHERE id = ? LIMIT 1",
      [id]
    );
    return updated[0] ? mapStockRow(updated[0]) : null;
  }

  const db = readLocalDb();
  const item = db.stockItems.find((s) => s.id === id);
  if (!item) return null;
  const prevQty = item.stockQty;
  if (patch.delta !== undefined) {
    item.stockQty = Math.max(0, item.stockQty + Math.trunc(patch.delta));
  } else if (patch.stockQty !== undefined) {
    item.stockQty = Math.max(0, Math.trunc(patch.stockQty));
  }
  if (patch.productName !== undefined) item.productName = patch.productName.trim();
  if (patch.tamilName !== undefined) item.tamilName = patch.tamilName.trim();
  if (patch.productSlug !== undefined) item.productSlug = patch.productSlug.trim();
  if (patch.category !== undefined) item.category = patch.category;
  if (patch.method !== undefined) item.method = patch.method;
  if (patch.variantLabel !== undefined) item.variantLabel = patch.variantLabel.trim();
  if (patch.litresPerUnit !== undefined) item.litresPerUnit = Math.max(0.01, patch.litresPerUnit);
  if (patch.image !== undefined) item.image = patch.image.trim();
  if (patch.price !== undefined) item.price = Math.max(1, Math.trunc(patch.price));
  if (patch.mrp !== undefined) item.mrp = Math.max(item.price, Math.trunc(patch.mrp));
  if (patch.lowStockThreshold !== undefined) item.lowStockThreshold = Math.max(0, Math.trunc(patch.lowStockThreshold));
  if (patch.batchCode !== undefined) item.batchCode = patch.batchCode.trim();
  if (patch.packedDate !== undefined) item.packedDate = patch.packedDate;
  if (patch.isActive !== undefined) item.isActive = patch.isActive;
  item.updatedAt = now;

  const diff = item.stockQty - prevQty;
  if (diff !== 0) {
    db.stockLogs.unshift({
      id: makeId("slog"),
      stockItemId: item.id,
      sku: item.sku,
      productLabel: `${item.productName} (${item.variantLabel})`,
      delta: diff,
      previousQty: prevQty,
      newQty: item.stockQty,
      reason: patch.reason?.trim() || (diff > 0 ? "Manual restock" : "Manual stock adjustment"),
      actorEmail,
      createdAt: now,
    });
    db.stockLogs = db.stockLogs.slice(0, 200);
  }
  writeLocalDb(db);
  return item;
}

export async function deleteStockItem(id: string): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("DELETE FROM stock_items WHERE id = ?", [id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const before = db.stockItems.length;
  db.stockItems = db.stockItems.filter((s) => s.id !== id);
  if (db.stockItems.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// Offers & Coupons
// ============================================================================
export async function listOffers(): Promise<OfferRecord[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM offers ORDER BY is_active DESC, created_at DESC"
    );
    return rows.map(mapOfferRow);
  }
  return [...readLocalDb().offers].sort((a, b) => Number(b.isActive) - Number(a.isActive));
}

export async function createOffer(
  input: Omit<OfferRecord, "id" | "usageCount" | "createdAt">
): Promise<OfferRecord> {
  const offer: OfferRecord = {
    ...input,
    code: input.code.trim().toUpperCase().replace(/\s+/g, ""),
    id: makeId("ofr"),
    usageCount: 0,
    createdAt: new Date().toISOString(),
  };

  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    if (offer.showBanner) {
      await pool.query("UPDATE offers SET show_banner = 0");
    }
    await pool.query(
      `INSERT INTO offers
       (id, title, code, description, discount_type, discount_value, min_order_amount,
        max_discount, applies_to, usage_count, usage_limit, starts_at, ends_at,
        is_active, show_banner, banner_text, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
      [
        offer.id,
        offer.title,
        offer.code,
        offer.description,
        offer.discountType,
        offer.discountValue,
        offer.minOrderAmount,
        offer.maxDiscount,
        offer.appliesTo,
        offer.usageLimit,
        offer.startsAt,
        offer.endsAt,
        offer.isActive ? 1 : 0,
        offer.showBanner ? 1 : 0,
        offer.bannerText,
        toMySqlDateTime(offer.createdAt),
      ]
    );
    return offer;
  }

  const db = readLocalDb();
  if (db.offers.some((o) => o.code.toUpperCase() === offer.code)) {
    throw new Error(`Coupon code '${offer.code}' already exists.`);
  }
  if (offer.showBanner) {
    db.offers.forEach((o) => { o.showBanner = false; });
  }
  db.offers.unshift(offer);
  writeLocalDb(db);
  return offer;
}

export async function updateOffer(
  id: string,
  patch: Partial<Omit<OfferRecord, "id" | "createdAt">>
): Promise<OfferRecord | null> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    if (patch.showBanner === true) {
      await pool.query("UPDATE offers SET show_banner = 0 WHERE id != ?", [id]);
    }
    const map: Record<string, string> = {
      title: "title",
      code: "code",
      description: "description",
      discountType: "discount_type",
      discountValue: "discount_value",
      minOrderAmount: "min_order_amount",
      maxDiscount: "max_discount",
      appliesTo: "applies_to",
      usageCount: "usage_count",
      usageLimit: "usage_limit",
      startsAt: "starts_at",
      endsAt: "ends_at",
      isActive: "is_active",
      showBanner: "show_banner",
      bannerText: "banner_text",
    };
    const fields: string[] = [];
    const vals: unknown[] = [];
    for (const [k, col] of Object.entries(map)) {
      const val = (patch as Record<string, unknown>)[k];
      if (val !== undefined) {
        fields.push(`${col} = ?`);
        if (k === "isActive" || k === "showBanner") vals.push(val ? 1 : 0);
        else if (k === "code") vals.push(String(val).trim().toUpperCase().replace(/\s+/g, ""));
        else vals.push(val);
      }
    }
    if (fields.length > 0) {
      vals.push(id);
      await pool.query(`UPDATE offers SET ${fields.join(", ")} WHERE id = ?`, vals);
    }
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM offers WHERE id = ? LIMIT 1", [id]);
    return rows[0] ? mapOfferRow(rows[0]) : null;
  }

  const db = readLocalDb();
  const offer = db.offers.find((o) => o.id === id);
  if (!offer) return null;
  if (patch.showBanner === true) {
    db.offers.forEach((o) => { if (o.id !== id) o.showBanner = false; });
  }
  Object.assign(offer, patch);
  if (patch.code) offer.code = patch.code.trim().toUpperCase().replace(/\s+/g, "");
  writeLocalDb(db);
  return offer;
}

export async function deleteOffer(id: string): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("DELETE FROM offers WHERE id = ?", [id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const before = db.offers.length;
  db.offers = db.offers.filter((o) => o.id !== id);
  if (db.offers.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// Orders
// ============================================================================
export async function listOrders(): Promise<OrderRecord[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM orders ORDER BY created_at DESC"
    );
    return rows.map(mapOrderRow);
  }
  return [...readLocalDb().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createOrder(
  input: {
    customerName: string;
    customerPhone: string;
    customerCity: string;
    channel: OrderChannel;
    items: OrderLineItem[];
    discount: number;
    offerCode: string;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    notes: string;
    deductStock?: boolean;
  },
  actorEmail: string
): Promise<OrderRecord> {
  const subtotal = input.items.reduce((acc, i) => acc + i.unitPrice * i.qty, 0);
  const discount = Math.max(0, Math.min(subtotal, Math.trunc(input.discount || 0)));
  const totalAmount = Math.max(0, subtotal - discount);
  const ym = new Date().toISOString().slice(2, 7).replace("-", "");
  const rand = String(Math.floor(100 + Math.random() * 899));
  const order: OrderRecord = {
    id: makeId("ord"),
    orderNumber: `VRP-${ym}-${rand}`,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    customerCity: input.customerCity.trim(),
    channel: input.channel,
    items: input.items,
    subtotal,
    discount,
    offerCode: input.offerCode.trim().toUpperCase(),
    totalAmount,
    paymentStatus: input.paymentStatus,
    orderStatus: input.orderStatus,
    notes: input.notes.trim(),
    createdAt: new Date().toISOString(),
  };

  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO orders
       (id, order_number, customer_name, customer_phone, customer_city, channel, items,
        subtotal, discount, offer_code, total_amount, payment_status, order_status, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.id,
        order.orderNumber,
        order.customerName,
        order.customerPhone,
        order.customerCity,
        order.channel,
        JSON.stringify(order.items),
        order.subtotal,
        order.discount,
        order.offerCode,
        order.totalAmount,
        order.paymentStatus,
        order.orderStatus,
        order.notes,
        toMySqlDateTime(order.createdAt),
      ]
    );
    if (order.offerCode) {
      await pool.query(
        "UPDATE offers SET usage_count = usage_count + 1 WHERE code = ?",
        [order.offerCode]
      );
    }
  } else {
    const db = readLocalDb();
    db.orders.unshift(order);
    if (order.offerCode) {
      const ofr = db.offers.find((o) => o.code === order.offerCode);
      if (ofr) ofr.usageCount += 1;
    }
    writeLocalDb(db);
  }

  if (input.deductStock) {
    for (const line of input.items) {
      if (line.stockItemId && line.qty > 0) {
        await updateStockItem(
          line.stockItemId,
          { delta: -line.qty, reason: `Order #${order.orderNumber} (${order.customerName})` },
          actorEmail
        );
      }
    }
  }

  return order;
}

export async function updateOrder(
  id: string,
  patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus; notes?: string }
): Promise<OrderRecord | null> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const fields: string[] = [];
    const vals: unknown[] = [];
    if (patch.orderStatus) { fields.push("order_status = ?"); vals.push(patch.orderStatus); }
    if (patch.paymentStatus) { fields.push("payment_status = ?"); vals.push(patch.paymentStatus); }
    if (patch.notes !== undefined) { fields.push("notes = ?"); vals.push(patch.notes); }
    if (fields.length > 0) {
      vals.push(id);
      await pool.query(`UPDATE orders SET ${fields.join(", ")} WHERE id = ?`, vals);
    }
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM orders WHERE id = ? LIMIT 1", [id]);
    return rows[0] ? mapOrderRow(rows[0]) : null;
  }
  const db = readLocalDb();
  const ord = db.orders.find((o) => o.id === id);
  if (!ord) return null;
  if (patch.orderStatus) ord.orderStatus = patch.orderStatus;
  if (patch.paymentStatus) ord.paymentStatus = patch.paymentStatus;
  if (patch.notes !== undefined) ord.notes = patch.notes;
  writeLocalDb(db);
  return ord;
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("DELETE FROM orders WHERE id = ?", [id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const before = db.orders.length;
  db.orders = db.orders.filter((o) => o.id !== id);
  if (db.orders.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// Weekly Chekku Pressing Batches
// ============================================================================
export async function listBatches(): Promise<PressingBatch[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM pressing_batches ORDER BY pressed_date DESC, created_at DESC"
    );
    return rows.map(mapBatchRow);
  }
  return [...readLocalDb().pressingBatches].sort((a, b) =>
    b.pressedDate.localeCompare(a.pressedDate)
  );
}

export async function createBatch(
  input: Omit<PressingBatch, "id" | "createdAt">
): Promise<PressingBatch> {
  const batch: PressingBatch = {
    ...input,
    batchCode: input.batchCode.trim().toUpperCase(),
    id: makeId("bch"),
    createdAt: new Date().toISOString(),
  };
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO pressing_batches
       (id, batch_code, oil_category, method, seed_origin, raw_seed_kg, oil_yield_litres,
        press_temp_c, stage, pressed_date, operator_name, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        batch.id,
        batch.batchCode,
        batch.oilCategory,
        batch.method,
        batch.seedOrigin,
        batch.rawSeedKg,
        batch.oilYieldLitres,
        batch.pressTempC,
        batch.stage,
        batch.pressedDate,
        batch.operatorName,
        batch.notes,
        toMySqlDateTime(batch.createdAt),
      ]
    );
    return batch;
  }
  const db = readLocalDb();
  if (db.pressingBatches.some((b) => b.batchCode === batch.batchCode)) {
    throw new Error(`Batch code '${batch.batchCode}' already exists.`);
  }
  db.pressingBatches.unshift(batch);
  writeLocalDb(db);
  return batch;
}

export async function updateBatch(
  id: string,
  patch: Partial<Omit<PressingBatch, "id" | "createdAt">>
): Promise<PressingBatch | null> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const cols: Record<string, string> = {
      stage: "stage",
      oilYieldLitres: "oil_yield_litres",
      rawSeedKg: "raw_seed_kg",
      pressTempC: "press_temp_c",
      operatorName: "operator_name",
      notes: "notes",
    };
    const fields: string[] = [];
    const vals: unknown[] = [];
    for (const [k, col] of Object.entries(cols)) {
      const v = (patch as Record<string, unknown>)[k];
      if (v !== undefined) { fields.push(`${col} = ?`); vals.push(v); }
    }
    if (fields.length > 0) {
      vals.push(id);
      await pool.query(`UPDATE pressing_batches SET ${fields.join(", ")} WHERE id = ?`, vals);
    }
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM pressing_batches WHERE id = ? LIMIT 1", [id]);
    return rows[0] ? mapBatchRow(rows[0]) : null;
  }
  const db = readLocalDb();
  const b = db.pressingBatches.find((x) => x.id === id);
  if (!b) return null;
  Object.assign(b, patch);
  writeLocalDb(db);
  return b;
}

export async function deleteBatch(id: string): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("DELETE FROM pressing_batches WHERE id = ?", [id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const before = db.pressingBatches.length;
  db.pressingBatches = db.pressingBatches.filter((x) => x.id !== id);
  if (db.pressingBatches.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// Distributor Enquiries (Connected to Public DistributorForm)
// ============================================================================
export async function listDistributors(): Promise<DistributorEnquiry[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM distributor_enquiries ORDER BY created_at DESC"
    );
    return rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      phone: String(r.phone),
      email: String(r.email || ""),
      businessName: String(r.business_name || ""),
      city: String(r.city),
      district: String(r.district),
      businessType: String(r.business_type),
      message: String(r.message || ""),
      status: r.status as DistributorStatus,
      internalNotes: String(r.internal_notes || ""),
      createdAt: fromDbDate(r.created_at),
    }));
  }
  return [...readLocalDb().distributorEnquiries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createDistributorEnquiry(input: {
  name: string;
  phone: string;
  email?: string;
  businessName?: string;
  city: string;
  district: string;
  businessType: string;
  message?: string;
}): Promise<DistributorEnquiry> {
  const item: DistributorEnquiry = {
    id: makeId("dst"),
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: (input.email || "").trim(),
    businessName: (input.businessName || "").trim(),
    city: input.city.trim(),
    district: input.district.trim(),
    businessType: input.businessType.trim(),
    message: (input.message || "").trim(),
    status: "NEW",
    internalNotes: "",
    createdAt: new Date().toISOString(),
  };

  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO distributor_enquiries
       (id, name, phone, email, business_name, city, district, business_type, message, status, internal_notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', '', ?)`,
      [item.id, item.name, item.phone, item.email, item.businessName, item.city, item.district, item.businessType, item.message, toMySqlDateTime(item.createdAt)]
    );
    return item;
  }
  const db = readLocalDb();
  db.distributorEnquiries.unshift(item);
  writeLocalDb(db);
  return item;
}

export async function updateDistributorEnquiry(
  id: string,
  patch: { status?: DistributorStatus; internalNotes?: string }
): Promise<DistributorEnquiry | null> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const fields: string[] = [];
    const vals: unknown[] = [];
    if (patch.status) { fields.push("status = ?"); vals.push(patch.status); }
    if (patch.internalNotes !== undefined) { fields.push("internal_notes = ?"); vals.push(patch.internalNotes); }
    if (fields.length > 0) {
      vals.push(id);
      await pool.query(`UPDATE distributor_enquiries SET ${fields.join(", ")} WHERE id = ?`, vals);
    }
    const all = await listDistributors();
    return all.find((x) => x.id === id) ?? null;
  }
  const db = readLocalDb();
  const d = db.distributorEnquiries.find((x) => x.id === id);
  if (!d) return null;
  if (patch.status) d.status = patch.status;
  if (patch.internalNotes !== undefined) d.internalNotes = patch.internalNotes;
  writeLocalDb(db);
  return d;
}

// ============================================================================
// Contact Messages & Newsletter Subscribers
// ============================================================================
export async function listContactMessages(): Promise<ContactMessage[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM contact_messages ORDER BY created_at DESC"
    );
    return rows.map((r) => ({
      id: String(r.id),
      topic: r.topic as "GENERAL" | "ORDER" | "BULK",
      name: String(r.name),
      phone: String(r.phone),
      email: String(r.email || ""),
      city: String(r.city || ""),
      message: String(r.message),
      status: r.status as "UNREAD" | "READ" | "REPLIED",
      createdAt: fromDbDate(r.created_at),
    }));
  }
  return [...readLocalDb().contactMessages].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createContactMessage(input: {
  topic: "GENERAL" | "ORDER" | "BULK";
  name: string;
  phone: string;
  email?: string;
  city?: string;
  message: string;
}): Promise<ContactMessage> {
  const item: ContactMessage = {
    id: makeId("msg"),
    topic: input.topic,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: (input.email || "").trim(),
    city: (input.city || "").trim(),
    message: input.message.trim(),
    status: "UNREAD",
    createdAt: new Date().toISOString(),
  };
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      `INSERT INTO contact_messages (id, topic, name, phone, email, city, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'UNREAD', ?)`,
      [item.id, item.topic, item.name, item.phone, item.email, item.city, item.message, toMySqlDateTime(item.createdAt)]
    );
    return item;
  }
  const db = readLocalDb();
  db.contactMessages.unshift(item);
  writeLocalDb(db);
  return item;
}

export async function updateContactMessageStatus(
  id: string,
  status: "UNREAD" | "READ" | "REPLIED"
): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("UPDATE contact_messages SET status = ? WHERE id = ?", [status, id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const m = db.contactMessages.find((x) => x.id === id);
  if (!m) return false;
  m.status = status;
  writeLocalDb(db);
  return true;
}

export async function listSubscribers(): Promise<NewsletterSubscriber[]> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM newsletter_subscribers ORDER BY created_at DESC"
    );
    return rows.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      createdAt: fromDbDate(r.created_at),
    }));
  }
  return [...readLocalDb().newsletterSubscribers].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function addSubscriber(email: string): Promise<NewsletterSubscriber> {
  const normalized = email.trim().toLowerCase();
  const item: NewsletterSubscriber = {
    id: makeId("sub"),
    email: normalized,
    createdAt: new Date().toISOString(),
  };
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    await pool.query(
      "INSERT IGNORE INTO newsletter_subscribers (id, email, created_at) VALUES (?, ?, ?)",
      [item.id, item.email, toMySqlDateTime(item.createdAt)]
    );
    return item;
  }
  const db = readLocalDb();
  const exists = db.newsletterSubscribers.find((s) => s.email === normalized);
  if (exists) return exists;
  db.newsletterSubscribers.unshift(item);
  writeLocalDb(db);
  return item;
}

export async function deleteSubscriber(id: string): Promise<boolean> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [res] = await pool.query("DELETE FROM newsletter_subscribers WHERE id = ?", [id]);
    return (res as { affectedRows?: number }).affectedRows === 1;
  }
  const db = readLocalDb();
  const before = db.newsletterSubscribers.length;
  db.newsletterSubscribers = db.newsletterSubscribers.filter((s) => s.id !== id);
  if (db.newsletterSubscribers.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ============================================================================
// Site Settings
// ============================================================================
const DEFAULT_SETTINGS: SiteSettingsMap = {
  announcement: SITE.announcement,
  phone: SITE.phone,
  whatsappNumber: SITE.whatsappNumber,
  email: SITE.email,
  hours: SITE.hours,
  officeAddress: SITE.officeAddress,
  millAddress: SITE.millAddress,
  freeShippingAbove: "1600",
  nextPressingDay: "Tuesday, 08 Dec 2026",
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    const [rows] = await pool.query<RowDataPacket[]>("SELECT setting_key, setting_value FROM site_settings");
    const result: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const r of rows) {
      result[String(r.setting_key)] = String(r.setting_value);
    }
    return result as unknown as SiteSettingsMap;
  }
  return { ...DEFAULT_SETTINGS, ...readLocalDb().siteSettings };
}

export async function saveSiteSettings(
  patch: Partial<SiteSettingsMap>
): Promise<SiteSettingsMap> {
  if (isTiDBConfigured()) {
    await ensureTiDBReady();
    const pool = getTiDBPool();
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) continue;
      await pool.query(
        `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [k, String(v)]
      );
    }
    return getSiteSettings();
  }
  const db = readLocalDb();
  db.siteSettings = { ...db.siteSettings, ...patch };
  writeLocalDb(db);
  return db.siteSettings;
}

// ============================================================================
// Dashboard Aggregator
// ============================================================================
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [stock, offers, orders, batches, distributors, messages, subscribers, admins, logs] =
    await Promise.all([
      listStockItems(),
      listOffers(),
      listOrders(),
      listBatches(),
      listDistributors(),
      listContactMessages(),
      listSubscribers(),
      listAdminUsers(),
      listAuditLogs(8),
    ]);

  const nonCancelled = orders.filter((o) => o.orderStatus !== "CANCELLED");
  const totalRevenue = nonCancelled.reduce((s, o) => s + o.totalAmount, 0);
  const paidRevenue = nonCancelled
    .filter((o) => o.paymentStatus === "PAID")
    .reduce((s, o) => s + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) =>
    ["NEW", "CONFIRMED", "PACKED"].includes(o.orderStatus)
  ).length;

  const totalStockUnits = stock.reduce((s, i) => s + i.stockQty, 0);
  const totalStockLitres = Math.round(
    stock.reduce((s, i) => s + i.stockQty * i.litresPerUnit, 0) * 10
  ) / 10;
  const stockValuation = stock.reduce((s, i) => s + i.stockQty * i.price, 0);
  const lowStockItems = stock
    .filter((i) => i.stockQty <= i.lowStockThreshold)
    .sort((a, b) => a.stockQty - b.stockQty);
  const outOfStockCount = stock.filter((i) => i.stockQty === 0).length;

  const today = new Date().toISOString().slice(0, 10);
  const activeOffers = offers.filter(
    (o) => o.isActive && o.endsAt >= today
  ).length;

  const newDistributors = distributors.filter((d) => d.status === "NEW").length;
  const unreadMessages = messages.filter((m) => m.status === "UNREAD").length;
  const activeSubAdmins = admins.filter((a) => a.status === "ACTIVE").length;
  const recentPressedLitres = Math.round(
    batches.slice(0, 6).reduce((s, b) => s + b.oilYieldLitres, 0)
  );

  const catMeta: {
    category: "groundnut" | "sesame" | "coconut";
    label: string;
    color: string;
  }[] = [
    { category: "groundnut", label: "Groundnut", color: "#D6A13B" },
    { category: "coconut", label: "Coconut", color: "#234B35" },
    { category: "sesame", label: "Sesame", color: "#9C5E18" },
  ];

  const stockByCategory = catMeta.map((cm) => {
    const items = stock.filter((s) => s.category === cm.category);
    return {
      ...cm,
      units: items.reduce((sum, i) => sum + i.stockQty, 0),
      litres: Math.round(items.reduce((sum, i) => sum + i.stockQty * i.litresPerUnit, 0)),
      value: items.reduce((sum, i) => sum + i.stockQty * i.price, 0),
    };
  });

  // Historical baseline + live current-month orders reflected in Dec
  const liveCold = nonCancelled.reduce(
    (sum, o) =>
      sum +
      o.items
        .filter((l) => l.sku.includes("-CP-"))
        .reduce((a, l) => a + l.unitPrice * l.qty, 0),
    0
  );
  const liveWood = nonCancelled.reduce(
    (sum, o) =>
      sum +
      o.items
        .filter((l) => l.sku.includes("-WP-"))
        .reduce((a, l) => a + l.unitPrice * l.qty, 0),
    0
  );

  const monthlySeries = [
    { month: "Jul", coldRevenue: 62000, woodRevenue: 31000, litres: 245 },
    { month: "Aug", coldRevenue: 68500, woodRevenue: 36200, litres: 274 },
    { month: "Sep", coldRevenue: 74000, woodRevenue: 41800, litres: 302 },
    { month: "Oct", coldRevenue: 92400, woodRevenue: 54600, litres: 386 },
    { month: "Nov", coldRevenue: 86200, woodRevenue: 49100, litres: 358 },
    {
      month: "Dec",
      coldRevenue: Math.max(48000, 34000 + liveCold),
      woodRevenue: Math.max(29000, 21000 + liveWood),
      litres: Math.max(220, recentPressedLitres),
    },
  ];

  return {
    dbMode: getDbMode(),
    kpis: {
      totalRevenue,
      paidRevenue,
      totalOrders: orders.length,
      pendingOrders,
      totalStockUnits,
      totalStockLitres,
      stockValuation,
      lowStockCount: lowStockItems.length,
      outOfStockCount,
      activeOffers,
      newDistributors,
      totalDistributors: distributors.length,
      unreadMessages,
      subscribersCount: subscribers.length,
      activeSubAdmins,
      recentPressedLitres,
    },
    monthlySeries,
    stockByCategory,
    lowStockItems: lowStockItems.slice(0, 6),
    recentOrders: orders.slice(0, 5),
    recentDistributors: distributors.slice(0, 4),
    recentBatches: batches.slice(0, 4),
    recentLogs: logs,
  };
}
