"use client";

import React from "react";
import { useDropAnchor, type SectionKey } from "./DropAnchorContext";

const STOPS: { key: SectionKey; label: string; href: string }[] = [
  { key: "hero", label: "The Press", href: "#hero" },
  { key: "story", label: "Three Seeds", href: "#story" },
  { key: "collection", label: "Collection", href: "#collection" },
  { key: "spotlight", label: "Bottle", href: "#spotlight" },
  { key: "process", label: "5 Stages", href: "#process" },
  { key: "kitchen", label: "First Pour", href: "#kitchen" },
  { key: "partner", label: "Partner", href: "#partner" },
];

export default function JourneyIndicator() {
  const { activeSection } = useDropAnchor();
  const isDark = activeSection === "kitchen";

  return (
    <aside
      aria-label="Oil drop scroll journey"
      className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-start gap-2.5 2xl:flex"
    >
      {STOPS.map((stop) => {
        const active = activeSection === stop.key;
        return (
          <a
            key={stop.key}
            href={stop.href}
            className="group flex items-center gap-2.5 py-0.5"
            aria-current={active ? "true" : undefined}
          >
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? "h-3.5 w-2 bg-mustard shadow-[0_0_12px_rgba(214,161,59,0.75)]"
                  : isDark
                  ? "h-1.5 w-1.5 bg-cream/35 group-hover:bg-mustard-300"
                  : "h-1.5 w-1.5 bg-forest/25 group-hover:bg-mustard"
              }`}
            />
            <span
              className={`text-[10px] font-semibold uppercase tracking-[0.2em] transition-all duration-300 ${
                active
                  ? isDark
                    ? "translate-x-0 text-mustard-300 opacity-100"
                    : "translate-x-0 text-forest opacity-100"
                  : isDark
                  ? "-translate-x-1 text-cream/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                  : "-translate-x-1 text-charcoal-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {stop.label}
            </span>
          </a>
        );
      })}
    </aside>
  );
}
