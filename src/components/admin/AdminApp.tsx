"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  Database,
  Droplets,
  ExternalLink,
  Handshake,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import {
  ROLE_META,
  hasPermission,
  type AdminPermission,
  type AdminUserPublic,
  type DashboardSummary,
} from "@/lib/admin-types";
import DashboardView from "./DashboardView";
import StockView from "./StockView";
import OffersView from "./OffersView";
import SubAdminsView from "./SubAdminsView";
import OrdersView from "./OrdersView";
import BatchesView from "./BatchesView";
import { DistributorsView, MessagesView } from "./LeadsMessagesView";
import SettingsView from "./SettingsView";

interface AdminAppProps {
  initialUser: AdminUserPublic;
  initialDbMode: "tidb" | "local";
}

interface NavItem {
  key: AdminPermission;
  label: string;
  subtitle: string;
  icon: React.ElementType;
  group: "core" | "mill" | "system";
}

const NAV_ITEMS: NavItem[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    subtitle: "Executive overview & live oil mill KPIs",
    icon: LayoutDashboard,
    group: "core",
  },
  {
    key: "stock",
    label: "Stock & Pricing",
    subtitle: "Bottles, 5L cans, batch codes & low-stock alerts",
    icon: Package,
    group: "core",
  },
  {
    key: "offers",
    label: "Offers & Coupons",
    subtitle: "Festival discounts, promo codes & top banner",
    icon: BadgePercent,
    group: "core",
  },
  {
    key: "orders",
    label: "Orders",
    subtitle: "WhatsApp, website, retail & bulk order tracker",
    icon: ShoppingBag,
    group: "mill",
  },
  {
    key: "batches",
    label: "Pressing Batches",
    subtitle: "Weekly chekku yield, seed origin & temperature",
    icon: Droplets,
    group: "mill",
  },
  {
    key: "distributors",
    label: "Distributors",
    subtitle: "Retailer & wholesale partner applications",
    icon: Handshake,
    group: "mill",
  },
  {
    key: "messages",
    label: "Inbox & Subscribers",
    subtitle: "Contact messages & pressing-day email list",
    icon: Mail,
    group: "mill",
  },
  {
    key: "sub_admins",
    label: "Sub-Admins",
    subtitle: "Staff logins, roles & module permissions",
    icon: ShieldCheck,
    group: "system",
  },
  {
    key: "settings",
    label: "Settings & TiDB",
    subtitle: "Store details, database health, password & logs",
    icon: Settings,
    group: "system",
  },
];

