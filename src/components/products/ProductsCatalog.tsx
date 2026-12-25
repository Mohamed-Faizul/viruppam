"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Droplets } from "lucide-react";
import {
  PRODUCTS,
  type OilCategory,
  type PressingMethod,
} from "@/data/products";
import { formatInr } from "@/data/site";
import { usePublicCatalog } from "@/lib/catalog-client";

interface ProductsCatalogProps {
  initialCategory?: string;
  initialMethod?: string;
}

const CAT_OPTIONS: { id: "all" | OilCategory; label: string }[] = [
  { id: "all", label: "All oils" },
  { id: "groundnut", label: "Groundnut Oil" },
  { id: "sesame", label: "Sesame Oil" },
  { id: "coconut", label: "Coconut Oil" },
];

const METHOD_OPTIONS: { id: "all" | PressingMethod; label: string }[] = [
  { id: "all", label: "All oils" },
  { id: "WOOD_PRESSED", label: "Wood Pressed" },
];

export default function ProductsCatalog({
  initialCategory = "all",
  initialMethod = "all",
}: ProductsCatalogProps) {
  const validCat = CAT_OPTIONS.some((c) => c.id === initialCategory)
    ? (initialCategory as "all" | OilCategory)
    : "all";
  const validMethod = METHOD_OPTIONS.some((m) => m.id === initialMethod)
    ? (initialMethod as "all" | PressingMethod)
    : "all";

  const [category, setCategory] = useState<"all" | OilCategory>(validCat);
  const [method, setMethod] = useState<"all" | PressingMethod>(validMethod);
  const liveItems = usePublicCatalog();
  const visibleProducts = PRODUCTS.filter((p) => !p.slug.startsWith("wood-pressed-")).map((product) => {
    const live = liveItems.filter((item) => item.productSlug === product.slug);
    if (!live.length) return product;
    const variants = live.map((item) => ({ label: item.variantLabel, price: item.price, mrp: item.mrp, inStock: item.inStock, image: item.image }));
    return { ...product, name: live[0].productName, tamilName: live[0].tamilName || product.tamilName, image: live[0].image || product.image, variants };
  });

  // The same three oils were previously duplicated as a second Wood Pressed row.
  // Show the supplied Viruppam pack photos once, under their Wood Pressed names.
  const filtered = visibleProducts.filter((p) => {
    const matchCat = category === "all" || p.category === category;
    const matchMethod = method === "all" || p.method === method;
    return matchCat && matchMethod;
  });

  return (
    <div>
      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-charcoal/10 bg-cream-100/90 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CAT_OPTIONS.map((opt) => {
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategory(opt.id)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "text-cream"
                    : "border border-charcoal/12 bg-white text-charcoal-600 hover:border-forest/40"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cat-filter-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-full bg-forest"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {METHOD_OPTIONS.map((opt) => {
            const active = method === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMethod(opt.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border border-mustard bg-mustard-100 text-forest"
                    : "border border-charcoal/12 bg-white text-charcoal-600 hover:border-forest/40"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-400">
        Showing <span className="font-semibold text-forest">{filtered.length}</span>{" "}
        {filtered.length === 1 ? "oil" : "oils"}
      </p>

      {/* Grid */}
      <motion.div
        layout
        className="mt-5 grid gap-7 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((product) => {
            const v0 = product.variants[0];
            return (
              <motion.div
                key={product.slug}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-charcoal/10 bg-white transition-all duration-400 hover:-translate-y-1.5 hover:border-mustard/70 hover:shadow-[0_28px_65px_-28px_rgba(35,75,53,0.24)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-white sm:aspect-[3/4]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-contain p-3 transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-cream/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest backdrop-blur-xs">
                      <Droplets
                        className="h-3 w-3"
                        style={{ color: product.accent.oilMid }}
                      />
                      {product.methodLabel}
                    </span>
                    <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-forest text-cream opacity-0 transition group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                    <div className="absolute bottom-3 left-4 flex gap-1.5">
                      {product.variants.map((v) => (
                        <span
                          key={v.label}
                          className="rounded-full bg-forest-900/75 px-2.5 py-0.5 text-[10px] font-medium text-cream backdrop-blur-xs"
                        >
                          {v.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-tamil text-xs font-medium text-olive">
                      {product.tamilName}
                    </p>
                    <h2 className="mt-1.5 font-serif text-2xl font-semibold text-forest">
                      {product.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                      {product.shortDescription}
                    </p>

                    <div className="mt-auto flex items-end justify-between border-t border-charcoal/10 pt-5 mt-6">
                      <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal-400">
                          From ({v0.label})
                        </span>
                        <div className="mt-0.5 flex items-baseline gap-2">
                          <span className="font-serif text-2xl font-semibold text-forest">
                            {formatInr(v0.price)}
                          </span>
                          <span className="text-xs text-charcoal-400 line-through">
                            {formatInr(v0.mrp)}
                          </span>
                        </div>
                        <span className={`mt-1 block text-[10px] font-semibold ${v0.inStock ? "text-emerald-700" : "text-rose-700"}`}>{v0.inStock ? "In stock" : "Out of stock"}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest-50 px-3.5 py-2 text-xs font-semibold text-forest transition group-hover:bg-forest group-hover:text-cream">
                        View <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
