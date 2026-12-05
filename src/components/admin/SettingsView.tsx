"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  Database,
  KeyRound,
  RefreshCw,
  Save,
  AlertCircle,
} from "lucide-react";
import type { AuditLog, SiteSettingsMap } from "@/lib/admin-types";
import { formatDateTime } from "@/lib/admin-types";

interface SettingsViewProps {
  notify: (msg: string, tone?: "success" | "error") => void;
}

interface DbHealth {
  ok: boolean;
  mode: "tidb" | "local";
  version?: string;
  database?: string;
  latencyMs?: number;
  message: string;
}

export default function SettingsView({ notify }: SettingsViewProps) {
  const [settings, setSettings] = useState<SiteSettingsMap | null>(null);
  const [dbHealth, setDbHealth] = useState<DbHealth | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwBusy, setPwBusy] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSettings(data.settings);
      setDbHealth(data.dbHealth);
      setLogs(data.auditLogs || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load settings", "error");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Save failed");
      notify("Storefront settings saved!");
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const runDbAction = async (action: "test" | "seed") => {
    setTesting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.dbHealth) setDbHealth(data.dbHealth);
      if (data.ok) {
        notify(
          action === "seed"
            ? "TiDB schema verified & default rows seeded!"
            : data.dbHealth.message
        );
      } else {
        notify(data.error || data.dbHealth?.message || "Connection test failed", "error");
      }
    } finally {
      setTesting(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwBusy(true);
    try {
      const res = await fetch("/api/admin/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPwForm({ currentPassword: "", newPassword: "" });
      notify("Your admin password has been updated!");
      load();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Password update failed", "error");
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* TiDB Connection Health Card */}
      <div className="rounded-3xl border border-charcoal/10 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                dbHealth?.mode === "tidb" && dbHealth?.ok
                  ? "bg-emerald-100 text-emerald-800"
                  : dbHealth?.ok
                  ? "bg-mustard-100 text-forest"
                  : "bg-rose-100 text-rose-700"
              }`}
            >
              <Database className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-xl font-semibold text-forest">
                  TiDB Cloud Serverless Database
                </h3>
                {dbHealth && (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      dbHealth.mode === "tidb" && dbHealth.ok
                        ? "bg-emerald-100 text-emerald-900"
                        : dbHealth.ok
                        ? "bg-amber-100 text-amber-950"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {dbHealth.ok ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertCircle className="h-3 w-3" />
                    )}
                    {dbHealth.mode === "tidb"
                      ? dbHealth.ok
                        ? `TiDB Connected · ${dbHealth.latencyMs}ms`
                        : "TiDB Connection Error"
                      : "Local JSON Store (Fallback)"}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-charcoal-600">
                {dbHealth?.message || "Checking connection..."}
              </p>
              {dbHealth?.version && (
                <p className="mt-1 font-mono text-[11px] text-olive">
                  Engine: {dbHealth.version} · DB: {dbHealth.database}
                </p>
              )}
              <p className="mt-2 text-[11px] text-charcoal-400">
                See <code className="rounded bg-cream-200 px-1.5 py-0.5 font-mono text-forest">TIDB_VERCEL_SETUP.md</code> and{" "}
                <code className="rounded bg-cream-200 px-1.5 py-0.5 font-mono text-forest">database/schema.sql</code> for the full step-by-step TiDB Cloud → Vercel guide.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={testing}
              onClick={() => runDbAction("test")}
              className="inline-flex items-center gap-1.5 rounded-full border border-forest/25 px-4 py-2 text-xs font-semibold text-forest hover:bg-forest-50 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${testing ? "animate-spin" : ""}`} />
              Test Connection
            </button>
            {dbHealth?.mode === "tidb" && (
              <button
                type="button"
                disabled={testing}
                onClick={() => runDbAction("seed")}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream hover:bg-forest-700 disabled:opacity-50"
              >
                Verify Schema &amp; Seed
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Storefront Settings Form */}
        {settings && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-3xl border border-charcoal/10 bg-white p-6 lg:col-span-7"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
              Live Storefront Details
            </p>
            <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
              Announcement Bar &amp; Contact Info
            </h3>
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Default Top Announcement Bar Text
                <input
                  value={settings.announcement}
                  onChange={(e) =>
                    setSettings({ ...settings, announcement: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm focus:border-forest focus:bg-white focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Phone
                <input
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                WhatsApp Number (digits only)
                <input
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm font-mono"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Email
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Working Hours
                <input
                  value={settings.hours}
                  onChange={(e) => setSettings({ ...settings, hours: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Next Pressing Day Note
                <input
                  value={settings.nextPressingDay}
                  onChange={(e) =>
                    setSettings({ ...settings, nextPressingDay: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600">
                Free Shipping Above (₹)
                <input
                  type="number"
                  value={settings.freeShippingAbove}
                  onChange={(e) =>
                    setSettings({ ...settings, freeShippingAbove: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Theni Office Address
                <textarea
                  rows={2}
                  value={settings.officeAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, officeAddress: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-charcoal-600 sm:col-span-2">
                Vaigai Dam Pressing Unit Address
                <textarea
                  rows={2}
                  value={settings.millAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, millAddress: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div className="mt-5">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream hover:bg-forest-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving..." : "Save Storefront Settings"}
              </button>
            </div>
          </form>
        )}

        {/* Change Own Password */}
        <form
          onSubmit={handleChangePassword}
          className="h-fit rounded-3xl border border-charcoal/10 bg-white p-6 lg:col-span-5"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mustard-600">
            Account Security
          </p>
          <h3 className="mt-1 flex items-center gap-2 font-serif text-xl font-semibold text-forest">
            <KeyRound className="h-5 w-5 text-mustard-600" />
            Change My Password
          </h3>
          <p className="mt-1 text-xs text-charcoal-400">
            Passwords are stored using salted <code className="font-mono">scrypt</code> hashes — never in plain text. Rotate the default password after going live on Vercel.
          </p>
          <div className="mt-4 space-y-3">
            <label className="block text-xs font-semibold text-charcoal-600">
              Current Password *
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, currentPassword: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-charcoal-600">
              New Password * (min 6 characters)
              <input
                type="password"
                required
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm({ ...pwForm, newPassword: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-charcoal/15 bg-cream-100 px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={pwBusy}
              className="w-full rounded-full bg-mustard py-2.5 text-xs font-bold text-forest-900 hover:bg-mustard-300 disabled:opacity-60"
            >
              {pwBusy ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>

      {/* Audit Log Table */}
      <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white">
        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
          <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-forest">
            <Activity className="h-4 w-4 text-olive" />
            Admin Activity Audit Log
          </h3>
          <span className="text-xs text-charcoal-400">Latest {logs.length} events</span>
        </div>
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-cream-100 text-[10px] uppercase tracking-wider text-charcoal-400">
              <tr>
                <th className="px-5 py-2.5">When</th>
                <th className="px-3 py-2.5">Admin</th>
                <th className="px-3 py-2.5">Action</th>
                <th className="px-5 py-2.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/8">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-cream-100/60">
                  <td className="whitespace-nowrap px-5 py-2.5 text-charcoal-400">
                    {formatDateTime(l.createdAt)}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-charcoal">
                    {l.actorEmail}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="rounded-full bg-forest-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-forest">
                      {l.action}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 text-charcoal-600">{l.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
