"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Expand, X } from "lucide-react";
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  type GalleryCategory,
  type GalleryItem,
} from "@/data/content";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

export default function GallerySection({
  limit,
  standalone = false,
}: {
  limit?: number;
  standalone?: boolean;
}) {
  const [category, setCategory] = useState<GalleryCategory>("All");
  const [activePhoto, setActivePhoto] = useState<GalleryItem | null>(null);

  const filtered =
    category === "All"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === category);
  const shown = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section id="gallery" className="relative bg-cream py-24 lg:py-32">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <ScrollReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
                Inside VIRUPPAM
              </p>
            </ScrollReveal>
            <SplitWords
              text={
                standalone
                  ? "Inside the VIRUPPAM mill."
                  : "Where every drop is made."
              }
              italicWords={["VIRUPPAM", "every"]}
              className="mt-3 font-serif text-[clamp(2.1rem,4.4vw,3.5rem)] font-semibold leading-[1.08] text-forest"
            />
            <ScrollReveal delay={0.1}>
              <p className="mt-3 text-base text-charcoal-600">
                A look at our seeds, our wooden presses, natural cloth
                filtration and weekly fresh batches from Theni.
              </p>
            </ScrollReveal>
          </div>

          {!standalone && (
            <ScrollReveal delay={0.14}>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-forest underline-offset-4 hover:text-mustard-600 hover:underline"
              >
                View full gallery <ArrowRight className="h-4 w-4" />
              </Link>
            </ScrollReveal>
          )}
        </div>

        {/* Animated Category Filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`relative rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "text-cream"
                    : "border border-charcoal/12 bg-cream-100 text-charcoal-600 hover:border-forest/40"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={standalone ? "gal-tab-full" : "gal-tab-home"}
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-forest"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Editorial Grid */}
        <motion.div
          layout
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {shown.map((item) => (
              <motion.button
                key={item.id}
                layout
                type="button"
                onClick={() => setActivePhoto(item)}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="group relative overflow-hidden rounded-3xl border border-charcoal/10 bg-cream-200 text-left shadow-xs focus:outline-none focus:ring-2 focus:ring-forest"
              >
                <div className="aspect-[16/11] w-full overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/10 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />

                <span className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-forest opacity-0 backdrop-blur-xs transition duration-300 group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mustard-300">
                    {item.category}
                  </span>
                  <h3 className="mt-0.5 font-serif text-lg font-semibold leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-cream/75 opacity-0 transition-all duration-300 group-hover:opacity-100">
                    {item.caption}
                  </p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-forest-900/90 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl overflow-hidden rounded-3xl border border-cream/15 bg-forest-900 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Close image preview"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-forest-900/75 text-cream backdrop-blur-sm transition hover:bg-mustard hover:text-forest-900"
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={activePhoto.image}
                alt={activePhoto.title}
                className="max-h-[72vh] w-full object-contain bg-black/20"
              />
              <div className="p-6 text-cream">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-mustard-300">
                  {activePhoto.category}
                </span>
                <h3 className="mt-1 font-serif text-2xl font-semibold">
                  {activePhoto.title}
                </h3>
                <p className="mt-1 text-sm text-cream/75">
                  {activePhoto.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
