"use client";

import React, { useEffect, useState } from "react";
import {
  Download,
  Mail,
  MessageCircle,
  Phone,
  Save,
  Trash2,
} from "lucide-react";
import type {
  ContactMessage,
  DistributorEnquiry,
  DistributorStatus,
  NewsletterSubscriber,
} from "@/lib/admin-types";
import { formatDateTime } from "@/lib/admin-types";

interface SharedProps {
  notify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

const DIST_STATUSES: DistributorStatus[] = [
  "NEW",
  "CONTACTED",
  "SAMPLE_SENT",
  "APPROVED",
  "DECLINED",
];

const DIST_STYLE: Record<DistributorStatus, string> = {
  NEW: "bg-mustard-100 text-forest border-mustard",
  CONTACTED: "bg-sky-100 text-sky-900 border-sky-300",
  SAMPLE_SENT: "bg-purple-100 text-purple-900 border-purple-300",
  APPROVED: "bg-emerald-100 text-emerald-900 border-emerald-300",
  DECLINED: "bg-charcoal/10 text-charcoal-600 border-charcoal/20",
};

export function DistributorsView({ notify, onDataChanged }: SharedProps) {
  const [list, setList] = useState<DistributorEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | DistributorStatus>("ALL");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/distributors");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setList(data.enquiries || []);
      const drafts: Record<string, string> = {};
      for (const e of data.enquiries || []) drafts[e.id] = e.internalNotes || "";
      setNotesDraft(drafts);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load leads", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateLead = async (
    id: string,
    patch: { status?: DistributorStatus; internalNotes?: string }
  ) => {
    const res = await fetch("/api/admin/distributors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (res.ok) {
      setList((prev) => prev.map((x) => (x.id === id ? data.enquiry : x)));
      notify("Distributor enquiry updated.");
      onDataChanged();
    }
  };

  const shown =
    filter === "ALL" ? list : list.filter((x) => x.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-olive">
            Connected Live to Website Form
          </p>
          <h3 className="font-serif text-xl font-semibold text-forest">
            Distributor &amp; Retail Partner Applications
          </h3>
          <p className="mt-1 text-xs text-charcoal-400">
            Every form submitted on your homepage or /distributor page automatically lands here.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", ...DIST_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                filter === s
                  ? "bg-forest text-cream"
                  : "border border-charcoal/14 bg-cream-100 text-charcoal-600 hover:border-forest"
              }`}
            >
              {s === "ALL" ? `All (${list.length})` : s.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-3xl bg-white/80" />
      ) : shown.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-charcoal/20 bg-white/80 p-10 text-center text-sm text-charcoal-400">
          No distributor enquiries in this stage yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {shown.map((d) => {
            const waDigits = d.phone.replace(/[^\d]/g, "");
            const waPhone = waDigits.length === 10 ? `91${waDigits}` : waDigits;
            const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
              `Vanakkam ${d.name}, thank you for applying for VIRUPPAM Cold Pressed Oils distributorship (${d.city}, ${d.district}). Our Theni office would love to share our dealer margin sheet with you.`
            )}`;
            return (
              <div
                key={d.id}
                className="rounded-3xl border border-charcoal/10 bg-white p-5 shadow-[0_12px_30px_-24px_rgba(35,75,53,0.18)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[10px] font-semibold text-forest">
                        {d.businessType}
                      </span>
                      <span className="text-[11px] text-charcoal-400">
                        {formatDateTime(d.createdAt)}
                      </span>
                    </div>
                    <h4 className="mt-1.5 font-serif text-xl font-semibold text-forest">
                      {d.businessName || d.name}
                    </h4>
                    <p className="text-xs text-charcoal-600">
                      Contact: <strong>{d.name}</strong> · {d.city}, {d.district} ·{" "}
                      {d.phone}
                      {d.email ? ` · ${d.email}` : ""}
                    </p>
                    {d.message && (
                      <p className="mt-2.5 max-w-2xl rounded-2xl bg-cream-100 p-3 text-xs leading-relaxed text-charcoal">
                        &ldquo;{d.message}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={d.status}
                      onChange={(e) =>
                        updateLead(d.id, {
                          status: e.target.value as DistributorStatus,
                        })
                      }
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                        DIST_STYLE[d.status]
                      }`}
                    >
                      {DIST_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                    <a
                      href={`tel:${d.phone}`}
                      className="inline-flex items-center gap-1 rounded-full border border-forest/25 px-3 py-1.5 text-[11px] font-semibold text-forest hover:bg-forest-50"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call
                    </a>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#1B6E41] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#155934]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                    </a>
                  </div>
                </div>

                {/* Internal follow-up note */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-charcoal/8 pt-3">
                  <input
                    value={notesDraft[d.id] ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [d.id]: e.target.value }))
                    }
                    placeholder="Add internal follow-up note (sample sent, margin quoted, call date)..."
                    className="min-w-[220px] flex-1 rounded-xl border border-charcoal/14 bg-cream-100 px-3 py-1.5 text-xs focus:border-forest focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateLead(d.id, { internalNotes: notesDraft[d.id] ?? "" })
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-forest hover:text-cream"
                  >
                    <Save className="h-3.5 w-3.5" /> Save Note
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function MessagesView({ notify, onDataChanged }: SharedProps) {
  const [tab, setTab] = useState<"messages" | "subscribers">("messages");
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages(data.messages || []);
      setSubscribers(data.subscribers || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Failed to load inbox", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = async (id: string, status: "UNREAD" | "READ" | "REPLIED") => {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      onDataChanged();
      notify(`Marked as ${status.toLowerCase()}.`);
    }
  };

  const removeSub = async (id: string) => {
    const res = await fetch(`/api/admin/messages?subscriberId=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      onDataChanged();
      notify("Subscriber removed.");
    }
  };

