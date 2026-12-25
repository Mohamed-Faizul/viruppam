import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Sparkles } from "lucide-react";
import { OUR_BRANDS, SITE } from "@/data/site";
import KavigaiPacks from "@/components/brands/KavigaiPacks";
import NatrinaiPacks from "@/components/brands/NatrinaiPacks";

export const metadata: Metadata = {
  title: "Our Brands",
  description:
    "Explore the traditional oil brands from MEIMAI OILS: Kavigai Wood Pressed Oil, Viruppam Chekku Oil, and Natrinai Oil.",
};

export default function BrandsPage() {
  return (
    <div className="grain-surface min-h-[75vh] bg-gradient-to-b from-cream via-cream to-cream-200/70 pb-24 pt-14 md:pt-20">
      <div className="container-x relative z-10">
        {/* Page Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-forest-50 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-forest">
            <Sparkles className="h-3.5 w-3.5 text-mustard-600" />
            House of {SITE.name}
          </span>
          <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.06] text-forest sm:text-5xl">
            Our{" "}
            <span className="italic font-normal text-mustard-600">Trusted</span>{" "}
            Brands
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal-600">
            Explore the three oil brands from MEIMAI OILS.
          </p>
        </div>

        {/* 3 Brand Sample Cards */}
        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {OUR_BRANDS.map((brand) => (
            <article
              key={brand.slug}
              className="group relative z-0 flex flex-col overflow-hidden rounded-[28px] border border-charcoal/10 bg-cream-100 shadow-[0_20px_50px_-30px_rgba(35,75,53,0.22)] transition duration-300 hover:z-10 hover:-translate-y-1.5 hover:border-mustard hover:shadow-[0_28px_60px_-28px_rgba(35,75,53,0.3)]"
            >
              <Link
                href={brand.catalogHref}
                aria-label={`Open ${brand.name}`}
                className="absolute inset-0 z-[5] rounded-[28px]"
              />
              {/* Clean White Studio Packshot Frame */}
              <div className="pointer-events-none relative z-10 flex shrink-0 flex-col overflow-hidden rounded-t-[27px] border-b border-charcoal/8 bg-white isolate">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 pt-4 pb-1">
                  <span className="rounded-full bg-forest px-3 py-1 font-serif text-xs font-semibold text-mustard-300 shadow-xs">
                    {brand.number}
                  </span>
                  <span className="rounded-full border border-forest/12 bg-cream px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-forest">
                    {brand.badge}
                  </span>
                </div>
                <div className="flex h-64 w-full items-center justify-center overflow-hidden bg-white px-6 pt-3 pb-5 sm:h-72">
                  <Link href={brand.catalogHref} aria-label={`Explore ${brand.name}`} className="flex h-full w-full items-center justify-center">
                    <img
                      src={brand.image}
                      alt={brand.name}
                      className="h-[84%] w-[84%] origin-center object-contain transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.08]"
                    />
                  </Link>
                </div>
              </div>

              {/* Brand Name & Actions */}
              <div className="pointer-events-none relative z-10 flex flex-1 flex-col rounded-b-[27px] bg-cream-100 p-6">
                <p className="font-tamil text-xs font-semibold text-olive">
                  {brand.tamilName}
                </p>
                <h2 className="mt-1.5 font-serif text-2xl font-semibold text-forest">
                  <Link href={brand.catalogHref} className="transition hover:text-mustard-700">
                    {brand.name}
                  </Link>
                </h2>
                <p className="mt-2.5 mb-6 text-sm leading-relaxed text-charcoal-600">
                  {brand.tagline}
                </p>

                <div className="mt-auto flex flex-wrap items-center gap-2.5 border-t border-charcoal/8 pt-5">
                  <a
                    href={brand.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary pointer-events-auto relative z-20 !px-4 !py-2.5 !text-xs flex-1"
                  >
                    Visit Brand Page
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href={brand.catalogHref}
                    className="btn-outline pointer-events-auto relative z-20 !px-4 !py-2.5 !text-xs"
                  >
                    {brand.slug === "kavigai" ? "View All Kavigai Packs" : "Explore Oils"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Product spotlights follow the brand cards; Natrinai is the second section. */}
      <NatrinaiPacks />
      <KavigaiPacks />

      <div className="container-x relative z-10">
        {/* Bottom CTA back to full oils catalog */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-forest/12 bg-forest-900 px-7 py-6 text-cream">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-mustard-300">
              Direct from Vaigai Dam, Theni
            </p>
            <p className="mt-1 font-serif text-xl font-semibold">
              Looking for retail packs or bulk distributorship?
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/products" className="btn-gold !px-5 !py-2.5 !text-xs">
              Browse All Oils
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/distributor"
              className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 px-5 py-2.5 text-xs font-semibold text-cream transition hover:border-mustard-300 hover:text-mustard-300"
            >
              Partner With Us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
