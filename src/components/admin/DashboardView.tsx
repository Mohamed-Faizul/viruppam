"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgePercent,
  Droplets,
  IndianRupee,
  Mail,
  Package,
  ShoppingBag,
  Users,
  Handshake,
  Activity,
} from "lucide-react";
import type {
  AdminPermission,
  DashboardSummary,
} from "@/lib/admin-types";
import { formatDateTime } from "@/lib/admin-types";
import { formatInr } from "@/data/site";

interface DashboardViewProps {
  data: DashboardSummary | null;
  loading: boolean;
  onNavigate: (tab: AdminPermission) => void;
}

const ORDER_BADGE: Record<string, string> = {
  NEW: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-sky-100 text-sky-900",
  PACKED: "bg-indigo-100 text-indigo-900",
  DISPATCHED: "bg-purple-100 text-purple-900",
  DELIVERED: "bg-emerald-100 text-emerald-900",
  CANCELLED: "bg-rose-100 text-rose-800",
};

const DIST_BADGE: Record<string, string> = {
  NEW: "bg-mustard-100 text-forest",
  CONTACTED: "bg-sky-100 text-sky-900",
  SAMPLE_SENT: "bg-purple-100 text-purple-900",
  APPROVED: "bg-emerald-100 text-emerald-900",
  DECLINED: "bg-charcoal/10 text-charcoal-600",
};

