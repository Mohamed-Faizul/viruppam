"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/data/site";
import { usePublicCatalog } from "@/lib/catalog-client";

const OILS = [
  {
    slug: "natrinai-groundnut-oil",
    name: "Groundnut Oil",
    tamil: "செக்கு கடலை எண்ணெய்",
    packs: [{ label: "500 ml", price: 147, image: "/images/natrinai-groundnut-500ml-front.webp" }],
  },
  {
    slug: "natrinai-sesame-oil",
    name: "Sesame Oil",
    tamil: "செக்கு நல்லெண்ணெய்",
    packs: [
      { label: "500 ml", price: 210, image: "/images/natrinai-sesame-500ml-front.webp" },
      { label: "1 L", price: 412, image: "/images/natrinai-sesame-1l-front.webp" },
    ],
  },
  {
    slug: "natrinai-coconut-oil",
    name: "Coconut Oil",
    tamil: "செக்கு தேங்காய் எண்ணெய்",
    packs: [
      { label: "500 ml", price: 210, image: "/images/natrinai-coconut-500ml-front.webp" },
      { label: "1 L", price: 412, image: "/images/natrinai-coconut-1l-front.webp" },
    ],
  },
] as const;

function packOrder(label: string) {
  const value = Number.parseFloat(label) || 0;
  return label.toLowerCase().includes("kg") ? value * 1000 : label.toLowerCase().includes("ml") ? value : value * 1000;
}

export default function NatrinaiPacks() {
  const liveItems = usePublicCatalog();
  const [oilIndex, setOilIndex] = useState(0);
  const [packIndex, setPackIndex] = useState(0);
  const oil = OILS[oilIndex];
  const livePacks = liveItems.filter((item) => item.productSlug === oil.slug).map((item) => ({ label: item.variantLabel, price: item.price, image: item.image }));
  const packs = livePacks.length ? livePacks.sort((a, b) => packOrder(a.label) - packOrder(b.label)) : oil.packs;
  const pack = packs[packIndex] ?? packs[0];
  const livePack = liveItems.find((item) => item.productSlug === oil.slug && item.variantLabel === pack.label);
  const displayPrice = livePack?.price ?? pack.price;
  const displayImage = livePack?.image || pack.image;
  const displayOilName = livePack?.productName.replace(/^Natrinai\s*/i, "") || oil.name;
  const displayTamilName = livePack?.tamilName || oil.tamil;
  const groundnut1LMrp = liveItems.find((item) => item.productSlug === "natrinai-groundnut-oil" && item.variantLabel === "1 L")?.price ?? 287;
  const whatsappHref = useMemo(
    () => buildWhatsAppUrl(`Hello MEIMAI OILS, please share availability for Natrinai ${displayOilName} (${pack.label}).`),
    [displayOilName, pack.label],
  );

  function chooseOil(index: number) {
    setOilIndex(index);
    setPackIndex(0);
  }

  return (
    <section id="natrinai-packs" className="scroll-mt-24 border-t border-forest/10 bg-gradient-to-b from-cream-100 to-cream py-16 sm:py-20">
      <div className="container-x">
        <header className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full border border-forest/15 bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-forest">Natrinai · Perfect Cooking Oil</span>
          <h2 className="mt-4 font-serif text-3xl font-semibold text-forest sm:text-4xl">Natrinai <span className="italic font-normal text-mustard-600">Chekku</span> Oils</h2>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-600">Choose an oil and pack size to view its front pack and label MRP.</p>
        </header>

        <div className="mx-auto mt-9 grid max-w-6xl items-center gap-8 rounded-[30px] border border-charcoal/10 bg-white p-5 shadow-[0_26px_70px_-38px_rgba(35,75,53,0.23)] sm:p-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="rounded-[24px] bg-gradient-to-b from-cream-100 to-white p-4 sm:p-6">
              <div className="mb-3 flex justify-center"><span className="rounded-full border border-forest/10 bg-white px-3 py-1.5 text-[10px] font-medium text-forest">Front view · {pack.label}</span></div>
              <div className="flex h-[390px] items-center justify-center overflow-hidden rounded-2xl bg-white sm:h-[460px]">
                <AnimatePresence mode="wait"><motion.img key={displayImage} src={displayImage} alt={`Natrinai ${displayOilName} ${pack.label} front pack`} initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .97 }} transition={{ duration: .25 }} className="h-full w-full object-contain" /></AnimatePresence>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <span className="rounded-full bg-forest px-3 py-1 text-[10px] font-semibold uppercase tracking-[.15em] text-cream">Natrinai · Chekku Pressed</span>
            <h3 className="mt-4 font-serif text-3xl font-semibold leading-tight text-forest sm:text-4xl">{displayOilName}</h3>
            <p className="mt-2 font-tamil text-sm text-olive">{displayTamilName}</p>
            <p className="mt-5 text-sm leading-relaxed text-charcoal-600">Select a product and pack size. Product photos show the supplied front views; prices are taken from the corresponding pack labels.</p>
            <div className="mt-7 border-t border-charcoal/10 pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-charcoal-400">Choose oil</p>
              <div className="mt-3 flex flex-wrap gap-2">{OILS.map((item, i) => <button key={item.name} onClick={() => chooseOil(i)} aria-pressed={i === oilIndex} className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition ${i === oilIndex ? "border-forest bg-forest text-cream" : "border-charcoal/15 bg-white text-charcoal-700 hover:border-forest/50"}`}>{item.name}</button>)}</div>
            </div>
            <div className="mt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-charcoal-400">Choose pack size</p>
              <div className="mt-3 flex flex-wrap gap-2.5">{packs.map((item, i) => <button key={item.label} onClick={() => setPackIndex(i)} aria-pressed={i === packIndex} className={`flex min-w-[92px] flex-col items-center gap-1 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold transition ${i === packIndex ? "border-forest bg-forest text-cream" : "border-charcoal/15 bg-white text-charcoal-700 hover:border-forest/50"}`}><span>{item.label}</span><span className={`text-[11px] ${i === packIndex ? "text-mustard-300" : "text-charcoal-500"}`}>₹{(liveItems.find((entry) => entry.productSlug === oil.slug && entry.variantLabel === item.label)?.price ?? item.price).toLocaleString("en-IN")}</span></button>)}</div>
              {oil.name === "Groundnut Oil" && <p className="mt-3 text-xs text-charcoal-500">1 L pack label MRP: <strong className="text-forest">₹{groundnut1LMrp.toLocaleString("en-IN")}</strong>. A matching 1 L front photo was not supplied, so only the 500 ml front image is shown.</p>}
            </div>
            <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1"><span className="font-serif text-3xl font-semibold text-forest">₹{displayPrice.toLocaleString("en-IN")}</span><span className="pb-1 text-xs text-charcoal-500">label MRP · {pack.label}</span>{livePack && <span className={`basis-full text-xs font-semibold ${livePack.inStock ? "text-emerald-700" : "text-rose-700"}`}>{livePack.inStock ? "In stock" : "Out of stock"}</span>}</div>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 !px-5 !py-3 !text-xs"><MessageCircle className="h-4 w-4" /> Enquire about this pack</a>
          </div>
        </div>
      </div>
    </section>
  );
}
