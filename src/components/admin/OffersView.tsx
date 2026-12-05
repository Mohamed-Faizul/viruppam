"use client";

import React, { useEffect, useState } from "react";
import {
  BadgePercent,
  Check,
  Copy,
  Edit3,
  Megaphone,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { DiscountType, OfferRecord, OfferScope } from "@/lib/admin-types";
import { formatShortDate } from "@/lib/admin-types";
import { formatInr } from "@/data/site";

interface OffersViewProps {
  notify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

const SCOPE_LABELS: Record<OfferScope, string> = {
  ALL: "All Oils",
  COLD_PRESSED: "Cold Pressed Only",
  WOOD_PRESSED: "Wood Pressed Only",
  groundnut: "Groundnut Oil",
  sesame: "Sesame Oil",
  coconut: "Coconut Oil",
};

const EMPTY_FORM = {
  title: "",
  code: "",
  description: "",
  discountType: "PERCENT" as DiscountType,
  discountValue: 10,
  minOrderAmount: 500,
  maxDiscount: "",
  appliesTo: "ALL" as OfferScope,
  usageLimit: "",
  startsAt: "2026-12-05",
  endsAt: "2027-01-31",
  isActive: true,
  showBanner: false,
  bannerText: "",
};

export default function OffersView({ notify, onDataChanged }: OffersViewProps) {
  const [offers, setOffers] = useState<OfferRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/offers");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOffers(data.offers || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load offers", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (o: OfferRecord) => {
    setEditId(o.id);
    setForm({
      title: o.title,
      code: o.code,
      description: o.description,
      discountType: o.discountType,
      discountValue: o.discountValue,
      minOrderAmount: o.minOrderAmount,
      maxDiscount: o.maxDiscount !== null ? String(o.maxDiscount) : "",
      appliesTo: o.appliesTo,
      usageLimit: o.usageLimit !== null ? String(o.usageLimit) : "",
      startsAt: o.startsAt,
      endsAt: o.endsAt,
      isActive: o.isActive,
      showBanner: o.showBanner,
      bannerText: o.bannerText,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editId ? `/api/admin/offers/${editId}` : "/api/admin/offers";
      const res = await fetch(url, {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setModalOpen(false);
      await load();
      onDataChanged();
      notify(editId ? `Updated offer ${data.offer.code}.` : `Created offer ${data.offer.code}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    }
  };

  const toggleField = async (o: OfferRecord, field: "isActive" | "showBanner") => {
    try {
      const next = !o[field];
      const res = await fetch(`/api/admin/offers/${o.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          [field]: next,
          ...(field === "showBanner" && next ? { isActive: true } : {}),
        }),
      });
      if (!res.ok) throw new Error("Update failed");
      await load();
      onDataChanged();
      if (field === "showBanner") {
        notify(
          next
            ? `${o.code} is now live on the website top announcement bar!`
            : `Removed ${o.code} from the top announcement bar.`
        );
      } else {
        notify(`${o.code} ${next ? "activated" : "paused"}.`);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleDelete = async (o: OfferRecord) => {
    if (!confirm(`Delete offer ${o.code} (${o.title})?`)) return;
    const res = await fetch(`/api/admin/offers/${o.id}`, { method: "DELETE" });
    if (res.ok) {
      setOffers((prev) => prev.filter((x) => x.id !== o.id));
      notify(`Deleted offer ${o.code}.`);
      onDataChanged();
    }
  };

  const copyCode = (o: OfferRecord) => {
    navigator.clipboard?.writeText(o.code).catch(() => {});
    setCopiedId(o.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const formatBadge = (o: OfferRecord) => {
    if (o.discountType === "PERCENT") return `${o.discountValue}% OFF`;
    if (o.discountType === "FLAT") return `${formatInr(o.discountValue)} OFF`;
    return "FREE DELIVERY";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Promotions &amp; Festive Deals
          </p>
          <h3 className="font-serif text-xl font-semibold text-forest">
            Offers, Coupon Codes &amp; Live Storefront Banner
          </h3>
          <p className="mt-1 text-xs text-charcoal-400">
            Flip &ldquo;Show on Top Bar&rdquo; on any active offer to push it live onto the VIRUPPAM homepage announcement strip.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream shadow-sm transition hover:bg-forest-700"
        >
          <Plus className="h-4 w-4" /> New Offer
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-3xl bg-white/80" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-charcoal/20 bg-white/70 p-12 text-center text-sm text-charcoal-400">
          No offers created yet. Click <strong>New Offer</strong> to launch your first festive discount.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {offers.map((o) => {
            const pctUsed =
              o.usageLimit && o.usageLimit > 0
                ? Math.min(100, Math.round((o.usageCount / o.usageLimit) * 100))
                : null;
            return (
              <div
                key={o.id}
                className={`relative flex flex-col justify-between rounded-3xl border p-5 transition ${
                  o.showBanner
                    ? "border-mustard bg-gradient-to-br from-mustard-100/45 via-white to-cream-100 shadow-[0_18px_44px_-28px_rgba(214,161,59,0.55)]"
                    : o.isActive
                    ? "border-charcoal/10 bg-white shadow-[0_14px_34px_-26px_rgba(35,75,53,0.2)]"
                    : "border-charcoal/10 bg-cream-200/45 opacity-75"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest px-3 py-1 text-[11px] font-bold tracking-wide text-mustard-300">
                        <BadgePercent className="h-3.5 w-3.5" />
                        {formatBadge(o)}
                      </span>
                      <span className="rounded-full bg-forest-50 px-2.5 py-1 text-[10.5px] font-semibold text-forest">
                        {SCOPE_LABELS[o.appliesTo] || o.appliesTo}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(o)}
                        className="rounded-xl p-1.5 text-forest hover:bg-forest-50"
                        title="Edit offer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(o)}
                        className="rounded-xl p-1.5 text-charcoal-400 hover:bg-rose-50 hover:text-rose-700"
                        title="Delete offer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h4 className="mt-3 font-serif text-xl font-semibold text-forest">
                    {o.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-charcoal-600">
                    {o.description || "No description provided."}
                  </p>

                  {/* Coupon pill */}
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyCode(o)}
                      className="inline-flex items-center gap-2 rounded-xl border border-dashed border-mustard-600/60 bg-cream-100 px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-forest hover:bg-mustard-100/60"
                    >
                      {o.code}
                      {copiedId === o.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-charcoal-400" />
                      )}
                    </button>
                    <span className="text-[11px] text-charcoal-400">
                      Min order {formatInr(o.minOrderAmount)}
                      {o.maxDiscount ? ` · Max ${formatInr(o.maxDiscount)}` : ""}
                    </span>
                  </div>

                  {/* Usage progress */}
                  <div className="mt-4 flex items-center justify-between text-[11px] text-charcoal-600">
                    <span>
                      Valid {formatShortDate(o.startsAt)} – {formatShortDate(o.endsAt)}
                    </span>
                    <span className="font-semibold tabular-nums text-forest">
                      {o.usageCount}
                      {o.usageLimit ? ` / ${o.usageLimit}` : ""} used
                    </span>
                  </div>
                  {pctUsed !== null && (
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream-200">
                      <div
                        className="h-full rounded-full bg-mustard"
                        style={{ width: `${pctUsed}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Footer switches */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/10 pt-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleField(o, "isActive")}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      o.isActive
                        ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                        : "bg-charcoal/10 text-charcoal-600 hover:bg-charcoal/20"
                    }`}
                  >
                    {o.isActive ? "● Active" : "○ Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleField(o, "showBanner")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      o.showBanner
                        ? "bg-mustard text-forest-900 shadow-xs"
                        : "border border-charcoal/15 bg-cream-100 text-charcoal-600 hover:border-mustard"
                    }`}
                  >
                    <Megaphone className="h-3.5 w-3.5" />
                    {o.showBanner ? "Live on Top Bar" : "Show on Top Bar"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-charcoal/10 bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-forest">
                {editId ? "Edit Offer" : "Create New Offer / Coupon"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <label className="text-xs font-semibold text-charcoal-600">
                Offer Title *
                <input
                  required
                  placeholder="Pongal Family Offer"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Coupon Code *
                <input
                  required
                  placeholder="PONGAL15"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono uppercase"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Description
                <input
                  placeholder="15% off cold-pressed & wood-pressed oils"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Discount Type
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value as DiscountType })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                >
                  <option value="PERCENT">Percentage (%)</option>
                  <option value="FLAT">Flat Amount (₹)</option>
                  <option value="FREE_SHIPPING">Free Shipping</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                {form.discountType === "PERCENT" ? "Discount %" : form.discountType === "FLAT" ? "Flat ₹ Off" : "Value (0)"}
                <input
                  type="number"
                  min={0}
                  max={form.discountType === "PERCENT" ? 90 : 100000}
                  disabled={form.discountType === "FREE_SHIPPING"}
                  value={form.discountValue}
                  onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm disabled:opacity-50"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Applies To
                <select
                  value={form.appliesTo}
                  onChange={(e) => setForm({ ...form, appliesTo: e.target.value as OfferScope })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                >
                  {Object.entries(SCOPE_LABELS).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Min Order Value (₹)
                <input
                  type="number"
                  min={0}
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Max Discount Cap (₹, optional)
                <input
                  type="number"
                  min={0}
                  placeholder="Unlimited"
                  value={form.maxDiscount}
                  onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Usage Limit (optional)
                <input
                  type="number"
                  min={1}
                  placeholder="Unlimited"
                  value={form.usageLimit}
                  onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Start Date *
                <input
                  type="date"
                  required
                  value={form.startsAt}
                  onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                End Date *
                <input
                  type="date"
                  required
                  value={form.endsAt}
                  onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Website Top Announcement Text (if shown on banner)
                <input
                  placeholder="Pongal Special: Use PONGAL15 for 15% OFF pure cold-pressed oils"
                  value={form.bannerText}
                  onChange={(e) => setForm({ ...form, bannerText: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="h-4 w-4 accent-forest"
                  />
                  Offer is active
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-charcoal">
                  <input
                    type="checkbox"
                    checked={form.showBanner}
                    onChange={(e) => setForm({ ...form, showBanner: e.target.checked })}
                    className="h-4 w-4 accent-forest"
                  />
                  Display on live website announcement bar
                </label>
              </div>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream hover:bg-forest-700"
                >
                  {editId ? "Update Offer" : "Create Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
