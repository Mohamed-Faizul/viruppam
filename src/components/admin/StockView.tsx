"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Download,
  Edit3,
  History,
  Minus,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { StockItem, StockLog } from "@/lib/admin-types";
import { formatDateTime } from "@/lib/admin-types";
import { formatInr } from "@/data/site";

interface StockViewProps {
  notify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

export default function StockView({ notify, onDataChanged }: StockViewProps) {
  const [items, setItems] = useState<StockItem[]>([]);
  const [logs, setLogs] = useState<StockLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"ALL" | "groundnut" | "sesame" | "coconut">("ALL");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [sizeFilter, setSizeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "LOW" | "OUT" | "HEALTHY">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<StockItem | null>(null);
  const [editForm, setEditForm] = useState({
    productName: "",
    tamilName: "",
    productSlug: "",
    category: "groundnut" as "groundnut" | "sesame" | "coconut",
    method: "WOOD_PRESSED" as "COLD_PRESSED" | "WOOD_PRESSED",
    variantLabel: "",
    litresPerUnit: 1,
    image: "",
    stockQty: 0,
    lowStockThreshold: 12,
    price: 0,
    mrp: 0,
    batchCode: "",
    packedDate: "",
    isActive: true,
    reason: "",
  });
  const [showAdd, setShowAdd] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [newSku, setNewSku] = useState({
    sku: "",
    productSlug: "",
    image: "",
    productName: "Viruppam Wood Pressed Groundnut Oil",
    tamilName: "மரச்செக்கு கடலை எண்ணெய்",
    category: "groundnut" as "groundnut" | "sesame" | "coconut",
    method: "WOOD_PRESSED" as "COLD_PRESSED" | "WOOD_PRESSED",
    variantLabel: "500 ml",
    litresPerUnit: 0.5,
    price: 210,
    mrp: 235,
    stockQty: 20,
    lowStockThreshold: 10,
    batchCode: "VRP-26W49-GN",
    packedDate: "2026-12-05",
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stock");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch stock");
      setItems(data.items || []);
      setLogs(data.logs || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not load stock", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const brands = useMemo(() => {
    const names = new Map<string, string>();
    items.forEach((item) => {
      const sku = item.sku.toUpperCase();
      const key = sku.startsWith("KAV-") || sku.startsWith("KVG-") ? "kavigai" : sku.startsWith("NTR-") ? "natrinai" : sku.startsWith("VRP-") ? "viruppam" : "";
      if (key) names.set(key, key.charAt(0).toUpperCase() + key.slice(1));
    });
    return ["kavigai", "natrinai", "viruppam"].filter((key) => names.has(key)).map((key) => [key, names.get(key)!] as [string, string]);
  }, [items]);
  const sizes = useMemo(() => [...new Set(items.map((item) => item.variantLabel))].sort((a, b) => {
    const n = (v: string) => parseFloat(v) || 0;
    return n(a) - n(b);
  }), [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((i) => {
      if (catFilter !== "ALL" && i.category !== catFilter) return false;
      const sku = i.sku.toUpperCase();
      const itemBrand = sku.startsWith("KAV-") || sku.startsWith("KVG-") ? "kavigai" : sku.startsWith("NTR-") ? "natrinai" : sku.startsWith("VRP-") ? "viruppam" : "";
      if (brandFilter !== "ALL" && itemBrand !== brandFilter) return false;
      if (sizeFilter !== "ALL" && i.variantLabel !== sizeFilter) return false;
      if (statusFilter === "OUT" && i.stockQty !== 0) return false;
      if (statusFilter === "LOW" && !(i.stockQty > 0 && i.stockQty <= i.lowStockThreshold)) return false;
      if (statusFilter === "HEALTHY" && i.stockQty <= i.lowStockThreshold) return false;
      if (q) {
        return (
          i.sku.toLowerCase().includes(q) ||
          i.productName.toLowerCase().includes(q) ||
          i.variantLabel.toLowerCase().includes(q) ||
          i.batchCode.toLowerCase().includes(q) ||
          i.tamilName.includes(q)
        );
      }
      return true;
    });
  }, [items, search, catFilter, brandFilter, sizeFilter, statusFilter]);

  const totals = useMemo(() => {
    return {
      units: items.reduce((s, i) => s + i.stockQty, 0),
      litres: Math.round(items.reduce((s, i) => s + i.stockQty * i.litresPerUnit, 0) * 10) / 10,
      value: items.reduce((s, i) => s + i.stockQty * i.price, 0),
      low: items.filter((i) => i.stockQty <= i.lowStockThreshold).length,
    };
  }, [items]);

  const quickAdjust = async (item: StockItem, delta: number) => {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/stock/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          delta,
          reason: delta > 0 ? `Quick restock (+${delta})` : `Quick deduction (${delta})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems((prev) => prev.map((x) => (x.id === item.id ? data.item : x)));
      notify(`${item.sku} updated to ${data.item.stockQty} units.`);
      onDataChanged();
      loadLogsOnly();
    } catch (e) {
      notify(e instanceof Error ? e.message : "Update failed", "error");
    } finally {
      setBusyId(null);
    }
  };

  const loadLogsOnly = async () => {
    const res = await fetch("/api/admin/stock");
    if (res.ok) {
      const data = await res.json();
      setLogs(data.logs || []);
    }
  };

  const openEdit = (item: StockItem) => {
    setEditing(item);
    setEditForm({
      productName: item.productName,
      tamilName: item.tamilName,
      productSlug: item.productSlug,
      category: item.category,
      method: item.method,
      variantLabel: item.variantLabel,
      litresPerUnit: item.litresPerUnit,
      image: item.image,
      stockQty: item.stockQty,
      lowStockThreshold: item.lowStockThreshold,
      price: item.price,
      mrp: item.mrp,
      batchCode: item.batchCode,
      packedDate: item.packedDate,
      isActive: item.isActive,
      reason: "",
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setBusyId(editing.id);
    try {
      const res = await fetch(`/api/admin/stock/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems((prev) => prev.map((x) => (x.id === editing.id ? data.item : x)));
      setEditing(null);
      notify(`Saved changes for ${data.item.sku}.`);
      onDataChanged();
      loadLogsOnly();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateSku = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSku),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems((prev) => [...prev, data.item]);
      setShowAdd(false);
      setNewSku((p) => ({ ...p, sku: "" }));
      notify(`Created new SKU ${data.item.sku}.`);
      onDataChanged();
      loadLogsOnly();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Create failed", "error");
    }
  };

