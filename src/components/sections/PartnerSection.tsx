"use client";

import React from "react";
import { Check, MapPin, Phone } from "lucide-react";
import { BrandCrest } from "@/components/BrandLogo";
import DistributorForm from "@/components/forms/DistributorForm";
import { ScrollReveal, SplitWords } from "@/components/animation/ScrollReveal";
import { SITE } from "@/data/site";
import { useOptionalDropAnchor } from "@/components/animation/DropAnchorContext";

const HIGHLIGHTS = [
  "Attractive margins and consistent supply",
  "Marketing and shelf support",
  "Direct line to our team in Theni",
];

export default function PartnerSection() {
  const ctx = useOptionalDropAnchor();
  const docked = ctx?.dockedInCrest ?? false;

  return (
    <section
      id="partner"
      className="grain-surface relative scroll-mt-20 overflow-x-clip border-t border-charcoal/8 bg-gradient-to-b from-cream-200/80 to-cream py-24 lg:py-32"
    >
      <div className="container-x relative z-10">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: Full-Circle Logo Docking Moment + Partner Highlights */}
          <div className="lg:col-span-5">
            {/* POETIC FINALE: The scrolling golden drop docks right inside the VIRUPPAM forest circle! */}
            <div className="mb-7 flex items-center gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                {/* Subtle glow ring lights up the moment the drop locks inside the crest */}
                <div
                  className={`pointer-events-none absolute -inset-2 rounded-full border-2 border-mustard/60 transition-all duration-700 ${
                    docked
                      ? "scale-100 opacity-100 shadow-[0_0_28px_rgba(214,161,59,0.45)]"
                      : "scale-90 opacity-20"
                  }`}
                />
                {/* Desktop: empty forest green circle waits for GoldenDropStage drop to nest inside! */}
                <div className="hidden lg:block">
                  <BrandCrest hideDrop className="h-24 w-24" />
                </div>
                {/* Mobile: complete crest */}
                <div className="lg:hidden">
                  <BrandCrest className="h-24 w-24" />
                </div>
                <div
                  data-drop-anchor="partner"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center pt-1"
                />
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-olive">
                  Full Circle · The VIRUPPAM Seal
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-forest">
                  {docked
                    ? "Every drop carries our promise."
                    : "Partner With Us"}
                </p>
                <p className="text-xs text-charcoal-400">
                  Tradition in every drop
                </p>
              </div>
            </div>

            <SplitWords
              text="Let's Grow Together With VIRUPPAM."
              italicWords={["Grow", "Together"]}
              className="font-serif text-[clamp(2.1rem,4vw,3.3rem)] font-semibold leading-[1.08] text-forest"
            />

            <ScrollReveal delay={0.1}>
              <p className="mt-4 text-base leading-relaxed text-charcoal-600">
                Retailers, organic stores and distributors — bring traditional,
                unrefined oils to your customers with a brand built on trust.
              </p>
            </ScrollReveal>

            <ul className="mt-7 space-y-3">
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-sm font-medium text-charcoal"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest text-mustard-300">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>

            {/* Direct Theni Office / Mill card */}
            <div className="mt-9 rounded-3xl border border-forest/12 bg-cream-100/90 p-5 text-xs text-charcoal-600">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mustard-600" />
                <div>
                  <p className="font-semibold uppercase tracking-[0.16em] text-forest">
                    Pressing Unit · Vaigai Dam
                  </p>
                  <p className="mt-0.5 leading-relaxed">{SITE.millAddress}</p>
                </div>
              </div>
              <div className="mt-3.5 flex items-center gap-2.5 border-t border-charcoal/8 pt-3.5">
                <Phone className="h-4 w-4 shrink-0 text-forest" />
                <a
                  href={SITE.phoneHref}
                  className="font-semibold text-forest hover:text-mustard-600"
                >
                  Customer Care: {SITE.phone}
                </a>
                <span className="text-charcoal-400">· {SITE.hours}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Distributor Application Form */}
          <div className="lg:col-span-7">
            <DistributorForm compact />
          </div>
        </div>
      </div>
    </section>
  );
}
