"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type {
  OrderChannel,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  PaymentStatus,
  StockItem,
} from "@/lib/admin-types";
import { formatDateTime } from "@/lib/admin-types";
import { formatInr } from "@/data/site";

interface OrdersViewProps {
  notify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  "NEW",
  "CONFIRMED",
  "PACKED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
];
const PAYMENT_STATUSES: PaymentStatus[] = ["PENDING", "PAID", "COD", "REFUNDED"];

const STATUS_STYLE: Record<OrderStatus, string> = {
  NEW: "bg-amber-100 text-amber-950 border-amber-300",
  CONFIRMED: "bg-sky-100 text-sky-950 border-sky-300",
  PACKED: "bg-indigo-100 text-indigo-950 border-indigo-300",
  DISPATCHED: "bg-purple-100 text-purple-950 border-purple-300",
  DELIVERED: "bg-emerald-100 text-emerald-950 border-emerald-300",
  CANCELLED: "bg-rose-100 text-rose-900 border-rose-300",
};

export default function OrdersView({ notify, onDataChanged }: OrdersViewProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerCity: "",
    channel: "WHATSAPP" as OrderChannel,
    offerCode: "",
    discount: 0,
    paymentStatus: "PENDING" as PaymentStatus,
    orderStatus: "CONFIRMED" as OrderStatus,
    notes: "",
    deductStock: true,
  });
  const [lines, setLines] = useState<OrderLineItem[]>([]);
  const [selectedSkuId, setSelectedSkuId] = useState("");
  const [lineQty, setLineQty] = useState(1);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOrders(data.orders || []);
      setStockItems(data.stockItems || []);
      if (data.stockItems?.[0] && !selectedSkuId) {
        setSelectedSkuId(data.stockItems[0].id);
      }
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load orders", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.orderStatus !== statusFilter) return false;
      if (q) {
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          o.customerCity.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const total = Math.max(0, subtotal - Number(form.discount || 0));

  const addLine = () => {
    const sku = stockItems.find((s) => s.id === selectedSkuId);
    if (!sku) return;
    setLines((prev) => {
      const exists = prev.find((l) => l.stockItemId === sku.id);
      if (exists) {
        return prev.map((l) =>
          l.stockItemId === sku.id ? { ...l, qty: l.qty + Math.max(1, lineQty) } : l
        );
      }
      return [
        ...prev,
        {
          sku: sku.sku,
          productName: sku.productName,
          variantLabel: sku.variantLabel,
          qty: Math.max(1, lineQty),
          unitPrice: sku.price,
          stockItemId: sku.id,
        },
      ];
    });
    setLineQty(1);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) {
      notify("Add at least one oil item to the order.", "error");
      return;
    }
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: lines }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setModalOpen(false);
      setLines([]);
      setForm({
        customerName: "",
        customerPhone: "",
        customerCity: "",
        channel: "WHATSAPP",
        offerCode: "",
        discount: 0,
        paymentStatus: "PENDING",
        orderStatus: "CONFIRMED",
        notes: "",
        deductStock: true,
      });
      await load();
      onDataChanged();
      notify(
        `Order ${data.order.orderNumber} logged${
          form.deductStock ? " & stock auto-deducted" : ""
        }.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create order", "error");
    }
  };

  const patchOrder = async (
    o: OrderRecord,
    patch: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    const res = await fetch(`/api/admin/orders/${o.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      setOrders((prev) => prev.map((x) => (x.id === o.id ? data.order : x)));
      notify(`Updated ${o.orderNumber}.`);
      onDataChanged();
    }
  };

  const removeOrder = async (o: OrderRecord) => {
    if (!confirm(`Delete order ${o.orderNumber}?`)) return;
    const res = await fetch(`/api/admin/orders/${o.id}`, { method: "DELETE" });
    if (res.ok) {
      setOrders((prev) => prev.filter((x) => x.id !== o.id));
      notify(`Deleted ${o.orderNumber}.`);
      onDataChanged();
    }
  };

  const customerWhatsAppHref = (o: OrderRecord) => {
    const digits = o.customerPhone.replace(/[^\d]/g, "");
    const phone = digits.length === 10 ? `91${digits}` : digits;
    const summary = o.items
      .map((l) => `${l.qty}× ${l.productName} (${l.variantLabel})`)
      .join(", ");
    const msg = `Vanakkam ${o.customerName}! Update from VIRUPPAM Cold Pressed Oils (Theni):\nOrder: ${o.orderNumber}\nItems: ${summary}\nTotal: ₹${o.totalAmount.toLocaleString("en-IN")} (${o.paymentStatus})\nStatus: ${o.orderStatus}\nThank you for choosing pure unrefined oils!`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, customer, city..."
              className="w-full rounded-full border border-charcoal/14 bg-cream-100 py-2 pl-9 pr-4 text-xs focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-full border border-charcoal/14 bg-cream-100 px-3.5 py-2 text-xs font-medium"
          >
            <option value="ALL">All Order Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream shadow-sm hover:bg-forest-700"
        >
          <Plus className="h-4 w-4" /> Log WhatsApp / Retail Order
        </button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="h-44 animate-pulse rounded-3xl bg-white/80" />
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-charcoal/20 bg-white/80 p-10 text-center text-sm text-charcoal-400">
            No orders match this filter.
          </div>
        ) : (
          filtered.map((o) => (
            <div
              key={o.id}
              className="rounded-3xl border border-charcoal/10 bg-white p-5 shadow-[0_12px_30px_-24px_rgba(35,75,53,0.2)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-forest">
                      {o.orderNumber}
                    </span>
                    <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[10px] font-semibold text-forest">
                      {o.channel.replace("_", " ")}
                    </span>
                    <span className="text-[11px] text-charcoal-400">
                      {formatDateTime(o.createdAt)}
                    </span>
                  </div>
                  <h4 className="mt-1 font-serif text-lg font-semibold text-charcoal">
                    {o.customerName}{" "}
                    <span className="font-sans text-xs font-normal text-charcoal-400">
                      · {o.customerPhone}
                      {o.customerCity ? ` · ${o.customerCity}` : ""}
                    </span>
                  </h4>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {o.items.map((l, idx) => (
                      <span
                        key={idx}
                        className="rounded-xl border border-charcoal/10 bg-cream-100 px-2.5 py-1 text-[11px] text-charcoal"
                      >
                        <strong>{l.qty}×</strong> {l.productName}{" "}
                        <span className="text-olive">({l.variantLabel})</span> ·{" "}
                        {formatInr(l.unitPrice * l.qty)}
                      </span>
                    ))}
                  </div>
                  {o.notes && (
                    <p className="mt-2 text-xs italic text-charcoal-400">
                      Note: {o.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <div className="text-left sm:text-right">
                    <div className="font-serif text-2xl font-semibold tabular-nums text-forest">
                      {formatInr(o.totalAmount)}
                    </div>
                    {o.discount > 0 && (
                      <div className="text-[10.5px] text-mustard-600">
                        Saved {formatInr(o.discount)}
                        {o.offerCode ? ` (${o.offerCode})` : ""}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={o.orderStatus}
                      onChange={(e) =>
                        patchOrder(o, { orderStatus: e.target.value as OrderStatus })
                      }
                      className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                        STATUS_STYLE[o.orderStatus]
                      }`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <select
                      value={o.paymentStatus}
                      onChange={(e) =>
                        patchOrder(o, {
                          paymentStatus: e.target.value as PaymentStatus,
                        })
                      }
                      className="rounded-full border border-charcoal/15 bg-cream-100 px-3 py-1 text-[11px] font-semibold text-charcoal"
                    >
                      {PAYMENT_STATUSES.map((p) => (
                        <option key={p} value={p}>
                          Pay: {p}
                        </option>
                      ))}
                    </select>
                    <a
                      href={customerWhatsAppHref(o)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#1B6E41] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#155934]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WA Update
                    </a>
                    <button
                      type="button"
                      onClick={() => removeOrder(o)}
                      className="rounded-full p-1.5 text-charcoal-400 hover:bg-rose-50 hover:text-rose-700"
                      title="Delete order"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Order Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-charcoal/10 bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Log New Order (Auto-Deducts Stock)
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-charcoal-600">
                  Customer / Store Name *
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    placeholder="e.g. Meenakshi Stores"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Phone / WhatsApp *
                  <input
                    required
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  City
                  <input
                    value={form.customerCity}
                    onChange={(e) => setForm({ ...form, customerCity: e.target.value })}
                    placeholder="Madurai / Theni / Chennai"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Order Channel
                  <select
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value as OrderChannel })}
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  >
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="WEBSITE">Website</option>
                    <option value="PHONE">Phone Call</option>
                    <option value="DISTRIBUTOR">Distributor / Bulk</option>
                    <option value="WALK_IN">Theni Office Walk-in</option>
                  </select>
                </label>
              </div>

              {/* Line Item Picker */}
              <div className="rounded-2xl border border-forest/15 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-olive">
                  Add Oil Items
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <select
                    value={selectedSkuId}
                    onChange={(e) => setSelectedSkuId(e.target.value)}
                    className="min-w-[200px] flex-1 rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-xs"
                  >
                    {stockItems.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.productName} ({s.variantLabel}) — {formatInr(s.price)} · [{s.stockQty} left]
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={lineQty}
                    onChange={(e) => setLineQty(Number(e.target.value))}
                    className="w-20 rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addLine}
                    className="rounded-xl bg-mustard px-4 py-2 text-xs font-bold text-forest-900 hover:bg-mustard-300"
                  >
                    + Add
                  </button>
                </div>

                {lines.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-charcoal/10 pt-2.5 text-xs">
                    {lines.map((l, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl bg-cream-100 px-3 py-1.5"
                      >
                        <span>
                          <strong>{l.qty}×</strong> {l.productName} ({l.variantLabel})
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold tabular-nums">
                            {formatInr(l.qty * l.unitPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setLines((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="text-rose-700 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <label className="text-xs font-semibold text-charcoal-600">
                  Offer Code
                  <input
                    value={form.offerCode}
                    onChange={(e) => setForm({ ...form, offerCode: e.target.value.toUpperCase() })}
                    placeholder="PONGAL15"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono uppercase"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Discount (₹)
                  <input
                    type="number"
                    min={0}
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Payment
                  <select
                    value={form.paymentStatus}
                    onChange={(e) => setForm({ ...form, paymentStatus: e.target.value as PaymentStatus })}
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  >
                    {PAYMENT_STATUSES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Order Status
                  <select
                    value={form.orderStatus}
                    onChange={(e) => setForm({ ...form, orderStatus: e.target.value as OrderStatus })}
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-charcoal-600">
                Delivery / Courier Notes
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Address landmark, parcel service, LR number..."
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-forest p-4 text-cream">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.deductStock}
                    onChange={(e) => setForm({ ...form, deductStock: e.target.checked })}
                    className="h-4 w-4 accent-mustard"
                  />
                  Auto-deduct these bottles from Stock inventory
                </label>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-widest text-cream/70">
                    Order Total
                  </div>
                  <div className="font-serif text-2xl font-semibold tabular-nums text-mustard-300">
                    {formatInr(total)}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-forest px-6 py-2 text-xs font-semibold text-cream hover:bg-forest-700"
                >
                  Save Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
