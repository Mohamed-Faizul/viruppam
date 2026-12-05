"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  MessageCircle,
  Minus,
  Plus,
  Sparkles,
} from "lucide-react";
import {
  getProductByCategoryAndMethod,
  getSavingsPercent,
  type OilCategory,
  type PressingMethod,
} from "@/data/products";
import { buildWhatsAppUrl, formatInr } from "@/data/site";
import { useDropAnchor } from "@/components/animation/DropAnchorContext";
import OilBottle3D from "@/components/animation/OilBottle3D";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

const TABS: { id: OilCategory; label: string; tamil: string }[] = [
  { id: "coconut", label: "Coconut", tamil: "தேங்காய்" },
  { id: "groundnut", label: "Groundnut", tamil: "கடலை" },
  { id: "sesame", label: "Sesame", tamil: "நல்லெண்ணெய்" },
];

export default function SpotlightSection() {
  const { spotlightCategory, setSpotlightCategory, bottleFilled } =
    useDropAnchor();
  const [method, setMethod] = useState<PressingMethod>("COLD_PRESSED");
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);

  const product = getProductByCategoryAndMethod(spotlightCategory, method);
  const safeSizeIdx = Math.min(sizeIdx, product.variants.length - 1);
  const variant = product.variants[safeSizeIdx];
  const savings = getSavingsPercent(variant.price, variant.mrp);

  const whatsappHref = buildWhatsAppUrl(
    `Hello VIRUPPAM, I'd like to order ${qty} × ${product.name} (${variant.label}) — ${formatInr(
      variant.price * qty
    )}.`
  );

  const enquiryHref = `/contact?type=ORDER&product=${encodeURIComponent(
    product.name
  )}&qty=${encodeURIComponent(`${qty} × ${variant.label}`)}`;

  return (
    <section id="spotlight" className="relative scroll-mt-20 bg-cream py-24 lg:py-32">
      <div className="container-x">
        {/* Top Row + Oil Switcher */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <ScrollReveal>
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.26em] text-olive">
                <Sparkles className="h-3.5 w-3.5 text-mustard-600" />
                Product Spotlight · The Drop Fills the Bottle
              </p>
            </ScrollReveal>
            <SplitWords
              text="Bottled fresh, sealed pure."
              italicWords={["fresh", "pure"]}
              className="mt-3 font-serif text-[clamp(2rem,4vw,3.3rem)] font-semibold leading-[1.08] text-forest"
            />
          </div>

          <div
            role="tablist"
            aria-label="Choose an oil to spotlight"
            className="inline-flex flex-wrap gap-1.5 rounded-full border border-charcoal/12 bg-cream-200/70 p-1.5"
          >
            {TABS.map((tab) => {
              const active = spotlightCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSpotlightCategory(tab.id);
                    setSizeIdx(0);
                  }}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "text-cream"
                      : "text-charcoal-600 hover:text-forest"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="spotlight-oil-tab"
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-forest"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Two-Column Showcase */}
        <div className="mt-12 grid items-center gap-10 rounded-[2.25rem] border border-charcoal/10 bg-gradient-to-br from-cream-100 via-white to-cream-200/50 p-6 shadow-[0_32px_80px_-40px_rgba(35,75,53,0.2)] sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
          {/* LEFT: Interactive Drag-to-Rotate 3D Bottle (Catching the scrolling golden drop!) */}
          <div className="relative flex flex-col items-center justify-center rounded-[1.75rem] bg-gradient-to-b from-cream-200/60 to-cream-100 py-10 lg:col-span-5">
            {/* Live drop-fill status tag */}
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-forest/12 bg-white/85 px-3 py-1 text-[11px] font-medium text-forest backdrop-blur-xs">
              <span
                className={`h-2 w-2 rounded-full transition-colors ${
                  bottleFilled ? "bg-mustard" : "bg-olive animate-pulse"
                }`}
              />
              {bottleFilled
                ? "Sealed with freshly pressed drop"
                : "Cork lifted — scroll to fill bottle"}
            </div>

            <OilBottle3D
              product={product}
              sizeLabel={variant.label}
              filled={bottleFilled}
              showDropAnchor
            />
          </div>

          {/* RIGHT: Exact Product Details & Interactive Configurator */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={product.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-forest-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest">
                    {product.methodLabel}
                  </span>
                  <span className="font-tamil text-sm font-medium text-olive">
                    {product.tamilName}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                  {product.name}
                </h3>
                <p className="mt-1 font-serif text-base italic text-mustard-600">
                  {product.tagline}
                </p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-charcoal-600 sm:text-base">
                  {product.shortDescription}
                </p>

                {/* Benefits */}
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {product.benefits.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2 text-sm text-charcoal-600"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mustard-100 text-mustard-600">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            {/* Pressing Method + Pack Sizes */}
            <div className="mt-7 grid gap-5 border-t border-charcoal/10 pt-6 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal-400">
                  Pressing method
                </p>
                <div className="mt-2.5 flex gap-2">
                  {(
                    [
                      { id: "COLD_PRESSED", label: "Cold Pressed" },
                      { id: "WOOD_PRESSED", label: "Wood Pressed" },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMethod(m.id);
                        setSizeIdx(0);
                      }}
                      className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                        method === m.id
                          ? "bg-forest text-cream shadow-xs"
                          : "border border-charcoal/15 bg-cream-100 text-charcoal-600 hover:border-forest"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-charcoal-400">
                  Pack sizes
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.variants.map((v, i) => (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setSizeIdx(i)}
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                        safeSizeIdx === i
                          ? "border border-mustard bg-mustard-100 text-forest shadow-xs"
                          : "border border-charcoal/15 bg-cream-100 text-charcoal-600 hover:border-forest/40"
                      }`}
                    >
                      <span>{v.label}</span>
                      <span className="opacity-70">{formatInr(v.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price & Quantity Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-cream-200/65 px-5 py-4">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif text-3xl font-semibold text-forest">
                    {formatInr(variant.price * qty)}
                  </span>
                  <span className="text-sm text-charcoal-400 line-through">
                    {formatInr(variant.mrp * qty)}
                  </span>
                  {savings > 0 && (
                    <span className="rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-semibold text-mustard-300">
                      Save {savings}%
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-charcoal-400">
                  Inclusive of all taxes · {product.shelfLife}
                </p>
              </div>

              {/* Qty stepper */}
              <div className="inline-flex items-center gap-3 rounded-full border border-charcoal/15 bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-forest transition hover:bg-forest-50"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[1.25rem] text-center text-sm font-semibold text-charcoal">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-7 w-7 items-center justify-center rounded-full text-forest transition hover:bg-forest-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <MessageCircle className="h-4 w-4" />
                Order on WhatsApp
              </a>
              <Link href={enquiryHref} className="btn-gold">
                Enquire now
              </Link>
              <Link
                href={`/products/${product.slug}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-forest underline-offset-4 hover:text-mustard-600 hover:underline"
              >
                Full details <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
