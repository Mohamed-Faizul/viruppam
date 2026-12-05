"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { COMPARISON_ROWS, PROCESS_STAGES } from "@/data/content";
import { useOptionalDropAnchor } from "@/components/animation/DropAnchorContext";
import LiquidDropSvg from "@/components/animation/LiquidDropSvg";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

interface ProcessSectionProps {
  showComparison?: boolean;
  standalone?: boolean;
}

export default function ProcessSection({
  showComparison = false,
  standalone = false,
}: ProcessSectionProps) {
  const optionalCtx = useOptionalDropAnchor();
  const ctx = standalone ? null : optionalCtx;
  const [localStage, setLocalStage] = React.useState(0);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeStage = ctx ? ctx.activeProcessStage : localStage;
  const setActiveStage = ctx ? ctx.setActiveProcessStage : setLocalStage;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-proc-idx"));
            if (!Number.isNaN(idx)) setActiveStage(idx);
          }
        });
      },
      { rootMargin: "-38% 0px -42% 0px", threshold: 0.05 }
    );

    stageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [setActiveStage]);

  const current = PROCESS_STAGES[activeStage] ?? PROCESS_STAGES[0];

  return (
    <section
      id="process"
      className="relative scroll-mt-20 border-t border-charcoal/8 bg-cream-200/65 py-24 lg:py-32"
    >
      <div className="container-x">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <ScrollReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
                Our Process · 5 Unhurried Stages
              </p>
            </ScrollReveal>
            <SplitWords
              text="From Nature to Your Kitchen."
              italicWords={["Nature", "Kitchen"]}
              className="mt-3 font-serif text-[clamp(2.1rem,4.5vw,3.6rem)] font-semibold leading-[1.08] text-forest"
            />
            <ScrollReveal delay={0.1}>
              <p className="mt-3 text-base text-charcoal-600 sm:text-lg">
                Five unhurried stages turn sun-dried seeds into pure, unrefined
                oil. Scroll to guide the golden drop through every stage.
              </p>
            </ScrollReveal>
          </div>

          {!standalone && (
            <ScrollReveal delay={0.15}>
              <Link href="/process" className="btn-outline group">
                Full process &amp; lab comparison
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </ScrollReveal>
          )}
        </div>

        {/* Sticky Split Process Pipeline */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* LEFT: 5 Vertical Interactive Stages with golden vertical progress line */}
          <div className="relative lg:col-span-6">
            <div
              aria-hidden="true"
              className="absolute bottom-8 left-[23px] top-8 hidden w-px bg-forest/15 sm:block"
            />
            <motion.div
              aria-hidden="true"
              className="absolute left-[23px] top-8 hidden w-[2px] origin-top bg-gradient-to-b from-mustard-600 to-mustard sm:block"
              animate={{
                height: `${((activeStage + 0.5) / PROCESS_STAGES.length) * 86}%`,
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />

            <ol className="space-y-5">
              {PROCESS_STAGES.map((stage, idx) => {
                const isActive = idx === activeStage;
                const isDone = idx < activeStage;
                return (
                  <li key={stage.num}>
                    <div
                      ref={(el) => {
                        stageRefs.current[idx] = el;
                      }}
                      data-proc-idx={idx}
                      onClick={() => setActiveStage(idx)}
                      onMouseEnter={() => setActiveStage(idx)}
                      className={`group relative cursor-pointer rounded-3xl border p-5 transition-all duration-400 sm:pl-16 sm:pr-7 sm:py-6 ${
                        isActive
                          ? "border-mustard bg-white shadow-[0_24px_55px_-28px_rgba(35,75,53,0.22)]"
                          : "border-charcoal/10 bg-cream-100/75 hover:border-forest/25"
                      }`}
                    >
                      {/* Step circle node */}
                      <span
                        className={`mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full font-serif text-sm font-semibold transition-all duration-300 sm:absolute sm:left-1 sm:top-6 sm:mb-0 ${
                          isActive
                            ? "scale-110 bg-forest text-mustard-300 shadow-md ring-4 ring-mustard/25"
                            : isDone
                            ? "bg-mustard text-forest-900"
                            : "border border-forest/20 bg-cream-100 text-forest/70"
                        }`}
                      >
                        {stage.num}
                      </span>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-serif text-xl font-semibold text-forest sm:text-2xl">
                          {stage.title}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                            isActive
                              ? "bg-mustard-100 text-forest"
                              : "bg-cream-200 text-charcoal-400"
                          }`}
                        >
                          {stage.metric}
                        </span>
                      </div>

                      <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-olive">
                        {stage.subtitle}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-charcoal-600">
                        {stage.description}
                      </p>

                      {/* Mobile stage thumbnail */}
                      <div className="mt-4 overflow-hidden rounded-2xl lg:hidden">
                        <img
                          src={stage.image}
                          alt={stage.title}
                          className="h-44 w-full object-cover"
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* RIGHT: Sticky Editorial Photo + Live Drop Stage Badge */}
          <div className="hidden lg:sticky lg:top-28 lg:col-span-6 lg:block">
            <div className="relative overflow-hidden rounded-[2.25rem] border border-charcoal/12 bg-forest-900 shadow-[0_32px_75px_-34px_rgba(18,39,28,0.45)]">
              <div className="relative aspect-[16/11] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current.num}
                    src={current.image}
                    alt={current.title}
                    initial={{ opacity: 0, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/20 to-transparent" />

                {/* Stage progress pills across top */}
                <div className="absolute inset-x-6 top-5 flex gap-2">
                  {PROCESS_STAGES.map((st, idx) => (
                    <button
                      key={st.num}
                      type="button"
                      onClick={() => setActiveStage(idx)}
                      aria-label={`Jump to stage ${st.num}: ${st.title}`}
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream/25"
                    >
                      <span
                        className={`block h-full rounded-full bg-mustard transition-all duration-500 ${
                          idx <= activeStage ? "w-full" : "w-0"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Lower panel housing the traveling drop anchor beside stage narrative */}
              <div className="grid grid-cols-12 items-center gap-4 px-7 py-6 text-cream">
                <div className="col-span-4 flex items-center justify-center">
                  <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-mustard/35 bg-forest-800/80">
                    <div
                      data-drop-anchor={standalone ? undefined : "process"}
                      className="flex h-28 w-28 items-center justify-center"
                    >
                      {standalone && (
                        <LiquidDropSvg
                          mood="groundnut"
                          showSunRays={activeStage === 1}
                          showChekkuRing={activeStage === 2}
                          showClothWeave={activeStage === 3}
                          showSeal={activeStage === 4}
                          className="h-28 w-28"
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-span-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.num}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-mustard-300">
                        Stage {current.num} · {current.shortLabel}
                      </p>
                      <h4 className="mt-1 font-serif text-2xl font-semibold text-cream">
                        {current.title}
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-cream/75">
                        {current.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Optional Cold Pressed vs Refined Oil comparison table */}
        {showComparison && (
          <ScrollReveal delay={0.1} className="mt-24">
            <div className="mx-auto max-w-4xl">
              <div className="text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
                  Why It Matters
                </p>
                <h3 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
                  Cold pressed <span className="italic text-mustard-600">vs.</span> refined oil
                </h3>
                <p className="mx-auto mt-3 max-w-xl text-sm text-charcoal-600 sm:text-base">
                  Refining makes oil cheaper and longer-lasting on the shelf —
                  but takes most of the goodness with it.
                </p>
              </div>

              <div className="mt-10 overflow-hidden rounded-3xl border border-charcoal/12 bg-white shadow-[0_24px_60px_-34px_rgba(35,75,53,0.16)]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-charcoal/10 bg-forest text-cream">
                        <th className="px-6 py-4 font-medium">Attribute</th>
                        <th className="px-6 py-4 font-serif text-base font-semibold text-mustard-300">
                          VIRUPPAM Cold Pressed
                        </th>
                        <th className="px-6 py-4 font-medium text-cream/70">
                          Refined oil
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-charcoal/8">
                      {COMPARISON_ROWS.map((row) => (
                        <tr key={row.attribute} className="hover:bg-cream-100/70">
                          <td className="px-6 py-4 font-medium text-charcoal">
                            {row.attribute}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center gap-2 font-medium text-forest">
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest-50 text-forest">
                                <Check className="h-3.5 w-3.5" />
                              </span>
                              {row.viruppam}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-charcoal-400">
                            <span className="inline-flex items-center gap-2">
                              <X className="h-3.5 w-3.5 text-charcoal-400/60" />
                              {row.refined}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
