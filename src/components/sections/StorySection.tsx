"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { STORY_STEPS } from "@/data/content";
import { OIL_THEMES } from "@/data/products";
import { useDropAnchor } from "@/components/animation/DropAnchorContext";
import LiquidDropSvg from "@/components/animation/LiquidDropSvg";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

export default function StorySection() {
  const { activeStoryIndex, setActiveStoryIndex, setActiveMood } =
    useDropAnchor();
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeStep = STORY_STEPS[activeStoryIndex] ?? STORY_STEPS[0];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-story-idx"));
            if (!Number.isNaN(idx)) {
              setActiveStoryIndex(idx);
              setActiveMood(STORY_STEPS[idx].oilMood);
            }
          }
        });
      },
      {
        rootMargin: "-38% 0px -42% 0px",
        threshold: 0.05,
      }
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [setActiveMood, setActiveStoryIndex]);

  const handleSelect = (idx: number) => {
    setActiveStoryIndex(idx);
    setActiveMood(STORY_STEPS[idx].oilMood);
  };

  const tintBadge =
    activeStep.oilMood === "chekku"
      ? { temp: "Low RPM · Cool Press", aroma: "Pure unrefined essence" }
      : {
          temp: OIL_THEMES[activeStep.oilMood].tempLabel,
          aroma: OIL_THEMES[activeStep.oilMood].aromaNote,
        };

  return (
    <section
      id="story"
      className="relative scroll-mt-20 bg-cream py-24 lg:py-32"
    >
      <div className="container-x">
        {/* Section Heading */}
        <div className="max-w-3xl">
          <ScrollReveal>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
              Our Story · Watch the Drop Transform
            </p>
          </ScrollReveal>
          <SplitWords
            text="Goodness That Begins With Nature."
            italicWords={["Goodness", "Nature"]}
            className="mt-3 font-serif text-[clamp(2.1rem,4.5vw,3.65rem)] font-semibold leading-[1.08] tracking-[-0.015em] text-forest"
          />
          <ScrollReveal delay={0.12}>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-charcoal-600 sm:text-lg">
              Every bottle of VIRUPPAM starts in the fields around the Vaigai
              Dam — with seeds grown by farmers we know, dried under the Theni
              sun and pressed slowly, the way it has always been done.
            </p>
          </ScrollReveal>
        </div>

        {/* Sticky Split Stage: Left = Traveling Drop Morph Nest | Right = 4 Scroll-linked Seed Chapters */}
        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* LEFT: Sticky Golden Drop Sanctuary */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] border border-charcoal/10 bg-gradient-to-b from-cream-100 via-cream-200/75 to-cream-200 p-7 shadow-[0_28px_65px_-34px_rgba(35,75,53,0.18)] sm:p-9">
              {/* Soft mood backdrop photo blur */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 0.16, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="pointer-events-none absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${activeStep.image})` }}
                />
              </AnimatePresence>

              {/* Top pill row */}
              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="rounded-full bg-forest px-3 py-1 font-semibold tracking-[0.16em] text-cream">
                  {activeStep.num} / 04
                </span>
                <span className="rounded-full border border-forest/15 bg-cream-100/90 px-3 py-1 font-medium text-forest">
                  {tintBadge.temp}
                </span>
              </div>

              {/* Center Drop Landing Ring — EXACT anchor for desktop traveling drop! */}
              <div className="relative z-10 my-8 flex h-56 items-center justify-center sm:h-64">
                <div className="pointer-events-none absolute h-52 w-52 rounded-full border border-dashed border-forest/20 animate-slow-spin" />
                <div className="pointer-events-none absolute h-40 w-40 rounded-full border border-mustard/35 bg-cream-100/55 backdrop-blur-[2px]" />

                <div
                  data-drop-anchor="story"
                  className="relative flex h-44 w-44 items-center justify-center"
                >
                  {/* Mobile / Tablet inline morphing drop */}
                  <div className="lg:hidden">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStep.oilMood}
                        initial={{ scale: 0.85, opacity: 0.4 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0.4 }}
                        transition={{ duration: 0.4 }}
                      >
                        <LiquidDropSvg
                          mood={activeStep.oilMood}
                          showSeeds={activeStep.oilMood !== "chekku"}
                          showChekkuRing={activeStep.oilMood === "chekku"}
                          className="h-40 w-40"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Dynamic mood caption underneath the resting drop */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="relative z-10 text-center"
                >
                  <p className="font-tamil text-xs font-medium text-olive">
                    {activeStep.tamil}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-forest">
                    {activeStep.title} Essence
                  </h3>
                  <p className="mt-1 text-xs font-medium text-charcoal-400">
                    {tintBadge.aroma} · {activeStep.stat}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Quick selector pills */}
              <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-1.5">
                {STORY_STEPS.map((s, idx) => {
                  const isActive = idx === activeStoryIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelect(idx)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                        isActive
                          ? "bg-forest text-cream shadow-sm"
                          : "border border-charcoal/12 bg-cream-100/80 text-charcoal-600 hover:border-forest/40"
                      }`}
                    >
                      {s.num}. {s.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: 4 Editorial Scroll Chapters */}
          <div className="space-y-8 lg:col-span-7 lg:space-y-12">
            {STORY_STEPS.map((step, idx) => {
              const isActive = idx === activeStoryIndex;
              return (
                <motion.div
                  key={step.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-story-idx={idx}
                  onMouseEnter={() => handleSelect(idx)}
                  onClick={() => handleSelect(idx)}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className={`group cursor-pointer overflow-hidden rounded-[1.75rem] border transition-all duration-500 ${
                    isActive
                      ? "border-mustard/70 bg-white shadow-[0_24px_60px_-28px_rgba(35,75,53,0.22)]"
                      : "border-charcoal/10 bg-cream-100/80 hover:border-forest/25"
                  }`}
                >
                  <div className="grid items-stretch sm:grid-cols-12">
                    <div className="relative h-56 overflow-hidden sm:col-span-5 sm:h-auto sm:min-h-[235px]">
                      <img
                        src={step.image}
                        alt={step.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-forest-900/80 px-3 py-1 font-serif text-xs font-semibold text-mustard-300 backdrop-blur-sm">
                        {step.num}
                      </span>
                    </div>
                    <div className="flex flex-col justify-center p-6 sm:col-span-7 sm:p-8">
                      <p className="font-tamil text-xs font-medium text-olive">
                        {step.tamil}
                      </p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold text-forest sm:text-3xl">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-charcoal-600 sm:text-base">
                        {step.description}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-charcoal/8 pt-3.5 text-xs">
                        <span className="font-medium text-mustard-600">
                          {step.stat}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 font-medium transition ${
                            isActive ? "text-forest" : "text-charcoal-400"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full transition ${
                              isActive ? "bg-mustard scale-110" : "bg-charcoal/20"
                            }`}
                          />
                          {isActive ? "Active tint" : "Preview tint"}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