  const handleDelete = async (item: StockItem) => {
    if (!confirm(`Delete SKU ${item.sku} (${item.productName} ${item.variantLabel})?`)) return;
    try {
      const res = await fetch(`/api/admin/stock/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      notify(`Deleted ${item.sku}.`);
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const exportCsv = () => {
    const header = "SKU,Product,Method,Category,Pack,Litres,Price INR,MRP INR,Stock Qty,Min Alert,Batch,Packed Date,Status";
    const rows = items.map((i) =>
      [
        i.sku,
        `"${i.productName}"`,
        i.method,
        i.category,
        i.variantLabel,
        i.litresPerUnit,
        i.price,
        i.mrp,
        i.stockQty,
        i.lowStockThreshold,
        i.batchCode,
        i.packedDate,
        i.isActive ? "ACTIVE" : "HIDDEN",
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `viruppam-stock-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-5">
      {/* Top summary strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-charcoal-400">
            Total SKUs
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold text-forest">{items.length}</p>
        </div>
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-charcoal-400">
            Bottles in Stock
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-forest">
            {totals.units.toLocaleString("en-IN")}{" "}
            <span className="font-sans text-xs font-normal text-charcoal-400">
              ({totals.litres} L)
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-charcoal-400">
            Stock Valuation
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-forest">
            {formatInr(totals.value)}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-amber-800">
            Low / Out Alerts
          </p>
          <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-amber-950">
            {totals.low} SKUs
          </p>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-4">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, oil, batch..."
              className="w-full rounded-full border border-charcoal/14 bg-cream-100 py-2 pl-9 pr-4 text-xs focus:border-forest focus:bg-white focus:outline-none"
            />
          </div>
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            aria-label="Filter by brand"
            className="rounded-full border border-charcoal/14 bg-cream-100 px-3.5 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="ALL">All Brands</option>
            {brands.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
            aria-label="Filter by pack size"
            className="rounded-full border border-charcoal/14 bg-cream-100 px-3.5 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="ALL">All Sizes</option>
            {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as typeof catFilter)}
            className="rounded-full border border-charcoal/14 bg-cream-100 px-3.5 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="ALL">All Seeds</option>
            <option value="groundnut">Groundnut</option>
            <option value="sesame">Sesame</option>
            <option value="coconut">Coconut</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-full border border-charcoal/14 bg-cream-100 px-3.5 py-2 text-xs font-medium text-charcoal focus:border-forest focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="LOW">Low Stock</option>
            <option value="OUT">Out of Stock</option>
            <option value="HEALTHY">Healthy</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLogs(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-cream-100 px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-forest"
          >
            <History className="h-3.5 w-3.5" /> Movement Log
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-cream-100 px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-forest"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream shadow-sm transition hover:bg-forest-700"
          >
            <Plus className="h-3.5 w-3.5" /> Add Pack SKU
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-[0_16px_42px_-30px_rgba(35,75,53,0.2)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-forest text-cream">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Oil &amp; SKU</th>
                <th className="px-3 py-3.5 font-semibold">Pack</th>
                <th className="px-3 py-3.5 font-semibold">Price / MRP</th>
                <th className="px-3 py-3.5 font-semibold">Batch &amp; Packed</th>
                <th className="px-3 py-3.5 font-semibold">Stock Qty</th>
                <th className="px-3 py-3.5 font-semibold">Quick Adjust</th>
                <th className="px-3 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/8">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-charcoal-400">
                    Loading VIRUPPAM inventory…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-charcoal-400">
                    No oil SKUs match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isOut = item.stockQty === 0;
                  const isLow = item.stockQty > 0 && item.stockQty <= item.lowStockThreshold;
                  const busy = busyId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className={`transition hover:bg-cream-100/75 ${
                        !item.isActive ? "opacity-60" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="h-14 w-14 shrink-0 rounded-xl bg-white p-1 object-contain border border-charcoal/10"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-charcoal">
                              {item.productName}
                            </div>
                            <div className="flex items-center gap-2 text-[10.5px] text-charcoal-400">
                              <span className="font-mono font-semibold text-forest">
                                {item.sku}
                              </span>
                              <span className="font-tamil hidden sm:inline">
                                · {item.tamilName}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-semibold text-forest">
                        <span className="rounded-full bg-cream-200 px-2.5 py-1 text-[11px]">
                          {item.variantLabel}
                        </span>
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        <div className="font-semibold text-charcoal">
                          {formatInr(item.price)}
                        </div>
                        <div className="text-[10.5px] text-charcoal-400 line-through">
                          {formatInr(item.mrp)}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-mono text-[11px] text-charcoal">
                          {item.batchCode || "—"}
                        </div>
                        <div className="text-[10px] text-charcoal-400">
                          {item.packedDate || "No date"}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-serif text-lg font-semibold tabular-nums text-forest">
                          {item.stockQty}
                        </div>
                        <div className="text-[10px] text-charcoal-400">
                          Min {item.lowStockThreshold} · {(item.stockQty * item.litresPerUnit).toFixed(1)} L
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="inline-flex items-center gap-1 rounded-full border border-charcoal/12 bg-cream-100 p-1">
                          <button
                            type="button"
                            disabled={busy || item.stockQty === 0}
                            onClick={() => quickAdjust(item, -5)}
                            className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-charcoal-600 hover:bg-rose-100 hover:text-rose-800 disabled:opacity-35"
                            title="Deduct 5"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            disabled={busy || item.stockQty === 0}
                            onClick={() => quickAdjust(item, -1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-charcoal shadow-xs hover:bg-rose-50 disabled:opacity-35"
                            aria-label="Decrease by 1"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => quickAdjust(item, 1)}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-forest shadow-xs hover:bg-forest-50 disabled:opacity-35"
                            aria-label="Increase by 1"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => quickAdjust(item, 10)}
                            className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-cream hover:bg-forest-700 disabled:opacity-35"
                            title="Restock +10"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {isOut ? (
                          <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[10px] font-bold text-rose-800">
                            Out of stock
                          </span>
                        ) : isLow ? (
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                            Low stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-900">
                            In stock
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded-xl p-2 text-forest hover:bg-forest-50"
                            title="Edit SKU"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="rounded-xl p-2 text-charcoal-400 hover:bg-rose-50 hover:text-rose-700"
                            title="Delete SKU"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit SKU Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-charcoal/10 bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold text-olive">{editing.sku}</p>
                <h3 className="font-serif text-xl font-semibold text-forest">
                  {editing.productName} ({editing.variantLabel})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 text-charcoal-400 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={saveEdit} className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">Product Name
                <input required value={editForm.productName} onChange={(e) => setEditForm({ ...editForm, productName: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">Tamil Name
                <input value={editForm.tamilName} onChange={(e) => setEditForm({ ...editForm, tamilName: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">Product Slug
                <input required value={editForm.productSlug} onChange={(e) => setEditForm({ ...editForm, productSlug: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">Brand / Category
                <select value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value as typeof editForm.category })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"><option value="groundnut">Groundnut</option><option value="sesame">Sesame</option><option value="coconut">Coconut</option></select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">Pressing Method
                <select value={editForm.method} onChange={(e) => setEditForm({ ...editForm, method: e.target.value as typeof editForm.method })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"><option value="WOOD_PRESSED">Wood Pressed</option></select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">Pack Size
                <input required value={editForm.variantLabel} onChange={(e) => setEditForm({ ...editForm, variantLabel: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">Litres per unit
                <input type="number" min="0.01" step="0.01" required value={editForm.litresPerUnit} onChange={(e) => setEditForm({ ...editForm, litresPerUnit: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">Pack Image Path
                <input value={editForm.image} onChange={(e) => setEditForm({ ...editForm, image: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono text-charcoal" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Stock Quantity
                <input
                  type="number"
                  min={0}
                  required
                  value={editForm.stockQty}
                  onChange={(e) => setEditForm({ ...editForm, stockQty: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Low-Stock Alert Threshold
                <input
                  type="number"
                  min={0}
                  required
                  value={editForm.lowStockThreshold}
                  onChange={(e) => setEditForm({ ...editForm, lowStockThreshold: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Selling Price (₹)
                <input
                  type="number"
                  min={1}
                  required
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                MRP (₹)
                <input
                  type="number"
                  min={1}
                  required
                  value={editForm.mrp}
                  onChange={(e) => setEditForm({ ...editForm, mrp: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Batch Code
                <input
                  type="text"
                  value={editForm.batchCode}
                  onChange={(e) => setEditForm({ ...editForm, batchCode: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono text-charcoal"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Packed Date
                <input
                  type="date"
                  value={editForm.packedDate}
                  onChange={(e) => setEditForm({ ...editForm, packedDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Adjustment Reason (logged in history)
                <input
                  type="text"
                  placeholder="e.g. Bottled fresh weekly chekku batch"
                  value={editForm.reason}
                  onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-charcoal sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                  className="h-4 w-4 accent-forest"
                />
                Visible / available for sale on storefront
              </label>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold text-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream hover:bg-forest-700"
                >
                  Save SKU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New SKU Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-charcoal/10 bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Add New Pack Size / SKU
              </h3>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-full p-1.5 text-charcoal-400 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSku} className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-charcoal-600">
                SKU Code *
                <input
                  required
                  placeholder="VRP-CP-GN-15KG"
                  value={newSku.sku}
                  onChange={(e) => setNewSku({ ...newSku, sku: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono uppercase"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Pack Label *
                <input
                  required
                  placeholder="2 L / 15 kg Tin"
                  value={newSku.variantLabel}
                  onChange={(e) => setNewSku({ ...newSku, variantLabel: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Product Name *
                <input
                  required
                  value={newSku.productName}
                  onChange={(e) => setNewSku({ ...newSku, productName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Product Slug (links this pack to the storefront product)
                <input value={newSku.productSlug} onChange={(e) => setNewSku({ ...newSku, productSlug: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Storefront Image Path (leave blank to auto-select supplied pack photo)
                <input value={newSku.image} onChange={(e) => setNewSku({ ...newSku, image: e.target.value })} className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono" />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Oil Seed
                <select
                  value={newSku.category}
                  onChange={(e) => setNewSku({ ...newSku, category: e.target.value as typeof newSku.category })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                >
                  <option value="groundnut">Groundnut</option>
                  <option value="sesame">Sesame</option>
                  <option value="coconut">Coconut</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Method
                <select
                  value={newSku.method}
                  onChange={(e) => setNewSku({ ...newSku, method: e.target.value as typeof newSku.method })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                >
                        <option value="WOOD_PRESSED">Wood Pressed</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Litres per Unit
                <input
                  type="number"
                  step="0.25"
                  min={0.1}
                  value={newSku.litresPerUnit}
                  onChange={(e) => setNewSku({ ...newSku, litresPerUnit: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Initial Qty
                <input
                  type="number"
                  min={0}
                  value={newSku.stockQty}
                  onChange={(e) => setNewSku({ ...newSku, stockQty: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Selling Price (₹)
                <input
                  type="number"
                  min={1}
                  value={newSku.price}
                  onChange={(e) => setNewSku({ ...newSku, price: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                MRP (₹)
                <input
                  type="number"
                  min={1}
                  value={newSku.mrp}
                  onChange={(e) => setNewSku({ ...newSku, mrp: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream hover:bg-forest-700"
                >
                  Create SKU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Movement Drawer */}
      {showLogs && (
        <div className="fixed inset-0 z-50 flex justify-end bg-forest-900/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-olive">
                  Audit Trail
                </p>
                <h3 className="font-serif text-xl font-semibold text-forest">
                  Stock Movement History
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLogs(false)}
                className="rounded-full p-1.5 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {logs.map((l) => (
                <div
                  key={l.id}
                  className="rounded-2xl border border-charcoal/10 bg-white p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-forest">
                      {l.sku}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        l.delta >= 0
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {l.delta >= 0 ? `+${l.delta}` : l.delta} ({l.previousQty} → {l.newQty})
                    </span>
                  </div>
                  <div className="mt-1 font-medium text-charcoal">{l.productLabel}</div>
                  <div className="mt-0.5 text-charcoal-600">{l.reason}</div>
                  <div className="mt-1.5 text-[10px] text-charcoal-400">
                    {l.actorEmail} · {formatDateTime(l.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
