"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, MapPin, Phone, Clock } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { FOOTER_EXPLORE_LINKS, SITE } from "@/data/site";
import { PRODUCTS } from "@/data/products";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned) return;
    try {
      await fetch("/api/public/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
    } catch {
      // still confirm gracefully if offline
    }
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden bg-forest-900 text-cream">
      {/* Decorative subtle radial oil-gold glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-mustard/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-olive/10 blur-3xl"
      />

      <div className="container-x relative z-10 py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="MEIMAI OILS home">
              <BrandLogo inverted size="lg" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/75">
              {SITE.footerBio}
            </p>

            {/* Pressing-day updates */}
            <div className="mt-7 max-w-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-mustard-300">
                Pressing-day updates
              </p>
              <p className="mt-1 text-xs text-cream/60">
                Get notified when fresh weekly chekku batches are bottled.
              </p>
              {subscribed ? (
                <div className="mt-3 flex items-center gap-2 rounded-full border border-mustard/40 bg-mustard/15 px-4 py-2.5 text-xs font-medium text-mustard-300">
                  <Check className="h-4 w-4" />
                  Thank you! We&apos;ll notify you on pressing day.
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-3 flex items-center rounded-full border border-cream/20 bg-forest-800/80 p-1 focus-within:border-mustard"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Email address for pressing-day updates"
                    className="w-full bg-transparent px-4 py-2 text-sm text-cream placeholder:text-cream/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-mustard text-forest-900 transition hover:bg-mustard-300"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-mustard-300">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_EXPLORE_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream/75 transition hover:text-mustard-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Oils */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-mustard-300">
              Our Oils
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRODUCTS.filter((product) => !product.slug.startsWith("wood-pressed-")).map((product) => (
                <li key={product.slug}>
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-cream/75 transition hover:text-mustard-300"
                  >
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Addresses */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-mustard-300">
              Contact
            </h3>
            <ul className="mt-4 space-y-3.5 text-sm text-cream/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mustard" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-cream/50">
                    Admin Office
                  </span>
                  {SITE.officeAddress}
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-olive-100/70" />
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-cream/50">
                    Manufactured & Marketed By
                  </span>
                  {SITE.millAddress}
                  <br />Contact: <a href={`tel:${SITE.manufacturerPhone}`} className="hover:text-mustard-300">{SITE.manufacturerPhone}</a>
                </div>
              </li>
              <li>
                <a
                  href={SITE.phoneHref}
                  className="flex items-center gap-2.5 transition hover:text-mustard-300"
                >
                  <Phone className="h-4 w-4 shrink-0 text-mustard" />
                  Customer Care: {SITE.phone}
                </a>
              </li>
              <li>
                <a
                  href={SITE.emailHref}
                  className="flex items-center gap-2.5 transition hover:text-mustard-300"
                >
                  <Mail className="h-4 w-4 shrink-0 text-mustard" />
                  {SITE.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-cream/65">
                <Clock className="h-4 w-4 shrink-0 text-mustard/80" />
                {SITE.hours}
              </li>
            </ul>
          </div>
        </div>

        {/* Giant watermark divider */}
        <div className="mt-14 border-t border-cream/12 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-xs text-cream/55 sm:flex-row">
            <p>{SITE.copyright}</p>
            <div className="flex items-center gap-4">
              <p className="font-serif italic text-cream/70">
                {SITE.tagline} · {SITE.madeIn}
              </p>
              <Link
                href="/admin/login"
                className="rounded-full border border-cream/15 px-3 py-1 text-[11px] text-cream/60 transition hover:border-mustard/50 hover:text-mustard-300"
              >
                Admin
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
