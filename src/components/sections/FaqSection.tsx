"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FAQS } from "@/data/content";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";

export default function FaqSection({ compact = false }: { compact?: boolean }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const list = compact ? FAQS.slice(0, 4) : FAQS;

  return (
    <section className="relative bg-cream py-20 lg:py-28">
      <div className="container-x">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <ScrollReveal>
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
                Questions
              </p>
            </ScrollReveal>
            <SplitWords
              text="Frequently asked questions."
              italicWords={["asked"]}
              className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl"
            />
            <ScrollReveal delay={0.1}>
              <p className="mt-3 text-sm text-charcoal-600 sm:text-base">
                Everything you wanted to know about cold-pressed oils and
                VIRUPPAM.
              </p>
            </ScrollReveal>
          </div>

          <div className="mt-10 space-y-3">
            {list.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.question}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    isOpen
                      ? "border-mustard/60 bg-white shadow-sm"
                      : "border-charcoal/10 bg-cream-100/80 hover:border-forest/30"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-serif text-lg font-semibold text-forest">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-mustard-600 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p className="border-t border-charcoal/6 px-6 pb-5 pt-3.5 text-sm leading-relaxed text-charcoal-600">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center text-sm text-charcoal-600">
            {compact ? (
              <>
                Have more questions?{" "}
                <Link
                  href="/faq"
                  className="font-semibold text-forest underline underline-offset-4 hover:text-mustard-600"
                >
                  Read all FAQs
                </Link>{" "}
                or{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-forest underline underline-offset-4 hover:text-mustard-600"
                >
                  write to us
                </Link>
                .
              </>
            ) : (
              <>
                Still have a question?{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-forest underline underline-offset-4 hover:text-mustard-600"
                >
                  Write to us
                </Link>
                .
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
