"use client";

import React, { useEffect, useState } from "react";
import { Droplets, Plus, Thermometer, Trash2, X } from "lucide-react";
import type { BatchStage, PressingBatch } from "@/lib/admin-types";
import { formatShortDate } from "@/lib/admin-types";

interface BatchesViewProps {
  notify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

const STAGES: { key: BatchStage; label: string }[] = [
  { key: "SUN_DRYING", label: "1. Sun-Drying" },
  { key: "PRESSING", label: "2. Pressing" },
  { key: "SETTLING", label: "3. Settling" },
  { key: "FILTERING", label: "4. Filtering" },
  { key: "BOTTLED", label: "5. Bottled" },
];

export default function BatchesView({ notify, onDataChanged }: BatchesViewProps) {
  const [batches, setBatches] = useState<PressingBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    batchCode: "VRP-26W50-GN",
    oilCategory: "groundnut" as "groundnut" | "sesame" | "coconut",
    method: "WOOD_PRESSED" as "COLD_PRESSED" | "WOOD_PRESSED",
    seedOrigin: "Vaigai Dam farms, Theni",
    rawSeedKg: 200,
    oilYieldLitres: 84,
    pressTempC: 37.2,
    stage: "PRESSING" as BatchStage,
    pressedDate: "2026-12-05",
    operatorName: "Murugan K.",
    notes: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/batches");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setBatches(data.batches || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load batches", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOpen(false);
      await load();
      onDataChanged();
      notify(`Logged pressing batch ${data.batch.batchCode}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not log batch", "error");
    }
  };

  const setStage = async (b: PressingBatch, stage: BatchStage) => {
    const res = await fetch(`/api/admin/batches/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    const data = await res.json();
    if (res.ok) {
      setBatches((prev) => prev.map((x) => (x.id === b.id ? data.batch : x)));
      notify(`${b.batchCode} moved to ${stage.replace("_", " ")}.`);
      onDataChanged();
    }
  };

  const handleDelete = async (b: PressingBatch) => {
    if (!confirm(`Delete batch ${b.batchCode}?`)) return;
    const res = await fetch(`/api/admin/batches/${b.id}`, { method: "DELETE" });
    if (res.ok) {
      setBatches((prev) => prev.filter((x) => x.id !== b.id));
      notify(`Removed ${b.batchCode}.`);
      onDataChanged();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Vaigai Dam Pressing Unit · Quality Log
          </p>
          <h3 className="font-serif text-xl font-semibold text-forest">
            Weekly Chekku &amp; Mara Chekku Batches
          </h3>
          <p className="mt-1 text-xs text-charcoal-400">
            Track raw seed weight, extraction yield %, press temperature (cool press ≤ 42°C), and batch code traceability printed on every bottle.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream shadow-sm hover:bg-forest-700"
        >
          <Plus className="h-4 w-4" /> Log Pressing Batch
        </button>
      </div>

      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl bg-white/80" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {batches.map((b) => {
            const yieldPct =
              b.rawSeedKg > 0
                ? ((b.oilYieldLitres / b.rawSeedKg) * 100).toFixed(1)
                : "0.0";
            const coolOk = b.pressTempC <= 42;
            const stageIdx = STAGES.findIndex((s) => s.key === b.stage);
            return (
              <div
                key={b.id}
                className="rounded-3xl border border-charcoal/10 bg-white p-5 shadow-[0_14px_34px_-26px_rgba(35,75,53,0.18)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-forest">
                        {b.batchCode}
                      </span>
                      <span className="rounded-full bg-mustard-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-forest">
                        {b.method === "WOOD_PRESSED" ? "Wood Mara Chekku" : "Cold Pressed"}
                      </span>
                      <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-forest">
                        {b.oilCategory}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-charcoal-600">
                      Origin: <strong>{b.seedOrigin}</strong> · Pressed{" "}
                      {formatShortDate(b.pressedDate)}
                      {b.operatorName ? ` · ${b.operatorName}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(b)}
                    className="rounded-xl p-1.5 text-charcoal-400 hover:bg-rose-50 hover:text-rose-700"
                    title="Delete batch"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl bg-cream-100 p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-charcoal-400">
                      Raw Seed
                    </div>
                    <div className="mt-0.5 font-serif text-lg font-semibold tabular-nums text-forest">
                      {b.rawSeedKg} kg
                    </div>
                  </div>
                  <div className="rounded-2xl bg-cream-100 p-2.5">
                    <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-charcoal-400">
                      <Droplets className="h-3 w-3 text-mustard-600" /> Yield ({yieldPct}%)
                    </div>
                    <div className="mt-0.5 font-serif text-lg font-semibold tabular-nums text-forest">
                      {b.oilYieldLitres} L
                    </div>
                  </div>
                  <div
                    className={`rounded-2xl p-2.5 ${
                      coolOk ? "bg-emerald-50 text-emerald-900" : "bg-amber-100 text-amber-950"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider">
                      <Thermometer className="h-3 w-3" /> Press Temp
                    </div>
                    <div className="mt-0.5 font-serif text-lg font-semibold tabular-nums">
                      {b.pressTempC}°C
                    </div>
                  </div>
                </div>

                {/* Interactive 5-stage progress strip */}
                <div className="mt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {STAGES.map((st, idx) => {
                      const active = b.stage === st.key;
                      const done = idx < stageIdx;
                      return (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setStage(b, st.key)}
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                            active
                              ? "bg-forest text-mustard-300 shadow-xs"
                              : done
                              ? "bg-mustard/25 text-forest"
                              : "bg-cream-200/70 text-charcoal-400 hover:bg-cream-200 hover:text-charcoal"
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {b.notes && (
                  <p className="mt-3 border-t border-charcoal/8 pt-2.5 text-xs text-charcoal-600">
                    {b.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-charcoal/10 bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-forest">
                Log New Pressing Batch
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold text-charcoal-600">
                Batch Code *
                <input
                  required
                  value={form.batchCode}
                  onChange={(e) => setForm({ ...form, batchCode: e.target.value.toUpperCase() })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm font-mono uppercase"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Pressing Date *
                <input
                  type="date"
                  required
                  value={form.pressedDate}
                  onChange={(e) => setForm({ ...form, pressedDate: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Oil Seed
                <select
                  value={form.oilCategory}
                  onChange={(e) => setForm({ ...form, oilCategory: e.target.value as typeof form.oilCategory })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                >
                  <option value="groundnut">Groundnut</option>
                  <option value="sesame">Sesame</option>
                  <option value="coconut">Coconut</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Pressing Method
                <select
                  value={form.method}
                  onChange={(e) => setForm({ ...form, method: e.target.value as typeof form.method })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                >
                  <option value="COLD_PRESSED">Cold Pressed</option>
                  <option value="WOOD_PRESSED">Wood Mara Chekku</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Farmer / Seed Origin
                <input
                  value={form.seedOrigin}
                  onChange={(e) => setForm({ ...form, seedOrigin: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Raw Seed Weight (kg)
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  value={form.rawSeedKg}
                  onChange={(e) => setForm({ ...form, rawSeedKg: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Oil Yield (Litres)
                <input
                  type="number"
                  step="0.5"
                  min={0}
                  value={form.oilYieldLitres}
                  onChange={(e) => setForm({ ...form, oilYieldLitres: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Press Temp (°C · target ≤ 42°C)
                <input
                  type="number"
                  step="0.1"
                  value={form.pressTempC}
                  onChange={(e) => setForm({ ...form, pressTempC: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Mill Operator
                <input
                  value={form.operatorName}
                  onChange={(e) => setForm({ ...form, operatorName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Quality Notes
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Aroma, clarity, expected bottling date..."
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                />
              </label>
              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-cream hover:bg-forest-700"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
