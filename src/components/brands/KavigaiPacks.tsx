"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, formatInr } from "@/data/site";
import { usePublicCatalog } from "@/lib/catalog-client";

const PACKS = [
  { label: "500 ml", display: "500 ml Bottle", price: 191, image: "/images/kavigai-groundnut-500ml-front.webp" },
  { label: "1 L", display: "1 L Bottle", price: 369, image: "/images/kavigai-groundnut-1l-front.webp" },
  { label: "5 L", display: "5 L Can", price: 1770, image: "/images/kavigai-groundnut-5l-front.webp" },
  { label: "15 kg", display: "15 kg Pack", price: 11117, image: "/images/kavigai-groundnut-15kg-label.webp" },
];

function packOrder(label: string) {
  const value = Number.parseFloat(label) || 0;
  return label.toLowerCase().includes("kg") ? value * 1000 : label.toLowerCase().includes("ml") ? value : value * 1000;
}

export default function KavigaiPacks() {
  const liveItems = usePublicCatalog();
  const livePacks = liveItems.filter((item) => item.productSlug === "kavigai-wood-pressed-groundnut-oil").sort((a, b) => packOrder(a.variantLabel) - packOrder(b.variantLabel));
  const packs = livePacks.length
    ? livePacks.map((item) => ({ label: item.variantLabel, display: `${item.variantLabel} Pack`, price: item.price, image: item.image }))
    : PACKS;
  const [selectedLabel, setSelectedLabel] = useState(PACKS[0].label);
  const selected = packs.find((pack) => pack.label === selectedLabel) ?? packs[0];
  const liveSelected = livePacks.find((item) => item.variantLabel === selected.label);
  const selectedPrice = selected.price;
  const selectedImage = selected.image;
  const displayProductName = liveSelected?.productName ?? "Kavigai Wood Pressed Groundnut Oil";
  const displayTamilName = liveSelected?.tamilName ?? "மரச்செக்கு கடலை எண்ணெய்";
  const whatsappHref = buildWhatsAppUrl(
    `Hello MEIMAI OILS, please share details and availability for Kavigai Wood Pressed Groundnut Oil (${selected.label}).`
  );

  return (
    <section id="kavigai-packs" className="scroll-mt-24 border-t border-forest/10 bg-gradient-to-b from-cream-100 to-cream py-16 sm:py-20">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex rounded-full border border-forest/15 bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-forest">
            Kavigai · Since 1999 · Wood Pressed
          </span>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-forest sm:text-4xl">
            Kavigai <span className="italic font-normal text-mustard-600">Wood Pressed</span> Groundnut Oil
          </h2>
        </motion.div>

        <div className="mx-auto mt-9 grid max-w-6xl items-center gap-8 rounded-[30px] border border-charcoal/10 bg-white p-5 shadow-[0_26px_70px_-38px_rgba(35,75,53,0.23)] sm:p-8 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <div className="rounded-[24px] bg-gradient-to-b from-cream-100 to-white p-4 sm:p-6">
              <div className="mb-3 flex justify-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-forest/10 bg-white px-3 py-1.5 text-[10px] font-medium text-forest">
                  <span className="h-1.5 w-1.5 rounded-full bg-mustard" /> Front view · {selected.display}
                </span>
              </div>
              <div className="flex h-[390px] items-center justify-center overflow-hidden rounded-2xl bg-white sm:h-[460px]">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={selectedImage}
                    src={selectedImage}
                    alt={`Kavigai Wood Pressed Groundnut Oil ${selected.display} front`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25 }}
                    className="h-full w-full object-contain"
                  />
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-forest px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-cream">Wood Pressed</span>
              <span className="font-tamil text-xs font-medium text-olive">{displayTamilName}</span>
            </div>
            <h3 className="mt-4 font-serif text-3xl font-semibold leading-tight text-forest sm:text-4xl">
              {displayProductName}
            </h3>
            <p className="mt-2 font-serif text-lg italic text-mustard-600">
              Traditionally pressed in a wooden chekku
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-charcoal-600 sm:text-base">
              Explore the Kavigai front pack images. Choose a size to view its package; the photos shown are the supplied front views only.
            </p>

            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {[
                "Traditional mara chekku pressing",
                "Unrefined groundnut oil",
                "Front pack views by size",
                "Made by MEIMAI OILS in Theni",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2 text-xs leading-relaxed text-charcoal-600">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-mustard-100 text-mustard-700">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-7 border-t border-charcoal/10 pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-charcoal-400">Choose pack size</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {packs.map((pack) => (
                  <button
                    key={pack.label}
                    type="button"
                    onClick={() => setSelectedLabel(pack.label)}
                    aria-pressed={selected.label === pack.label}
                    className={`flex min-w-[86px] flex-col items-center gap-1 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                      selected.label === pack.label
                        ? "border-forest bg-forest text-cream"
                        : "border-charcoal/15 bg-white text-charcoal-700 hover:border-forest/50"
                    }`}
                  >
                    <span>{pack.label}</span>
                    <span className={`text-[11px] ${selected.label === pack.label ? "text-mustard-300" : "text-charcoal-500"}`}>{formatInr(liveItems.find((item) => item.productSlug === "kavigai-wood-pressed-groundnut-oil" && item.variantLabel === pack.label)?.price ?? pack.price)}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl bg-cream-100 px-4 py-3">
                <span className="font-serif text-2xl font-semibold text-forest">{formatInr(selectedPrice)}</span>
                <span className="text-xs text-charcoal-500">label MRP · {selected.display}</span>
                {liveSelected && <span className={`basis-full text-xs font-semibold ${liveSelected.inStock ? "text-emerald-700" : "text-rose-700"}`}>{liveSelected.inStock ? "In stock" : "Out of stock"}</span>}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-primary !px-5 !py-3 !text-xs">
                <MessageCircle className="h-4 w-4" /> Ask about this pack
              </a>
              <a href="https://www.meimaioils.com/kavigai.html" target="_blank" rel="noopener noreferrer" className="btn-outline !px-5 !py-3 !text-xs">
                Kavigai brand page <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
