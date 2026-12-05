"use client";

import React, { useEffect, useState } from "react";
import {
  Edit3,
  KeyRound,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import {
  ALL_PERMISSIONS,
  ROLE_META,
  formatDateTime,
  type AdminPermission,
  type AdminRole,
  type AdminUserPublic,
} from "@/lib/admin-types";

interface SubAdminsViewProps {
  currentUser: AdminUserPublic;
  notify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

export default function SubAdminsView({
  currentUser,
  notify,
  onDataChanged,
}: SubAdminsViewProps) {
  const [admins, setAdmins] = useState<AdminUserPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUserPublic | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "MANAGER" as AdminRole,
    permissions: [...ROLE_META.MANAGER.defaultPermissions] as AdminPermission[],
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/sub-admins");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdmins(data.admins || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load team", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "",
      email: "",
      phone: "",
      password: "",
      role: "STOCK_CLERK",
      permissions: [...ROLE_META.STOCK_CLERK.defaultPermissions],
    });
    setModalOpen(true);
  };

  const openEdit = (a: AdminUserPublic) => {
    setEditing(a);
    setForm({
      name: a.name,
      email: a.email,
      phone: a.phone,
      password: "",
      role: a.role,
      permissions: [...a.permissions],
    });
    setModalOpen(true);
  };

  const applyRolePreset = (role: AdminRole) => {
    setForm((prev) => ({
      ...prev,
      role,
      permissions: [...ROLE_META[role].defaultPermissions],
    }));
  };

  const togglePerm = (perm: AdminPermission) => {
    if (perm === "dashboard") return;
    setForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editing
        ? `/api/admin/sub-admins/${editing.id}`
        : "/api/admin/sub-admins";
      const payload = editing
        ? {
            name: form.name,
            phone: form.phone,
            role: form.role,
            permissions: form.permissions,
            ...(form.password.trim() ? { newPassword: form.password } : {}),
          }
        : form;
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setModalOpen(false);
      await load();
      onDataChanged();
      notify(
        editing
          ? `Updated access for ${form.name}.`
          : `Sub-admin ${form.name} created — they can now log in at /admin/login.`
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Save failed", "error");
    }
  };

  const toggleStatus = async (a: AdminUserPublic) => {
    const next = a.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    try {
      const res = await fetch(`/api/admin/sub-admins/${a.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdmins((prev) => prev.map((x) => (x.id === a.id ? data.admin : x)));
      notify(`${a.name} is now ${next.toLowerCase()}.`);
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Action failed", "error");
    }
  };

  const handleDelete = async (a: AdminUserPublic) => {
    if (!confirm(`Remove sub-admin ${a.name} (${a.email})? They will immediately lose access.`))
      return;
    try {
      const res = await fetch(`/api/admin/sub-admins/${a.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdmins((prev) => prev.filter((x) => x.id !== a.id));
      notify(`Removed ${a.name}.`);
      onDataChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Team &amp; Access Control (RBAC)
          </p>
          <h3 className="font-serif text-xl font-semibold text-forest">
            Sub-Admins &amp; Staff Permissions
          </h3>
          <p className="mt-1 text-xs text-charcoal-400">
            Assign separate logins for your Vaigai Dam mill clerk, sales lead, or marketing manager with per-module permissions enforced on every API route.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-cream shadow-sm transition hover:bg-forest-700"
        >
          <Plus className="h-4 w-4" /> Add Sub-Admin
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {loading ? (
          <div className="col-span-full h-40 animate-pulse rounded-3xl bg-white/80" />
        ) : (
          admins.map((a) => {
            const isSelf = a.id === currentUser.id;
            const meta = ROLE_META[a.role] || ROLE_META.MANAGER;
            return (
              <div
                key={a.id}
                className={`rounded-3xl border p-5 transition ${
                  a.status === "SUSPENDED"
                    ? "border-rose-200 bg-rose-50/30 opacity-80"
                    : "border-charcoal/10 bg-white shadow-[0_14px_34px_-26px_rgba(35,75,53,0.18)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest text-sm font-bold text-mustard-300">
                      {a.name
                        .split(" ")
                        .slice(0, 2)
                        .map((s) => s[0])
                        .join("")
                        .toUpperCase()}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-serif text-lg font-semibold text-forest">
                          {a.name}
                        </h4>
                        {isSelf && (
                          <span className="rounded-full bg-mustard-100 px-2 py-0.5 text-[10px] font-bold text-forest">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-charcoal-600">{a.email}</p>
                      {a.phone && (
                        <p className="text-[11px] text-charcoal-400">{a.phone}</p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[10.5px] font-bold ${meta.color}`}
                  >
                    {meta.label}
                  </span>
                </div>

                {/* Permission chips */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {a.role === "SUPER_ADMIN" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-2.5 py-1 text-[10.5px] font-semibold text-forest">
                      <ShieldCheck className="h-3.5 w-3.5 text-mustard-600" />
                      Full unrestricted access (all 9 modules)
                    </span>
                  ) : (
                    a.permissions.map((p) => (
                      <span
                        key={p}
                        className="rounded-full border border-charcoal/10 bg-cream-100 px-2.5 py-0.5 text-[10px] font-medium capitalize text-charcoal-600"
                      >
                        {p.replace("_", " ")}
                      </span>
                    ))
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-charcoal/8 pt-3 text-[11px]">
                  <span className="text-charcoal-400">
                    Last login: <strong className="text-charcoal-600">{formatDateTime(a.lastLoginAt)}</strong>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(a)}
                      className="inline-flex items-center gap-1 rounded-full border border-charcoal/15 px-2.5 py-1 font-semibold text-forest hover:bg-forest-50"
                    >
                      <Edit3 className="h-3 w-3" /> Edit / Reset PW
                    </button>
                    {!isSelf && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleStatus(a)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold ${
                            a.status === "ACTIVE"
                              ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                              : "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                          }`}
                        >
                          {a.status === "ACTIVE" ? (
                            <>
                              <UserX className="h-3 w-3" /> Suspend
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3 w-3" /> Activate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(a)}
                          className="rounded-full p-1.5 text-charcoal-400 hover:bg-rose-100 hover:text-rose-700"
                          title="Delete sub-admin"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Sub-Admin Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-900/60 p-4 backdrop-blur-xs">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-charcoal/10 bg-cream-100 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-forest">
                {editing ? `Edit ${editing.name}` : "Create Sub-Admin Account"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 hover:bg-charcoal/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-charcoal-600">
                  Full Name *
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Aravind Kumar"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Phone Number
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  Login Email *
                  <input
                    type="email"
                    required
                    disabled={Boolean(editing)}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="staff@viruppam.in"
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm disabled:opacity-60"
                  />
                </label>
                <label className="text-xs font-semibold text-charcoal-600">
                  <span className="inline-flex items-center gap-1">
                    <KeyRound className="h-3 w-3" />
                    {editing ? "Reset Password (optional)" : "Password * (min 6 chars)"}
                  </span>
                  <input
                    type="password"
                    required={!editing}
                    minLength={editing ? 0 : 6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editing ? "Leave blank to keep current" : "Enter strong password"}
                    className="mt-1 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs font-semibold text-charcoal-600">
                  Role Preset
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(ROLE_META) as AdminRole[])
                    .filter((r) => r !== "SUPER_ADMIN" || currentUser.role === "SUPER_ADMIN")
                    .map((r) => (
                      <button
                        key={r}
                        type="button"
                        disabled={editing?.id === currentUser.id && r !== "SUPER_ADMIN"}
                        onClick={() => applyRolePreset(r)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          form.role === r
                            ? "bg-forest text-mustard-300"
                            : "border border-charcoal/15 bg-white text-charcoal-600 hover:border-forest"
                        } disabled:opacity-40`}
                      >
                        {ROLE_META[r].label}
                      </button>
                    ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-charcoal-600">
                  Module Permissions
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {ALL_PERMISSIONS.map((perm) => {
                    const checked =
                      form.role === "SUPER_ADMIN" ||
                      form.permissions.includes(perm.key);
                    return (
                      <label
                        key={perm.key}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-2.5 text-xs transition ${
                          checked
                            ? "border-forest/35 bg-forest-50/70"
                            : "border-charcoal/10 bg-white"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={form.role === "SUPER_ADMIN" || perm.key === "dashboard"}
                          onChange={() => togglePerm(perm.key)}
                          className="mt-0.5 h-4 w-4 accent-forest"
                        />
                        <div>
                          <div className="font-semibold text-forest">{perm.label}</div>
                          <div className="text-[10.5px] text-charcoal-400">
                            {perm.description}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
                  {editing ? "Save Changes" : "Create Sub-Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
