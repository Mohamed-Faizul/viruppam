"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, MessageCircle, Send } from "lucide-react";
import { BUSINESS_TYPES } from "@/data/content";
import { buildWhatsAppUrl } from "@/data/site";

export default function DistributorForm({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    businessName: "",
    city: "",
    district: "",
    businessType: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const whatsappText = `Hello VIRUPPAM, I'd like to apply for distributorship.\nName: ${form.name}\nPhone: ${form.phone}\nBusiness: ${form.businessName || "—"}\nType: ${form.businessType}\nLocation: ${form.city}, ${form.district}${form.email ? `\nEmail: ${form.email}` : ""}${form.message ? `\nNote: ${form.message}` : ""}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await fetch("/api/public/distributor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } catch {
      // allow WhatsApp fallback even if network fails
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl border border-forest/15 bg-cream-100 p-8 text-center shadow-sm"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-50 text-forest">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-serif text-2xl font-semibold text-forest">
          Application received
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal-600">
          Thank you, <span className="font-medium text-charcoal">{form.name}</span>. Our Theni team will review your enquiry for{" "}
          <span className="font-medium text-charcoal">
            {form.city}, {form.district}
          </span>{" "}
          and reach out within one working day.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl(whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold"
          >
            <MessageCircle className="h-4 w-4" />
            Also share on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setForm({
                name: "",
                phone: "",
                email: "",
                businessName: "",
                city: "",
                district: "",
                businessType: "",
                message: "",
              });
            }}
            className="btn-outline"
          >
            Submit another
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
      onSubmit={handleSubmit}
      className={`rounded-3xl border border-charcoal/10 bg-white/85 shadow-[0_24px_60px_-30px_rgba(35,75,53,0.18)] backdrop-blur-sm ${
        compact ? "p-6 sm:p-8" : "p-6 sm:p-10"
      }`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="dist-name" className={labelClass}>
            Name <span className="text-mustard-600">*</span>
          </label>
          <input
            id="dist-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="dist-phone" className={labelClass}>
            Phone number <span className="text-mustard-600">*</span>
          </label>
          <input
            id="dist-phone"
            name="phone"
            type="tel"
            required
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98XXX XXXXX"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="dist-email" className={labelClass}>
            Email
          </label>
          <input
            id="dist-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@store.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="dist-business" className={labelClass}>
            Business name
          </label>
          <input
            id="dist-business"
            name="businessName"
            type="text"
            value={form.businessName}
            onChange={handleChange}
            placeholder="Store or agency name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="dist-city" className={labelClass}>
            City <span className="text-mustard-600">*</span>
          </label>
          <input
            id="dist-city"
            name="city"
            type="text"
            required
            value={form.city}
            onChange={handleChange}
            placeholder="e.g. Madurai"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="dist-district" className={labelClass}>
            District <span className="text-mustard-600">*</span>
          </label>
          <input
            id="dist-district"
            name="district"
            type="text"
            required
            value={form.district}
            onChange={handleChange}
            placeholder="e.g. Madurai"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="dist-type" className={labelClass}>
            Business type <span className="text-mustard-600">*</span>
          </label>
          <select
            id="dist-type"
            name="businessType"
            required
            value={form.businessType}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select your business type</option>
            {BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="dist-message" className={labelClass}>
            Message
          </label>
          <textarea
            id="dist-message"
            name="message"
            rows={3}
            value={form.message}
            onChange={handleChange}
            placeholder="Tell us about your monthly volume, store area, or questions..."
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Saving application..." : "Submit application"}
          <Send className="h-4 w-4" />
        </button>
        <p className="text-xs text-charcoal-400">
          Direct response from our Theni office within 1 working day.
        </p>
      </div>
    </form>
  );
}