  const exportSubscribers = () => {
    const csv = ["Email,Subscribed At", ...subscribers.map((s) => `${s.email},${s.createdAt}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `viruppam-pressing-day-list-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-charcoal/10 bg-white p-4">
        <div className="inline-flex rounded-full border border-charcoal/14 bg-cream-100 p-1">
          <button
            type="button"
            onClick={() => setTab("messages")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === "messages" ? "bg-forest text-cream" : "text-charcoal-600"
            }`}
          >
            Contact Inbox ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("subscribers")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === "subscribers" ? "bg-forest text-cream" : "text-charcoal-600"
            }`}
          >
            Pressing-Day Subscribers ({subscribers.length})
          </button>
        </div>
        {tab === "subscribers" && subscribers.length > 0 && (
          <button
            type="button"
            onClick={exportSubscribers}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-cream hover:bg-forest-700"
          >
            <Download className="h-3.5 w-3.5" /> Export Email CSV
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-3xl bg-white/80" />
      ) : tab === "messages" ? (
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-charcoal/20 bg-white/80 p-10 text-center text-sm text-charcoal-400">
              No contact messages yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-3xl border p-5 ${
                  m.status === "UNREAD"
                    ? "border-mustard bg-mustard-100/25"
                    : "border-charcoal/10 bg-white"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-forest px-2.5 py-0.5 text-[10px] font-bold text-mustard-300">
                        {m.topic}
                      </span>
                      <span className="text-[11px] text-charcoal-400">
                        {formatDateTime(m.createdAt)}
                      </span>
                    </div>
                    <h4 className="mt-1 font-serif text-lg font-semibold text-forest">
                      {m.name}{" "}
                      <span className="font-sans text-xs font-normal text-charcoal-400">
                        · {m.phone}
                        {m.city ? ` · ${m.city}` : ""}
                        {m.email ? ` · ${m.email}` : ""}
                      </span>
                    </h4>
                    <p className="mt-2 max-w-2xl text-xs leading-relaxed text-charcoal">
                      {m.message}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(["UNREAD", "READ", "REPLIED"] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStatus(m.id, s)}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          m.status === s
                            ? s === "REPLIED"
                              ? "bg-emerald-600 text-white"
                              : s === "UNREAD"
                              ? "bg-mustard text-forest-900"
                              : "bg-forest text-cream"
                            : "bg-cream-200 text-charcoal-600"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-forest text-cream">
              <tr>
                <th className="px-5 py-3">Email Address</th>
                <th className="px-4 py-3">Subscribed On</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/8">
              {subscribers.map((s) => (
                <tr key={s.id} className="hover:bg-cream-100/70">
                  <td className="px-5 py-3 font-medium text-charcoal">
                    <span className="inline-flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-olive" />
                      {s.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-charcoal-400">
                    {formatDateTime(s.createdAt)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => removeSub(s.id)}
                      className="rounded-lg p-1.5 text-charcoal-400 hover:bg-rose-50 hover:text-rose-700"
                      title="Remove subscriber"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