export default function DashboardView({
  data,
  loading,
  onNavigate,
}: DashboardViewProps) {
  if (loading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-3xl border border-charcoal/8 bg-white/70"
          />
        ))}
      </div>
    );
  }

  const { kpis, monthlySeries, stockByCategory } = data;
  const maxMonthRev = Math.max(
    1,
    ...monthlySeries.map((m) => m.coldRevenue + m.woodRevenue)
  );
  const totalCatUnits = Math.max(
    1,
    stockByCategory.reduce((s, c) => s + c.units, 0)
  );

  // SVG Donut arc segments
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;
  const donutSegments = stockByCategory.map((c) => {
    const frac = c.units / totalCatUnits;
    const dash = frac * circumference;
    const offset = -cumulative * circumference;
    cumulative += frac;
    return { ...c, dash, offset, pct: Math.round(frac * 100) };
  });

  const statCards: {
    label: string;
    value: string;
    sub: string;
    icon: React.ElementType;
    accent: string;
    tab: AdminPermission;
    alert?: boolean;
  }[] = [
    {
      label: "Logged Order Revenue",
      value: formatInr(kpis.totalRevenue),
      sub: `${formatInr(kpis.paidRevenue)} collected · ${kpis.totalOrders} orders`,
      icon: IndianRupee,
      accent: "bg-forest text-mustard-300",
      tab: "orders",
    },
    {
      label: "Active / Pending Orders",
      value: String(kpis.pendingOrders),
      sub: `Need packing or dispatch confirmation`,
      icon: ShoppingBag,
      accent: "bg-mustard-100 text-mustard-600",
      tab: "orders",
      alert: kpis.pendingOrders > 0,
    },
    {
      label: "Bottled Inventory",
      value: `${kpis.totalStockUnits.toLocaleString("en-IN")} units`,
      sub: `${kpis.totalStockLitres} L · Valued at ${formatInr(kpis.stockValuation)}`,
      icon: Package,
      accent:
        kpis.lowStockCount > 0
          ? "bg-amber-100 text-amber-800"
          : "bg-forest-50 text-forest",
      tab: "stock",
      alert: kpis.lowStockCount > 0,
    },
    {
      label: "Active Offers & Coupons",
      value: String(kpis.activeOffers),
      sub: `Live promo codes & festive deals`,
      icon: BadgePercent,
      accent: "bg-olive-100 text-forest",
      tab: "offers",
    },
    {
      label: "Distributor Leads",
      value: String(kpis.totalDistributors),
      sub: `${kpis.newDistributors} new application${kpis.newDistributors === 1 ? "" : "s"} awaiting review`,
      icon: Handshake,
      accent: "bg-mustard/20 text-amber-deep",
      tab: "distributors",
      alert: kpis.newDistributors > 0,
    },
    {
      label: "Recent Mill Yield",
      value: `${kpis.recentPressedLitres} L`,
      sub: `${kpis.activeSubAdmins} active staff · ${kpis.unreadMessages} unread msgs`,
      icon: Droplets,
      accent: "bg-forest-900 text-cream",
      tab: "batches",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Low stock / unread quick banner */}
      {(kpis.lowStockCount > 0 || kpis.newDistributors > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mustard/35 bg-gradient-to-r from-mustard-100/80 via-cream-100 to-forest-50/70 px-4 py-3 text-sm">
          <div className="flex items-center gap-2.5 text-forest">
            <AlertTriangle className="h-4 w-4 shrink-0 text-mustard-600" />
            <span>
              <strong>{kpis.lowStockCount} SKU{kpis.lowStockCount === 1 ? "" : "s"}</strong>{" "}
              at or below low-stock threshold
              {kpis.newDistributors > 0 && (
                <>
                  {" "}· <strong>{kpis.newDistributors}</strong> new distributor
                  enquiry ready for call-back
                </>
              )}
              {kpis.unreadMessages > 0 && (
                <>
                  {" "}· <strong>{kpis.unreadMessages}</strong> unread customer
                  message{kpis.unreadMessages === 1 ? "" : "s"}
                </>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("stock")}
            className="inline-flex items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-xs font-semibold text-cream transition hover:bg-forest-700"
          >
            Restock now <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.tab)}
              className="group relative flex flex-col justify-between rounded-3xl border border-charcoal/10 bg-white/90 p-5 text-left shadow-[0_14px_34px_-24px_rgba(35,75,53,0.22)] transition duration-200 hover:-translate-y-0.5 hover:border-mustard/70 hover:shadow-[0_20px_42px_-24px_rgba(35,75,53,0.3)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-400">
                    {c.label}
                  </p>
                  <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-forest">
                    {c.value}
                  </p>
                </div>
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${c.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-charcoal/8 pt-3 text-xs text-charcoal-600">
                <span className="truncate">{c.sub}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-charcoal-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Stacked Monthly Revenue Chart */}
        <div className="rounded-3xl border border-charcoal/10 bg-white/92 p-6 shadow-[0_16px_40px_-28px_rgba(35,75,53,0.2)] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
                Sales Momentum · 6 Months
              </p>
              <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
                Cold Pressed vs Wood Pressed Revenue
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-charcoal-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-forest" /> Cold Pressed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-mustard" /> Wood Pressed
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-6 items-end gap-3 pt-4 sm:gap-5" style={{ height: 220 }}>
            {monthlySeries.map((m) => {
              const total = m.coldRevenue + m.woodRevenue;
              const coldH = Math.max(10, Math.round((m.coldRevenue / maxMonthRev) * 150));
              const woodH = Math.max(8, Math.round((m.woodRevenue / maxMonthRev) * 150));
              return (
                <div key={m.month} className="group flex flex-col items-center gap-2">
                  <span className="text-[10px] font-semibold tabular-nums text-charcoal-400 transition group-hover:text-forest">
                    ₹{Math.round(total / 1000)}k
                  </span>
                  <div className="flex w-full max-w-[44px] flex-col overflow-hidden rounded-xl bg-cream-200/70 shadow-inner">
                    <div
                      style={{ height: woodH }}
                      className="w-full bg-gradient-to-b from-mustard-300 to-mustard transition-all duration-500"
                      title={`Wood Pressed: ${formatInr(m.woodRevenue)}`}
                    />
                    <div
                      style={{ height: coldH }}
                      className="w-full bg-gradient-to-b from-forest to-forest-900 transition-all duration-500"
                      title={`Cold Pressed: ${formatInr(m.coldRevenue)}`}
                    />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-charcoal">{m.month}</div>
                    <div className="text-[10px] text-charcoal-400">{m.litres}L</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stock by Seed Donut */}
        <div className="rounded-3xl border border-charcoal/10 bg-white/92 p-6 shadow-[0_16px_40px_-28px_rgba(35,75,53,0.2)] lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Inventory Mix
          </p>
          <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
            Stock by Oil Seed
          </h3>

          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative h-40 w-40 shrink-0">
              <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#f3ecda"
                  strokeWidth="22"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.category}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="22"
                    strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
                    strokeDashoffset={seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-serif text-2xl font-semibold tabular-nums text-forest">
                  {kpis.totalStockUnits}
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-widest text-charcoal-400">
                  Bottles
                </span>
              </div>
            </div>

            <div className="w-full space-y-3">
              {donutSegments.map((seg) => (
                <div
                  key={seg.category}
                  className="flex items-center justify-between rounded-2xl bg-cream-100 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: seg.color }}
                    />
                    <div>
                      <div className="font-semibold text-charcoal">
                        {seg.label} ({seg.pct}%)
                      </div>
                      <div className="text-[11px] text-charcoal-400">
                        {seg.units} units · {seg.litres} L
                      </div>
                    </div>
                  </div>
                  <div className="font-semibold tabular-nums text-forest">
                    {formatInr(seg.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-2xl border border-forest/10 bg-forest-50/70 px-3.5 py-2 text-xs text-forest">
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-olive" />
              Pressing-day email list
            </span>
            <button
              type="button"
              onClick={() => onNavigate("messages")}
              className="font-semibold underline underline-offset-2"
            >
              {kpis.subscribersCount} subscribers →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Panels: Low Stock + Recent Orders */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Low Stock Alert Card */}
        <div className="rounded-3xl border border-charcoal/10 bg-white/92 p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mustard-600">
                Action Needed
              </p>
              <h3 className="font-serif text-xl font-semibold text-forest">
                Low Stock SKUs
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("stock")}
              className="text-xs font-semibold text-forest hover:underline"
            >
              Manage all →
            </button>
          </div>

          {data.lowStockItems.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-forest-50 p-6 text-center text-sm text-forest">
              All 15 oil packs are comfortably above minimum threshold.
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {data.lowStockItems.map((item) => {
                const ratio = Math.min(
                  100,
                  Math.round(
                    (item.stockQty / Math.max(1, item.lowStockThreshold * 2)) * 100
                  )
                );
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-amber-200/70 bg-amber-50/40 px-3.5 py-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-charcoal">
                          {item.productName}{" "}
                          <span className="text-mustard-600">({item.variantLabel})</span>
                        </div>
                        <div className="text-[10.5px] text-charcoal-400">
                          {item.sku} · Min {item.lowStockThreshold}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                          item.stockQty === 0
                            ? "bg-rose-600 text-white"
                            : "bg-amber-200 text-amber-950"
                        }`}
                      >
                        {item.stockQty} left
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-amber-200/60">
                      <div
                        className={`h-full rounded-full ${
                          item.stockQty === 0 ? "bg-rose-600" : "bg-mustard-600"
                        }`}
                        style={{ width: `${Math.max(4, ratio)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="rounded-3xl border border-charcoal/10 bg-white/92 p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
                Order Stream
              </p>
              <h3 className="font-serif text-xl font-semibold text-forest">
                Recent Orders
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="text-xs font-semibold text-forest hover:underline"
            >
              Open orders →
            </button>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-charcoal/10 text-[10px] uppercase tracking-wider text-charcoal-400">
                  <th className="pb-2.5 pr-3">Order</th>
                  <th className="pb-2.5 pr-3">Customer</th>
                  <th className="pb-2.5 pr-3">Channel</th>
                  <th className="pb-2.5 pr-3">Total</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/8">
                {data.recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-cream-100/70">
                    <td className="py-3 pr-3 font-mono text-[11px] font-semibold text-forest">
                      {ord.orderNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-charcoal">
                        {ord.customerName}
                      </div>
                      <div className="text-[10.5px] text-charcoal-400">
                        {ord.customerCity || ord.customerPhone}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-[11px] text-charcoal-600">
                      {ord.channel.replace("_", " ")}
                    </td>
                    <td className="py-3 pr-3 font-semibold tabular-nums text-charcoal">
                      {formatInr(ord.totalAmount)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          ORDER_BADGE[ord.orderStatus] || "bg-cream-200"
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Distributors + Audit Activity */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-3xl border border-charcoal/10 bg-white/92 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
              <Users className="h-4 w-4 text-mustard-600" />
              Latest Distributor Leads
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("distributors")}
              className="text-xs font-semibold text-forest hover:underline"
            >
              View all →
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentDistributors.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-cream-100/80 px-4 py-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-charcoal">
                    {d.businessName || d.name}
                  </div>
                  <div className="text-[11px] text-charcoal-400">
                    {d.name} · {d.city}, {d.district}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    DIST_BADGE[d.status] || "bg-cream-200"
                  }`}
                >
                  {d.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-charcoal/10 bg-white/92 p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
              <Activity className="h-4 w-4 text-olive" />
              Recent Admin Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="text-xs font-semibold text-forest hover:underline"
            >
              Audit log →
            </button>
          </div>
          <div className="mt-4 space-y-2.5">
            {data.recentLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between gap-3 rounded-2xl bg-cream-100/70 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-charcoal">{log.summary}</div>
                  <div className="mt-0.5 text-[10.5px] text-charcoal-400">
                    {log.actorEmail} · {log.action}
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap text-[10px] text-charcoal-400">
                  {formatDateTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
