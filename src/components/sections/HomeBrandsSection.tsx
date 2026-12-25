"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { OUR_BRANDS } from "@/data/site";

export default function HomeBrandsSection() {
  return (
    <section id="home-brands" className="grain-surface relative overflow-hidden border-y border-forest/10 bg-gradient-to-b from-cream via-cream to-cream-200/70 py-20 sm:py-24">
      <div className="container-x relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-forest-50 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <Sparkles className="h-3.5 w-3.5 text-mustard-600" />
            Three traditions · one family
          </span>
          <h2 className="mt-5 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl">
            Our <span className="italic font-normal text-mustard-600">Trusted</span> Brands
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-charcoal-600 sm:text-base">
            Discover three traditional oil brands from MEIMAI OILS.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {OUR_BRANDS.map((brand, index) => {
            const href = brand.catalogHref;
            return (
              <motion.article
                key={brand.slug}
                initial={{ opacity: 0, y: 30, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="group overflow-hidden rounded-[26px] border border-charcoal/10 bg-white shadow-[0_18px_44px_-30px_rgba(35,75,53,0.28)] transition duration-300 hover:-translate-y-1.5 hover:border-mustard/70 hover:shadow-[0_26px_58px_-30px_rgba(35,75,53,0.35)]"
              >
                <Link href={href} aria-label={`Explore ${brand.name}`} className="block">
                  <div className="relative flex h-64 items-center justify-center overflow-hidden bg-white px-8 py-5 sm:h-72">
                    <span className="absolute left-4 top-4 rounded-full bg-forest px-3 py-1 font-serif text-xs font-semibold text-mustard-300">
                      {brand.number}
                    </span>
                    <span className="absolute right-4 top-4 rounded-full border border-forest/10 bg-cream px-3 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-forest">
                      {brand.badge}
                    </span>
                    <img
                      src={brand.image}
                      alt={brand.name}
                      className="h-[82%] w-[82%] object-contain transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                  </div>
                  <div className="border-t border-charcoal/8 bg-cream-100 p-5 sm:p-6">
                    <p className="font-tamil text-xs font-semibold text-olive">{brand.tamilName}</p>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold text-forest">{brand.name}</h3>
                    <p className="mt-2 min-h-10 text-sm leading-relaxed text-charcoal-600">{brand.tagline}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-forest">
                      {brand.slug === "kavigai" ? "View All Kavigai Packs" : "Explore this brand"}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-9 text-center">
          <Link href="/brands" className="btn-outline !px-5 !py-2.5 !text-xs">
            View all brands <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