export default function AdminApp({
  initialUser,
  initialDbMode,
}: AdminAppProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminPermission>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [dbMode, setDbMode] = useState<"tidb" | "local">(initialDbMode);
  const [toast, setToast] = useState<{
    id: number;
    msg: string;
    tone: "success" | "error";
  } | null>(null);

  const notify = useCallback(
    (msg: string, tone: "success" | "error" = "success") => {
      const id = Date.now();
      setToast({ id, msg, tone });
      setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur));
      }, 3600);
    },
    []
  );

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard");
      if (res.status === 401) {
        router.replace("/admin/login");
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as DashboardSummary;
        setSummary(data);
        setDbMode(data.dbMode);
      }
    } finally {
      setSummaryLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("tab") as AdminPermission | null;
    if (
      requested &&
      NAV_ITEMS.some((n) => n.key === requested) &&
      hasPermission(initialUser, requested)
    ) {
      setTab(requested);
    }
    loadSummary();
  }, [initialUser, loadSummary]);

  const navigateTab = (next: AdminPermission) => {
    if (!hasPermission(initialUser, next)) {
      notify("Your role does not have permission for that section.", "error");
      return;
    }
    setTab(next);
    setSidebarOpen(false);
    const url = next === "dashboard" ? "/admin" : `/admin?tab=${next}`;
    window.history.replaceState(null, "", url);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const getBadgeCount = (key: AdminPermission): number => {
    if (!summary) return 0;
    if (key === "stock") return summary.kpis.lowStockCount;
    if (key === "orders") return summary.kpis.pendingOrders;
    if (key === "distributors") return summary.kpis.newDistributors;
    if (key === "messages") return summary.kpis.unreadMessages;
    return 0;
  };

  const allowedItems = NAV_ITEMS.filter((n) => hasPermission(initialUser, n.key));
  const currentMeta = NAV_ITEMS.find((n) => n.key === tab) ?? NAV_ITEMS[0];
  const roleLabel = ROLE_META[initialUser.role]?.label ?? initialUser.role;

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-forest-900 text-cream">
      <div className="flex items-center justify-between border-b border-cream/10 px-5 py-5">
        <Link href="/admin" onClick={() => navigateTab("dashboard")}>
          <BrandLogo inverted size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-full p-1.5 text-cream/70 hover:bg-cream/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {(
          [
            ["core", "Core Management"],
            ["mill", "Mill & Sales"],
            ["system", "Access & System"],
          ] as const
        ).map(([group, heading]) => {
          const groupItems = allowedItems.filter((i) => i.group === group);
          if (groupItems.length === 0) return null;
          return (
            <div key={group}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream/40">
                {heading}
              </p>
              <div className="mt-2 space-y-1">
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.key;
                  const badge = getBadgeCount(item.key);
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => navigateTab(item.key)}
                      className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        active
                          ? "bg-mustard text-forest-900 font-semibold shadow-md"
                          : "text-cream/78 hover:bg-cream/8 hover:text-cream"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </span>
                      {badge > 0 && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                            active
                              ? "bg-forest-900 text-mustard-300"
                              : "bg-mustard/25 text-mustard-300"
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Signed-in admin footer */}
      <div className="border-t border-cream/10 p-4">
        <div className="rounded-2xl bg-forest-800/80 p-3">
          <div className="truncate text-xs font-semibold text-cream">
            {initialUser.name}
          </div>
          <div className="truncate text-[10.5px] text-cream/55">
            {initialUser.email}
          </div>
          <span className="mt-1.5 inline-block rounded-full bg-mustard/20 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-mustard-300">
            {roleLabel}
          </span>
        </div>
        <div className="mt-2.5 flex gap-2">
          <Link
            href="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cream/15 py-2 text-[11px] font-medium text-cream/80 transition hover:bg-cream/10 hover:text-cream"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-[11px] font-medium text-rose-200 transition hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" /> Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-forest-800 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent()}
          </div>
          <button
            type="button"
            className="flex-1 bg-black/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close overlay"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-charcoal/10 bg-cream/92 px-4 backdrop-blur-md sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-forest hover:bg-forest/8 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-serif text-xl font-semibold text-forest sm:text-2xl">
                {currentMeta.label}
              </h1>
              <p className="hidden truncate text-xs text-charcoal-400 sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                hasPermission(initialUser, "settings") && navigateTab("settings")
              }
              className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold sm:inline-flex ${
                dbMode === "tidb"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : "border-mustard/50 bg-mustard-100/80 text-forest"
              }`}
              title="Click to check TiDB database settings"
            >
              <Database className="h-3.5 w-3.5" />
              {dbMode === "tidb" ? "TiDB Cloud · Live" : "Local Store · Ready for TiDB"}
            </button>
            <button
              type="button"
              onClick={loadSummary}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/14 bg-white text-forest transition hover:border-forest hover:bg-forest-50"
              title="Refresh data"
              aria-label="Refresh dashboard summary"
            >
              <RefreshCw
                className={`h-4 w-4 ${summaryLoading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7">
          <div className="mx-auto max-w-7xl">
            {tab === "dashboard" && (
              <DashboardView
                data={summary}
                loading={summaryLoading}
                onNavigate={navigateTab}
              />
            )}
            {tab === "stock" && (
              <StockView notify={notify} onDataChanged={loadSummary} />
            )}
            {tab === "offers" && (
              <OffersView notify={notify} onDataChanged={loadSummary} />
            )}
            {tab === "orders" && (
              <OrdersView notify={notify} onDataChanged={loadSummary} />
            )}
            {tab === "batches" && (
              <BatchesView notify={notify} onDataChanged={loadSummary} />
            )}
            {tab === "distributors" && (
              <DistributorsView notify={notify} onDataChanged={loadSummary} />
            )}
            {tab === "messages" && (
              <MessagesView notify={notify} onDataChanged={loadSummary} />
            )}
            {tab === "sub_admins" && (
              <SubAdminsView
                currentUser={initialUser}
                notify={notify}
                onDataChanged={loadSummary}
              />
            )}
            {tab === "settings" && <SettingsView notify={notify} />}
          </div>
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[70] flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-2xl ${
            toast.tone === "error"
              ? "border-rose-300 bg-rose-900 text-rose-50"
              : "border-mustard/40 bg-forest-900 text-cream"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              toast.tone === "error" ? "bg-rose-300" : "bg-mustard"
            }`}
          />
          {toast.msg}
        </div>
      )}
    </div>
  );
}
