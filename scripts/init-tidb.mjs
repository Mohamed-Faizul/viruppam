#!/usr/bin/env node
/**
 * VIRUPPAM — TiDB Cloud Schema & Initial Seed Script
 * Usage:
 *   1. Fill DATABASE_URL (or TIDB_HOST/USER/PASSWORD) inside .env
 *   2. Run: npm run db:init
 */
import crypto from "crypto";
import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";

// Lightweight .env reader (no extra dotenv dependency needed)
function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function getConnectionConfig() {
  const rawUrl = (process.env.DATABASE_URL || "").trim();
  if (rawUrl && rawUrl.startsWith("mysql")) {
    const u = new URL(rawUrl);
    const db = u.pathname.replace(/^\//, "") || "viruppam";
    return {
      host: u.hostname,
      port: u.port ? Number(u.port) : 4000,
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: db,
      ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      multipleStatements: true,
    };
  }
  const host = (process.env.TIDB_HOST || "").trim();
  const user = (process.env.TIDB_USER || "").trim();
  if (!host || !user) {
    throw new Error(
      "TiDB credentials not found. Set DATABASE_URL or TIDB_HOST + TIDB_USER + TIDB_PASSWORD in .env first."
    );
  }
  return {
    host,
    port: Number(process.env.TIDB_PORT || 4000),
    user,
    password: process.env.TIDB_PASSWORD || "",
    database: (process.env.TIDB_DATABASE || "viruppam").trim(),
    ssl:
      process.env.TIDB_SSL === "false"
        ? undefined
        : { minVersion: "TLSv1.2", rejectUnauthorized: true },
    multipleStatements: true,
  };
}

async function main() {
  loadEnvFile();
  const cfg = getConnectionConfig();
  const targetDb = cfg.database;
  console.log(`→ Connecting to TiDB Cloud at ${cfg.host}:${cfg.port}...`);

  // Connect without database first so CREATE DATABASE IF NOT EXISTS works
  const conn = await mysql.createConnection({ ...cfg, database: undefined });
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${targetDb}\` DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci`
  );
  await conn.query(`USE \`${targetDb}\``);
  console.log(`✓ Database \`${targetDb}\` ready.`);

  // Apply database/schema.sql (skip hardcoded CREATE DATABASE / USE lines)
  const schemaPath = path.join(process.cwd(), "database", "schema.sql");
  const rawSql = fs.readFileSync(schemaPath, "utf8");
  const cleaned = rawSql
    .replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;/gi, "")
    .replace(/USE\s+\w+\s*;/gi, "");
  await conn.query(cleaned);
  console.log("✓ All 11 tables created / verified.");

  // Seed Super Admin (idempotent)
  const adminEmail = (process.env.ADMIN_EMAIL || "ennembodi@gmail.com")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "bodi9965";
  const adminName = (process.env.ADMIN_NAME || "VIRUPPAM Owner").trim();
  const allPerms = JSON.stringify([
    "dashboard",
    "stock",
    "offers",
    "orders",
    "batches",
    "distributors",
    "messages",
    "sub_admins",
    "settings",
  ]);

  await conn.query(
    `INSERT IGNORE INTO admin_users
     (id, name, email, phone, password_hash, role, permissions, status)
     VALUES ('adm-super-001', ?, ?, '+91 76397 81546', ?, 'SUPER_ADMIN', ?, 'ACTIVE')`,
    [adminName, adminEmail, hashPassword(adminPassword), allPerms]
  );
  console.log(`✓ Super Admin ensured: ${adminEmail}`);

  // Seed 15 authentic VIRUPPAM oil SKUs
  const skus = [
    ["stk-001", "VRP-CP-GN-500", "cold-pressed-groundnut-oil", "Cold Pressed Groundnut Oil", "செக்கு கடலை எண்ணெய்", "groundnut", "COLD_PRESSED", "500 ml", 0.5, 190, 210, 68, 20, "VRP-26W49-GN", "/images/oil-groundnut.webp"],
    ["stk-002", "VRP-CP-GN-1L", "cold-pressed-groundnut-oil", "Cold Pressed Groundnut Oil", "செக்கு கடலை எண்ணெய்", "groundnut", "COLD_PRESSED", "1 L", 1.0, 360, 400, 54, 20, "VRP-26W49-GN", "/images/oil-groundnut.webp"],
    ["stk-003", "VRP-CP-GN-5L", "cold-pressed-groundnut-oil", "Cold Pressed Groundnut Oil", "செக்கு கடலை எண்ணெய்", "groundnut", "COLD_PRESSED", "5 L", 5.0, 1700, 1900, 11, 12, "VRP-26W49-GN", "/images/oil-groundnut.webp"],
    ["stk-004", "VRP-CP-SS-500", "cold-pressed-sesame-oil", "Cold Pressed Sesame Oil", "செக்கு நல்லெண்ணெய்", "sesame", "COLD_PRESSED", "500 ml", 0.5, 240, 270, 42, 18, "VRP-26W49-SS", "/images/oil-sesame.webp"],
    ["stk-005", "VRP-CP-SS-1L", "cold-pressed-sesame-oil", "Cold Pressed Sesame Oil", "செக்கு நல்லெண்ணெய்", "sesame", "COLD_PRESSED", "1 L", 1.0, 460, 520, 36, 15, "VRP-26W49-SS", "/images/oil-sesame.webp"],
    ["stk-006", "VRP-CP-SS-5L", "cold-pressed-sesame-oil", "Cold Pressed Sesame Oil", "செக்கு நல்லெண்ணெய்", "sesame", "COLD_PRESSED", "5 L", 5.0, 2200, 2450, 8, 10, "VRP-26W48-SS", "/images/oil-sesame.webp"],
    ["stk-007", "VRP-CP-CC-500", "cold-pressed-coconut-oil", "Cold Pressed Coconut Oil", "செக்கு தேங்காய் எண்ணெய்", "coconut", "COLD_PRESSED", "500 ml", 0.5, 230, 260, 75, 20, "VRP-26W49-CC", "/images/oil-coconut.webp"],
    ["stk-008", "VRP-CP-CC-1L", "cold-pressed-coconut-oil", "Cold Pressed Coconut Oil", "செக்கு தேங்காய் எண்ணெய்", "coconut", "COLD_PRESSED", "1 L", 1.0, 440, 490, 49, 18, "VRP-26W49-CC", "/images/oil-coconut.webp"],
    ["stk-009", "VRP-CP-CC-5L", "cold-pressed-coconut-oil", "Cold Pressed Coconut Oil", "செக்கு தேங்காய் எண்ணெய்", "coconut", "COLD_PRESSED", "5 L", 5.0, 2100, 2350, 14, 10, "VRP-26W48-CC", "/images/oil-coconut.webp"],
    ["stk-010", "VRP-WP-GN-500", "wood-pressed-groundnut-oil", "Wood Pressed Groundnut Oil", "மரச்செக்கு கடலை எண்ணெய்", "groundnut", "WOOD_PRESSED", "500 ml", 0.5, 210, 235, 24, 15, "VRP-26W49-WGN", "/images/oil-groundnut.webp"],
    ["stk-011", "VRP-WP-GN-1L", "wood-pressed-groundnut-oil", "Wood Pressed Groundnut Oil", "மரச்செக்கு கடலை எண்ணெய்", "groundnut", "WOOD_PRESSED", "1 L", 1.0, 400, 450, 12, 15, "VRP-26W49-WGN", "/images/oil-groundnut.webp"],
    ["stk-012", "VRP-WP-SS-500", "wood-pressed-sesame-oil", "Wood Pressed Sesame Oil", "மரச்செக்கு நல்லெண்ணெய்", "sesame", "WOOD_PRESSED", "500 ml", 0.5, 270, 300, 19, 12, "VRP-26W48-WSS", "/images/oil-sesame.webp"],
    ["stk-013", "VRP-WP-SS-1L", "wood-pressed-sesame-oil", "Wood Pressed Sesame Oil", "மரச்செக்கு நல்லெண்ணெய்", "sesame", "WOOD_PRESSED", "1 L", 1.0, 520, 580, 6, 12, "VRP-26W48-WSS", "/images/oil-sesame.webp"],
    ["stk-014", "VRP-WP-CC-500", "wood-pressed-coconut-oil", "Wood Pressed Coconut Oil", "மரச்செக்கு தேங்காய் எண்ணெய்", "coconut", "WOOD_PRESSED", "500 ml", 0.5, 250, 280, 31, 12, "VRP-26W49-WCC", "/images/oil-coconut.webp"],
    ["stk-015", "VRP-WP-CC-1L", "wood-pressed-coconut-oil", "Wood Pressed Coconut Oil", "மரச்செக்கு தேங்காய் எண்ணெய்", "coconut", "WOOD_PRESSED", "1 L", 1.0, 480, 530, 22, 12, "VRP-26W49-WCC", "/images/oil-coconut.webp"],
  ];

  for (const s of skus) {
    await conn.query(
      `INSERT IGNORE INTO stock_items
       (id, sku, product_slug, product_name, tamil_name, category, method, variant_label,
        litres_per_unit, price, mrp, stock_qty, low_stock_threshold, batch_code, packed_date, is_active, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '2026-12-03', 1, ?)`,
      s
    );
  }
  console.log("✓ 15 VIRUPPAM oil SKUs seeded.");

  // Seed default storefront settings
  const defaults = [
    ["announcement", "Freshly pressed every week in Theni · Distributor enquiries welcome"],
    ["phone", "+91 76397 81546"],
    ["whatsappNumber", "917639781546"],
    ["email", "ksoilmill2018@gmail.com"],
    ["hours", "Mon – Sat, 9:00 AM – 7:00 PM"],
    ["officeAddress", "15/4/12A/3, SAR Complex, 1st Floor, Boothipuram Road, Theni – 625531, Tamil Nadu, India"],
    ["millAddress", "No. 487, Muthalakkampatti, Vaigai Dam, Periyakulam, Theni District, Tamil Nadu"],
    ["freeShippingAbove", "1600"],
    ["nextPressingDay", "Tuesday, 08 Dec 2026"],
  ];
  for (const [k, v] of defaults) {
    await conn.query(
      "INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)",
      [k, v]
    );
  }
  console.log("✓ Storefront settings seeded.");

  const [ver] = await conn.query("SELECT VERSION() AS ver");
  console.log(`Done! Connected server version: ${ver[0]?.ver}`);
  await conn.end();
}

main().catch((err) => {
  console.error("✗ TiDB init failed:", err.message);
  process.exit(1);
});
