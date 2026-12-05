"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Leaf, ShieldCheck, Sparkles, Award } from "lucide-react";
import { WHY_PILLARS } from "@/data/content";
import LiquidDropSvg from "@/components/animation/LiquidDropSvg";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

const PILLAR_ICONS = [Flame, Leaf, Sparkles, ShieldCheck, Award];

export default function KitchenPourSection() {
  return (
    <section
      id="kitchen"
      className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-forest-900 via-forest to-forest-900 py-24 text-cream lg:py-32"
    >
      {/* Atmospheric warm golden glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/4 h-[520px] w-[520px] rounded-full bg-mustard/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-olive/15 blur-[100px]"
      />

      <div className="container-x relative z-10">
        {/* PART 1: Pure From The First Pour — Dramatic Editorial Showcase */}
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ScrollReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-mustard-300">
                Pure From The First Pour
              </p>
            </ScrollReveal>
            <SplitWords
              text="A Better Beginning for Every Meal."
              italicWords={["Better", "Every"]}
              italicClassName="italic font-normal text-mustard-300"
              className="mt-3 font-serif text-[clamp(2.2rem,4.6vw,3.75rem)] font-semibold leading-[1.06] text-cream"
            />
            <ScrollReveal delay={0.12}>
              <p className="mt-4 text-base leading-relaxed text-cream/78 sm:text-lg">
                Unrefined oils that bring real flavour back to tempering, frying
                and every family recipe — carrying the unmistakable fragrance of
                freshly pressed Tamil seeds.
              </p>
            </ScrollReveal>

            {/* Brass Aroma Catch Ring — Traveling Golden Drop lands right here! */}
            <div className="mt-8 flex items-center gap-6">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                {/* Floating aroma steam curls */}
                <span className="animate-steam pointer-events-none absolute -top-2 left-8 h-6 w-1.5 rounded-full bg-mustard-300/40 blur-[2px]" />
                <span
                  className="animate-steam pointer-events-none absolute -top-4 right-9 h-8 w-1.5 rounded-full bg-cream/35 blur-[2px]"
                  style={{ animationDelay: "1.1s" }}
                />

                {/* Rippling hammered brass target */}
                <div className="animate-ripple absolute h-20 w-20 rounded-full border border-mustard/50" />
                <div className="absolute h-24 w-24 rounded-full border border-mustard/35 bg-forest-900/65 backdrop-blur-xs" />

                <div
                  data-drop-anchor="kitchen"
                  className="relative flex h-24 w-24 items-center justify-center"
                >
                  <div className="lg:hidden">
                    <LiquidDropSvg mood="sesame" className="h-24 w-24" />
                  </div>
                </div>
              </div>

              <div>
                <p className="font-serif text-lg font-medium text-mustard-300">
                  Warm aroma on first sizzle
                </p>
                <p className="mt-1 text-xs leading-relaxed text-cream/65">
                  From crisp golden dosas to mustard-seed curry leaf tadka and
                  heirloom pickles — nothing stripped away.
                </p>
              </div>
            </div>

            <ScrollReveal delay={0.2} className="mt-9 flex flex-wrap gap-3">
              <Link href="/products" className="btn-gold group">
                Explore All Products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-6 py-3.5 text-sm font-medium text-cream transition hover:border-mustard-300 hover:bg-cream/10"
              >
                Visit our Theni mill
              </Link>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="group relative overflow-hidden rounded-[2.25rem] border border-cream/15 shadow-[0_38px_90px_-34px_rgba(0,0,0,0.65)]"
            >
              <img
                src="/images/kitchen-pour.webp"
                alt="Golden cold-pressed VIRUPPAM oil pouring into a seasoned brass tadka pan with curry leaves and mustard seeds"
                className="aspect-[16/10] w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-transparent to-transparent" />
              <div className="absolute inset-x-6 bottom-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-tamil text-xs text-mustard-300">
                    இயற்கையின் தூய்மை · ஒவ்வொரு துளியிலும் பாரம்பரியம்
                  </p>
                  <p className="font-serif text-lg text-cream">
                    Real colour, natural aroma, zero chemical refining.
                  </p>
                </div>
                <span className="rounded-full border border-mustard/40 bg-forest-900/75 px-3.5 py-1 text-xs font-semibold text-mustard-300 backdrop-blur-sm">
                  0% Solvents
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* PART 2: Why VIRUPPAM — 5 Honest Pillars */}
        <div className="mt-24 border-t border-cream/12 pt-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-mustard-300">
                Why VIRUPPAM
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-cream sm:text-4xl">
                Made the <span className="italic font-normal text-mustard-300">honest way,</span> every single time.
              </h2>
            </div>
            <p className="max-w-md text-sm text-cream/65">
              No shortcuts, no hexane extraction, no blending with cheaper oils
              — just patience and honest Vaigai-valley seeds.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_PILLARS.map((pillar, i) => {
              const Icon = PILLAR_ICONS[i] ?? Sparkles;
              return (
                <motion.div
                  key={pillar.num}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -6 }}
                  className="group flex flex-col rounded-3xl border border-cream/12 bg-cream/[0.05] p-6 backdrop-blur-xs transition-colors hover:border-mustard/50 hover:bg-cream/[0.09]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-mustard/15 text-mustard-300 transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-xs text-cream/40">
                      {pillar.num}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-lg font-semibold leading-snug text-cream">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-cream/70">
                    {pillar.description}
                  </p>
                  <span className="mt-auto pt-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-mustard-300/90">
                    {pillar.tag}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
