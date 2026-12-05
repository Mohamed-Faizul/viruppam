"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { buildWhatsAppUrl } from "@/data/site";

interface ContactFormProps {
  defaultTopic?: string;
  defaultMessage?: string;
}

const TOPICS = [
  { id: "GENERAL", label: "A general question" },
  { id: "ORDER", label: "Placing an order" },
  { id: "BULK", label: "Bulk / restaurant supply" },
];

export default function ContactForm({
  defaultTopic = "GENERAL",
  defaultMessage = "",
}: ContactFormProps) {
  const [topic, setTopic] = useState(
    TOPICS.some((t) => t.id === defaultTopic) ? defaultTopic : "GENERAL"
  );
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    message: defaultMessage,
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const topicLabel =
    TOPICS.find((t) => t.id === topic)?.label ?? "A general question";

  const whatsappText = `Hello VIRUPPAM!\nTopic: ${topicLabel}\nName: ${form.name}\nPhone: ${form.phone}${form.city ? `\nCity: ${form.city}` : ""}\nMessage: ${form.message}`;

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-forest/15 bg-cream-100 p-8 text-center"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-50 text-forest">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-serif text-2xl font-semibold text-forest">
          Message sent
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-charcoal-600">
          Thank you, <span className="font-medium text-charcoal">{form.name}</span>. We&apos;ll reply within one working day. For faster confirmation, you can also send this straight to our WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl(whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold"
          >
            <MessageCircle className="h-4 w-4" />
            Send on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="btn-outline"
          >
            Send another message
          </button>
        </div>
      </motion.div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-2xl border border-charcoal/14 bg-cream-100 px-4 py-3 text-sm text-charcoal placeholder:text-charcoal-400/70 transition focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/12";
  const labelClass =
    "block text-xs font-semibold uppercase tracking-[0.14em] text-charcoal-600";

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
          await fetch("/api/public/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topic, ...form }),
          });
        } catch {
          // graceful fallback
        } finally {
          setSubmitting(false);
          setSubmitted(true);
        }
      }}
      className="rounded-3xl border border-charcoal/10 bg-white/85 p-6 shadow-[0_24px_60px_-30px_rgba(35,75,53,0.16)] sm:p-10"
    >
      <p className="text-xs text-charcoal-400">
        Fields marked <span className="text-mustard-600">*</span> are required.
      </p>

      <div className="mt-5">
        <span className={labelClass}>I&apos;m writing about</span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {TOPICS.map((item) => {
            const active = topic === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopic(item.id)}
                className={`rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  active
                    ? "bg-forest text-cream shadow-sm"
                    : "border border-charcoal/15 bg-cream-100 text-charcoal-600 hover:border-forest/40"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className={labelClass}>
            Full name <span className="text-mustard-600">*</span>
          </label>
          <input
            id="c-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="c-phone" className={labelClass}>
            Phone <span className="text-mustard-600">*</span>
          </label>
          <input
            id="c-phone"
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98XXX XXXXX"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="c-email" className={labelClass}>
            Email
          </label>
          <input
            id="c-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="c-city" className={labelClass}>
            City
          </label>
          <input
            id="c-city"
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="e.g. Theni"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-msg" className={labelClass}>
            Message <span className="text-mustard-600">*</span>
          </label>
          <textarea
            id="c-msg"
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Tell us what oil, pack size, or question you have..."
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Send message"}
          <Send className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
