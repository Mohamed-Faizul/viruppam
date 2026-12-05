import mysql, { type Pool } from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var __viruppamTidbPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __viruppamTidbBootstrapped: boolean | undefined;
}

export function isTiDBConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  const host = process.env.TIDB_HOST?.trim();
  const user = process.env.TIDB_USER?.trim();
  return Boolean(
    (url && url.startsWith("mysql")) || (host && user)
  );
}

export function getDbMode(): "tidb" | "local" {
  return isTiDBConfigured() ? "tidb" : "local";
}

function parseDatabaseUrl(rawUrl: string): mysql.PoolOptions {
  const u = new URL(rawUrl);
  const database = u.pathname.replace(/^\//, "") || "viruppam";
  const useSsl =
    process.env.TIDB_SSL !== "false" &&
    (u.hostname.includes("tidbcloud.com") ||
      u.searchParams.has("ssl") ||
      u.searchParams.get("sslaccept") === "strict" ||
      process.env.TIDB_SSL === "true");

  return {
    host: u.hostname,
    port: u.port ? Number(u.port) : 4000,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database,
    ssl: useSsl
      ? {
          minVersion: "TLSv1.2",
          rejectUnauthorized: true,
        }
      : undefined,
    waitForConnections: true,
    connectionLimit: 5,
    maxIdle: 3,
    idleTimeout: 30000,
    enableKeepAlive: true,
    dateStrings: true,
  };
}

export function getTiDBPool(): Pool {
  if (!isTiDBConfigured()) {
    throw new Error("TiDB environment variables are not configured.");
  }

  if (!globalThis.__viruppamTidbPool) {
    const rawUrl = process.env.DATABASE_URL?.trim();
    const options: mysql.PoolOptions =
      rawUrl && rawUrl.startsWith("mysql")
        ? parseDatabaseUrl(rawUrl)
        : {
            host: process.env.TIDB_HOST!.trim(),
            port: Number(process.env.TIDB_PORT || 4000),
            user: process.env.TIDB_USER!.trim(),
            password: process.env.TIDB_PASSWORD || "",
            database: (process.env.TIDB_DATABASE || "viruppam").trim(),
            ssl:
              process.env.TIDB_SSL === "false"
                ? undefined
                : {
                    minVersion: "TLSv1.2",
                    rejectUnauthorized: true,
                  },
            waitForConnections: true,
            connectionLimit: 5,
            maxIdle: 3,
            idleTimeout: 30000,
            enableKeepAlive: true,
            dateStrings: true,
          };

    globalThis.__viruppamTidbPool = mysql.createPool(options);
  }

  return globalThis.__viruppamTidbPool;
}

export const TIDB_TABLE_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    phone VARCHAR(40) DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('SUPER_ADMIN', 'MANAGER', 'STOCK_CLERK', 'SALES', 'MARKETING') NOT NULL DEFAULT 'MANAGER',
    permissions JSON NOT NULL,
    status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS stock_items (
    id VARCHAR(36) PRIMARY KEY,
    sku VARCHAR(40) NOT NULL UNIQUE,
    product_slug VARCHAR(120) NOT NULL,
    product_name VARCHAR(160) NOT NULL,
    tamil_name VARCHAR(160) NOT NULL DEFAULT '',
    category ENUM('groundnut', 'sesame', 'coconut') NOT NULL,
    method ENUM('COLD_PRESSED', 'WOOD_PRESSED') NOT NULL,
    variant_label VARCHAR(40) NOT NULL,
    litres_per_unit DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    price INT NOT NULL,
    mrp INT NOT NULL,
    stock_qty INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 15,
    batch_code VARCHAR(60) NOT NULL DEFAULT '',
    packed_date DATE NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    image VARCHAR(255) NOT NULL DEFAULT '/images/oil-groundnut.webp',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS stock_logs (
    id VARCHAR(36) PRIMARY KEY,
    stock_item_id VARCHAR(36) NOT NULL,
    sku VARCHAR(40) NOT NULL,
    product_label VARCHAR(180) NOT NULL,
    delta INT NOT NULL,
    previous_qty INT NOT NULL,
    new_qty INT NOT NULL,
    reason VARCHAR(200) NOT NULL,
    actor_email VARCHAR(190) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS offers (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    code VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(320) DEFAULT '',
    discount_type ENUM('PERCENT', 'FLAT', 'FREE_SHIPPING') NOT NULL DEFAULT 'PERCENT',
    discount_value INT NOT NULL DEFAULT 0,
    min_order_amount INT NOT NULL DEFAULT 0,
    max_discount INT NULL,
    applies_to ENUM('ALL', 'COLD_PRESSED', 'WOOD_PRESSED', 'groundnut', 'sesame', 'coconut') NOT NULL DEFAULT 'ALL',
    usage_count INT NOT NULL DEFAULT 0,
    usage_limit INT NULL,
    starts_at DATE NOT NULL,
    ends_at DATE NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    show_banner TINYINT(1) NOT NULL DEFAULT 0,
    banner_text VARCHAR(240) DEFAULT '',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(36) PRIMARY KEY,
    order_number VARCHAR(40) NOT NULL UNIQUE,
    customer_name VARCHAR(140) NOT NULL,
    customer_phone VARCHAR(40) NOT NULL,
    customer_city VARCHAR(120) NOT NULL DEFAULT '',
    channel ENUM('WHATSAPP', 'WEBSITE', 'PHONE', 'DISTRIBUTOR', 'WALK_IN') NOT NULL DEFAULT 'WHATSAPP',
    items JSON NOT NULL,
    subtotal INT NOT NULL DEFAULT 0,
    discount INT NOT NULL DEFAULT 0,
    offer_code VARCHAR(40) DEFAULT '',
    total_amount INT NOT NULL DEFAULT 0,
    payment_status ENUM('PENDING', 'PAID', 'COD', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    order_status ENUM('NEW', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'NEW',
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS pressing_batches (
    id VARCHAR(36) PRIMARY KEY,
    batch_code VARCHAR(60) NOT NULL UNIQUE,
    oil_category ENUM('groundnut', 'sesame', 'coconut') NOT NULL,
    method ENUM('COLD_PRESSED', 'WOOD_PRESSED') NOT NULL,
    seed_origin VARCHAR(160) NOT NULL DEFAULT 'Vaigai Dam farms, Theni',
    raw_seed_kg DECIMAL(8,2) NOT NULL DEFAULT 0,
    oil_yield_litres DECIMAL(8,2) NOT NULL DEFAULT 0,
    press_temp_c DECIMAL(4,1) NOT NULL DEFAULT 38.0,
    stage ENUM('SUN_DRYING', 'PRESSING', 'SETTLING', 'FILTERING', 'BOTTLED') NOT NULL DEFAULT 'PRESSING',
    pressed_date DATE NOT NULL,
    operator_name VARCHAR(120) DEFAULT '',
    notes VARCHAR(320) DEFAULT '',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS distributor_enquiries (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(140) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(190) DEFAULT '',
    business_name VARCHAR(180) DEFAULT '',
    city VARCHAR(120) NOT NULL,
    district VARCHAR(120) NOT NULL,
    business_type VARCHAR(120) NOT NULL,
    message TEXT NULL,
    status ENUM('NEW', 'CONTACTED', 'SAMPLE_SENT', 'APPROVED', 'DECLINED') NOT NULL DEFAULT 'NEW',
    internal_notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS contact_messages (
    id VARCHAR(36) PRIMARY KEY,
    topic ENUM('GENERAL', 'ORDER', 'BULK') NOT NULL DEFAULT 'GENERAL',
    name VARCHAR(140) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(190) DEFAULT '',
    city VARCHAR(120) DEFAULT '',
    message TEXT NOT NULL,
    status ENUM('UNREAD', 'READ', 'REPLIED') NOT NULL DEFAULT 'UNREAD',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(190) NOT NULL UNIQUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(80) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

  `CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    actor_email VARCHAR(190) NOT NULL,
    actor_role VARCHAR(40) NOT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    summary VARCHAR(320) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function testTiDBConnection(): Promise<{
  ok: boolean;
  mode: "tidb" | "local";
  version?: string;
  database?: string;
  latencyMs?: number;
  message: string;
}> {
  if (!isTiDBConfigured()) {
    return {
      ok: true,
      mode: "local",
      message:
        "Running in Local JSON Store mode (data/local-db.json). Add DATABASE_URL or TIDB_HOST in .env / Vercel to connect TiDB Cloud.",
    };
  }
  const t0 = Date.now();
  try {
    const pool = getTiDBPool();
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      "SELECT VERSION() AS ver, DATABASE() AS db"
    );
    const first = rows[0] || {};
    return {
      ok: true,
      mode: "tidb",
      version: String(first.ver || "TiDB"),
      database: String(first.db || "viruppam"),
      latencyMs: Date.now() - t0,
      message: "Connected to TiDB Cloud Serverless with TLS 1.2+.",
    };
  } catch (err) {
    return {
      ok: false,
      mode: "tidb",
      latencyMs: Date.now() - t0,
      message:
        err instanceof Error
          ? err.message
          : "Failed to connect to TiDB Cloud.",
    };
  }
}
