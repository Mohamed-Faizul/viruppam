"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { SITE } from "@/data/site";
import ChekkuIntro from "@/components/animation/ChekkuIntro";

const MARQUEE_ITEMS = [
  "Cold Pressed Groundnut · செக்கு கடலை",
  "Wood Pressed Sesame · மரச்செக்கு நல்லெண்ணெய்",
  "Pure Coconut Oil · செக்கு தேங்காய்",
  "Vaigai Dam, Theni",
  "Sun-Dried Single Seeds",
  "Natural Cloth Filtration",
  "Zero Chemicals · Zero Bleaching",
];

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="grain-surface relative overflow-x-clip bg-gradient-to-b from-cream via-cream to-cream-200/70"
    >
      {/* Subtle sunlit botanical corner blurs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-16 h-80 w-80 rounded-full bg-olive-100/80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-24 h-96 w-96 rounded-full bg-mustard-100/80 blur-3xl"
      />

      <div className="container-x relative z-10 flex min-h-[calc(100svh-112px)] flex-col justify-between pb-10 pt-8 lg:pt-10">
        <div className="my-auto grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-forest-50/90 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-forest"
            >
              <Sparkles className="h-3.5 w-3.5 text-mustard-600" />
              {SITE.eyebrow}
            </motion.div>

            <h1 className="mt-6 font-serif text-[clamp(2.8rem,6.2vw,5.15rem)] font-semibold leading-[1.01] tracking-[-0.02em] text-forest">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  Nature&apos;s <span className="italic font-normal text-mustard-600">Purity.</span>
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                >
                  Tradition in
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  Every <span className="italic font-normal text-olive">Drop.</span>
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-lg text-base leading-relaxed text-charcoal-600 sm:text-lg"
            >
              Discover the authentic goodness of traditionally extracted oils,
              slowly pressed from sun-dried seeds around the Vaigai Dam —
              carefully crafted for the heart of your kitchen.
            </motion.p>

            {/* Primary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Link href="/products" className="btn-primary group">
                Explore Our Oils
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/process" className="btn-outline">
                Discover Our Process
              </Link>
            </motion.div>

            {/* Quick Oil Swatch Preview Links */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85, duration: 0.6 }}
              className="mt-9 grid grid-cols-3 divide-x divide-charcoal/12 border-t border-charcoal/10 pt-5 text-xs sm:max-w-md"
            >
              <div className="pr-3">
                <p className="font-serif text-base font-semibold text-forest sm:text-lg">
                  3 Seeds
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-charcoal-400">
                  Coconut · Groundnut · Sesame
                </p>
              </div>
              <div className="px-3">
                <p className="font-serif text-base font-semibold text-forest sm:text-lg">
                  2 Methods
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-charcoal-400">
                  Cold &amp; Wood Chekku
                </p>
              </div>
              <div className="pl-3">
                <p className="font-serif text-base font-semibold text-forest sm:text-lg">
                  Weekly
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-charcoal-400">
                  Fresh from Theni
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right Animated Stage: Left-arriving Mara Chekku squeezing out the traveling Golden Drop */}
          <div className="lg:col-span-6">
            <ChekkuIntro />
          </div>
        </div>

        {/* Scroll to follow the drop cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.6 }}
          className="mt-6 flex items-center justify-center"
        >
          <a
            href="#story"
            className="group inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-xs font-medium uppercase tracking-[0.22em] text-forest/75 transition hover:text-forest"
          >
            <span>Scroll to follow the drop</span>
            <motion.span
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-forest/20 bg-cream-100"
            >
              <ArrowDown className="h-3 w-3 text-mustard-600" />
            </motion.span>
          </a>
        </motion.div>
      </div>

      {/* Subtle Heritage Marquee Strip */}
      <div className="relative z-10 overflow-hidden border-y border-forest/10 bg-forest py-3 text-cream">
        <div className="animate-marquee flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-3 whitespace-nowrap text-xs font-medium tracking-[0.16em] text-cream/90 uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-mustard" />
              <span className="font-tamil">{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
