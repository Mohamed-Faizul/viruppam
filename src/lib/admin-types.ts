export type AdminRole =
  | "SUPER_ADMIN"
  | "MANAGER"
  | "STOCK_CLERK"
  | "SALES"
  | "MARKETING";

export type AdminPermission =
  | "dashboard"
  | "stock"
  | "offers"
  | "orders"
  | "batches"
  | "distributors"
  | "messages"
  | "sub_admins"
  | "settings";

export const ALL_PERMISSIONS: {
  key: AdminPermission;
  label: string;
  description: string;
}[] = [
  { key: "dashboard", label: "Dashboard", description: "View analytics & KPI overview" },
  { key: "stock", label: "Stock & Pricing", description: "Update SKU quantities, prices & MRP" },
  { key: "offers", label: "Offers & Coupons", description: "Create/toggle promo codes & banners" },
  { key: "orders", label: "Orders", description: "Log & update WhatsApp/retail orders" },
  { key: "batches", label: "Pressing Batches", description: "Track weekly chekku mill batches" },
  { key: "distributors", label: "Distributors", description: "Review partner enquiries & status" },
  { key: "messages", label: "Messages & Subscribers", description: "Read contact form & newsletter list" },
  { key: "sub_admins", label: "Sub-Admins", description: "Create & manage staff access" },
  { key: "settings", label: "Settings & DB", description: "Store info, banner & TiDB tools" },
];

export const ROLE_META: Record<
  AdminRole,
  { label: string; color: string; defaultPermissions: AdminPermission[] }
> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    color: "bg-forest text-mustard-300",
    defaultPermissions: [
      "dashboard",
      "stock",
      "offers",
      "orders",
      "batches",
      "distributors",
      "messages",
      "sub_admins",
      "settings",
    ],
  },
  MANAGER: {
    label: "Mill Manager",
    color: "bg-mustard-100 text-forest",
    defaultPermissions: [
      "dashboard",
      "stock",
      "offers",
      "orders",
      "batches",
      "distributors",
      "messages",
      "settings",
    ],
  },
  STOCK_CLERK: {
    label: "Stock & Mill Clerk",
    color: "bg-olive-100 text-forest",
    defaultPermissions: ["dashboard", "stock", "batches"],
  },
  SALES: {
    label: "Sales & Leads",
    color: "bg-sky-50 text-sky-900 border border-sky-200",
    defaultPermissions: ["dashboard", "orders", "distributors", "messages"],
  },
  MARKETING: {
    label: "Marketing",
    color: "bg-purple-50 text-purple-900 border border-purple-200",
    defaultPermissions: ["dashboard", "offers", "messages"],
  },
};

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AdminRole;
  permissions: AdminPermission[];
  status: "ACTIVE" | "SUSPENDED";
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminUserRecord extends AdminUserPublic {
  passwordHash: string;
}

export interface StockItem {
  id: string;
  sku: string;
  productSlug: string;
  productName: string;
  tamilName: string;
  category: "groundnut" | "sesame" | "coconut";
  method: "COLD_PRESSED" | "WOOD_PRESSED";
  variantLabel: string;
  litresPerUnit: number;
  price: number;
  mrp: number;
  stockQty: number;
  lowStockThreshold: number;
  batchCode: string;
  packedDate: string;
  isActive: boolean;
  image: string;
  updatedAt: string;
}

export interface StockLog {
  id: string;
  stockItemId: string;
  sku: string;
  productLabel: string;
  delta: number;
  previousQty: number;
  newQty: number;
  reason: string;
  actorEmail: string;
  createdAt: string;
}

export type DiscountType = "PERCENT" | "FLAT" | "FREE_SHIPPING";
export type OfferScope =
  | "ALL"
  | "COLD_PRESSED"
  | "WOOD_PRESSED"
  | "groundnut"
  | "sesame"
  | "coconut";

export interface OfferRecord {
  id: string;
  title: string;
  code: string;
  description: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  appliesTo: OfferScope;
  usageCount: number;
  usageLimit: number | null;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  showBanner: boolean;
  bannerText: string;
  createdAt: string;
}

export interface OrderLineItem {
  sku: string;
  productName: string;
  variantLabel: string;
  qty: number;
  unitPrice: number;
  stockItemId?: string;
}

export type OrderStatus =
  | "NEW"
  | "CONFIRMED"
  | "PACKED"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "COD" | "REFUNDED";
export type OrderChannel =
  | "WHATSAPP"
  | "WEBSITE"
  | "PHONE"
  | "DISTRIBUTOR"
  | "WALK_IN";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerCity: string;
  channel: OrderChannel;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  offerCode: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes: string;
  createdAt: string;
}

export type BatchStage =
  | "SUN_DRYING"
  | "PRESSING"
  | "SETTLING"
  | "FILTERING"
  | "BOTTLED";

export interface PressingBatch {
  id: string;
  batchCode: string;
  oilCategory: "groundnut" | "sesame" | "coconut";
  method: "COLD_PRESSED" | "WOOD_PRESSED";
  seedOrigin: string;
  rawSeedKg: number;
  oilYieldLitres: number;
  pressTempC: number;
  stage: BatchStage;
  pressedDate: string;
  operatorName: string;
  notes: string;
  createdAt: string;
}

export type DistributorStatus =
  | "NEW"
  | "CONTACTED"
  | "SAMPLE_SENT"
  | "APPROVED"
  | "DECLINED";

export interface DistributorEnquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  businessName: string;
  city: string;
  district: string;
  businessType: string;
  message: string;
  status: DistributorStatus;
  internalNotes: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  topic: "GENERAL" | "ORDER" | "BULK";
  name: string;
  phone: string;
  email: string;
  city: string;
  message: string;
  status: "UNREAD" | "READ" | "REPLIED";
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface SiteSettingsMap {
  announcement: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  hours: string;
  officeAddress: string;
  millAddress: string;
  freeShippingAbove: string;
  nextPressingDay: string;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  entityType: string;
  summary: string;
  createdAt: string;
}

export interface DashboardSummary {
  dbMode: "tidb" | "local";
  kpis: {
    totalRevenue: number;
    paidRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    totalStockUnits: number;
    totalStockLitres: number;
    stockValuation: number;
    lowStockCount: number;
    outOfStockCount: number;
    activeOffers: number;
    newDistributors: number;
    totalDistributors: number;
    unreadMessages: number;
    subscribersCount: number;
    activeSubAdmins: number;
    recentPressedLitres: number;
  };
  monthlySeries: {
    month: string;
    coldRevenue: number;
    woodRevenue: number;
    litres: number;
  }[];
  stockByCategory: {
    category: "groundnut" | "sesame" | "coconut";
    label: string;
    units: number;
    litres: number;
    value: number;
    color: string;
  }[];
  lowStockItems: StockItem[];
  recentOrders: OrderRecord[];
  recentDistributors: DistributorEnquiry[];
  recentBatches: PressingBatch[];
  recentLogs: AuditLog[];
}

export function hasPermission(
  user: Pick<AdminUserPublic, "role" | "permissions"> | null | undefined,
  permission: AdminPermission
): boolean {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return user.permissions.includes(permission);
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
