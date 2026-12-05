"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Droplets } from "lucide-react";
import {
  getProductByCategoryAndMethod,
  type OilCategory,
  type PressingMethod,
} from "@/data/products";
import { formatInr } from "@/data/site";
import { useDropAnchor } from "@/components/animation/DropAnchorContext";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

const CATEGORIES: OilCategory[] = ["coconut", "groundnut", "sesame"];

export default function CollectionSection() {
  const [method, setMethod] = useState<PressingMethod>("COLD_PRESSED");
  const { hoveredCollectionIndex, setHoveredCollectionIndex } = useDropAnchor();

  const cards = CATEGORIES.map((cat) =>
    getProductByCategoryAndMethod(cat, method)
  );

  return (
    <section
      id="collection"
      className="grain-surface relative scroll-mt-20 overflow-x-clip border-y border-charcoal/8 bg-cream-200/75 py-24 lg:py-32"
    >
      <div className="container-x relative z-10">
        {/* Header row */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <ScrollReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
                The Collection
              </p>
            </ScrollReveal>
            <SplitWords
              text="Three seeds. One promise of purity."
              italicWords={["Three", "purity"]}
              className="mt-3 font-serif text-[clamp(2.1rem,4.5vw,3.6rem)] font-semibold leading-[1.08] text-forest"
            />
            <ScrollReveal delay={0.1}>
              <p className="mt-3 text-base text-charcoal-600">
                Hover any oil to call the golden drop above its bottle, or
                switch between Cold Pressed and traditional Wood Pressed.
              </p>
            </ScrollReveal>
          </div>

          {/* Method Toggle Pill + All products link */}
          <ScrollReveal
            delay={0.15}
            className="flex flex-wrap items-center gap-4"
          >
            <div
              role="group"
              aria-label="Filter pressing method"
              className="inline-flex rounded-full border border-forest/15 bg-cream-100 p-1 shadow-xs"
            >
              {(
                [
                  { id: "COLD_PRESSED", label: "Cold Pressed" },
                  { id: "WOOD_PRESSED", label: "Wood Pressed" },
                ] as const
              ).map((tab) => {
                const active = method === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMethod(tab.id)}
                    className={`relative rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "text-cream"
                        : "text-charcoal-600 hover:text-forest"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="collection-method-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-forest"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest underline-offset-4 hover:text-mustard-600 hover:underline"
            >
              All 6 oils <ArrowRight className="h-4 w-4" />
            </Link>
          </ScrollReveal>
        </div>

        {/* Dedicated Golden Drop Runway Track directly above the 3 cards (desktop) */}
        <div className="relative mb-5 mt-12 hidden h-20 items-center lg:grid lg:grid-cols-3 lg:gap-7">
          <div className="pointer-events-none absolute inset-x-12 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-mustard/45 to-transparent" />
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="relative flex h-full items-center justify-center"
            >
              <div
                data-drop-anchor={idx === 1 ? "collection" : undefined}
                data-drop-card={idx}
                className="flex h-12 w-12 items-center justify-center rounded-full"
              >
                <span
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    hoveredCollectionIndex === idx
                      ? "scale-0 opacity-0"
                      : "bg-mustard/45"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Three Signature Oil Cards */}
        <div
          onMouseLeave={() => setHoveredCollectionIndex(null)}
          className="mt-10 grid gap-7 md:grid-cols-3 lg:mt-4"
        >
          {cards.map((product, idx) => {
            const startingVariant = product.variants[0];
            const isHovered = hoveredCollectionIndex === idx;

            return (
              <motion.div
                key={`${product.category}-${product.method}`}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseEnter={() => setHoveredCollectionIndex(idx)}
                className="group relative"
              >
                {/* Soft golden glow beam descending from floating drop */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-6 left-1/2 hidden h-12 w-28 -translate-x-1/2 bg-gradient-to-b from-mustard/35 to-transparent blur-xl transition-opacity duration-500 lg:block ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                />

                <Link
                  href={`/products/${product.slug}`}
                  className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-charcoal/10 bg-cream-100 transition-all duration-500 hover:-translate-y-2 hover:border-mustard/70 hover:shadow-[0_32px_70px_-30px_rgba(35,75,53,0.26)]"
                >
                  {/* Editorial Studio Photograph */}
                  <div className="relative aspect-[16/11] overflow-hidden bg-cream-200">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-900/35 via-transparent to-transparent opacity-60 transition-opacity group-hover:opacity-40" />

                    {/* Method Tag */}
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest backdrop-blur-sm">
                      <Droplets
                        className="h-3 w-3"
                        style={{ color: product.accent.oilMid }}
                      />
                      {product.methodLabel}
                    </span>

                    {/* Hover Arrow */}
                    <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream opacity-0 shadow-md transition-all duration-300 group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>

                    {/* Pack sizes pill strip */}
                    <div className="absolute bottom-3 left-4 flex gap-1.5">
                      {product.variants.map((v) => (
                        <span
                          key={v.label}
                          className="rounded-full bg-forest-900/72 px-2.5 py-0.5 text-[10px] font-medium text-cream backdrop-blur-xs"
                        >
                          {v.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full ring-2 ring-cream-200"
                        style={{ backgroundColor: product.accent.oilMid }}
                      />
                      <p className="font-tamil text-xs font-medium text-olive">
                        {product.tamilName}
                      </p>
                    </div>

                    <h3 className="mt-2 font-serif text-2xl font-semibold text-forest transition-colors group-hover:text-forest-700">
                      {product.shortName}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal-600">
                      {product.tagline}
                    </p>

                    <div className="mt-auto flex items-end justify-between border-t border-charcoal/10 pt-5 mt-6">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal-400">
                          From ({startingVariant.label})
                        </span>
                        <div className="mt-0.5 flex items-baseline gap-2">
                          <span className="font-serif text-2xl font-semibold text-forest">
                            {formatInr(startingVariant.price)}
                          </span>
                          <span className="text-xs text-charcoal-400 line-through">
                            {formatInr(startingVariant.mrp)}
                          </span>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3.5 py-2 text-xs font-semibold text-forest transition group-hover:bg-forest group-hover:text-cream">
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
