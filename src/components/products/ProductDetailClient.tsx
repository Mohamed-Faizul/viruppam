"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Leaf,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import {
  getSavingsPercent,
  type OilProduct,
} from "@/data/products";
import { buildWhatsAppUrl, formatInr } from "@/data/site";
import OilBottle3D from "@/components/animation/OilBottle3D";
import { usePublicCatalog } from "@/lib/catalog-client";

export default function ProductDetailClient({
  product,
  related,
}: {
  product: OilProduct;
  related: OilProduct[];
}) {
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [viewMode, setViewMode] = useState<"bottle" | "photo">(
    product.variants.some((item) => item.image) ? "photo" : "bottle"
  );

  const liveItems = usePublicCatalog();
  const liveProductVariants = liveItems.filter((item) => item.productSlug === product.slug);
  const liveProduct = liveProductVariants[0];
  const displayName = liveProduct?.productName ?? product.name;
  const displayTamilName = liveProduct?.tamilName || product.tamilName;
  const variants = liveProductVariants.length
    ? liveProductVariants.map((item) => ({ label: item.variantLabel, price: item.price, mrp: item.mrp, inStock: item.inStock, image: item.image }))
    : product.variants;
  const baseVariant = variants[sizeIdx] ?? variants[0];
  const variant = baseVariant;
  const selectedImage = variant.image ?? product.image;
  const savings = getSavingsPercent(variant.price, variant.mrp);

  const whatsappHref = buildWhatsAppUrl(
    `Hello VIRUPPAM, I'd like to order ${qty} × ${displayName} (${variant.label}).`
  );
  const enquiryHref = `/contact?type=ORDER&product=${encodeURIComponent(
    displayName
  )}&qty=${encodeURIComponent(`${qty} × ${variant.label}`)}`;

  return (
    <div className="bg-cream py-12 lg:py-20">
      <div className="container-x">
        {/* Breadcrumb */}
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-forest/75 transition hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Our Oils
        </Link>

        {/* Main Hero Split */}
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Visual Switcher: Interactive 3D Bottle / Studio Photo */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2.25rem] border border-charcoal/10 bg-gradient-to-b from-cream-200/75 to-cream-100 p-6 shadow-[0_24px_60px_-34px_rgba(35,75,53,0.18)]">
              <div className="mb-4 flex justify-center">
                <div className="inline-flex rounded-full border border-charcoal/10 bg-white/90 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setViewMode("bottle")}
                    className={`rounded-full px-3.5 py-1.5 transition ${
                      viewMode === "bottle"
                        ? "bg-forest text-cream"
                        : "text-charcoal-600 hover:text-forest"
                    }`}
                  >
                    Interactive 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("photo")}
                    className={`rounded-full px-3.5 py-1.5 transition ${
                      viewMode === "photo"
                        ? "bg-forest text-cream"
                        : "text-charcoal-600 hover:text-forest"
                    }`}
                  >
                    Studio Photo
                  </button>
                </div>
              </div>

              {viewMode === "bottle" ? (
                <div className="py-4">
                  <OilBottle3D
                    product={product}
                    sizeLabel={variant.label}
                    filled
                  />
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="overflow-hidden rounded-3xl"
                >
                  <img
                    key={selectedImage}
                    src={selectedImage}
                    alt={`${displayName} — ${variant.label} pack front`}
                    className="aspect-[4/3] w-full bg-white object-contain"
                  />
                </motion.div>
              )}
            </div>
          </div>

          {/* Info & Order Controls */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-full bg-forest px-3 py-1 font-semibold uppercase tracking-[0.16em] text-cream">
                {product.methodLabel}
              </span>
              <Link
                href={`/products?category=${product.category}`}
                className="rounded-full border border-forest/20 bg-forest-50 px-3 py-1 font-semibold text-forest hover:bg-forest hover:text-cream"
              >
                {product.shortName}
              </Link>
            </div>

            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl">
              {displayName}
            </h1>
            <p className="mt-1.5 font-tamil text-base font-medium text-olive">
              {displayTamilName}
            </p>
            <p className="mt-2 font-serif text-lg italic text-mustard-600">
              {product.tagline}
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-charcoal-600">
              {product.shortDescription}
            </p>

            {/* Price */}
            <div className="mt-7 flex flex-wrap items-baseline gap-3">
              <span className="font-serif text-4xl font-semibold text-forest">
                {formatInr(variant.price * qty)}
              </span>
              <span className="text-lg text-charcoal-400 line-through">
                {formatInr(variant.mrp * qty)}
              </span>
              {savings > 0 && (
                <span className="rounded-full bg-mustard-100 px-3 py-1 text-xs font-semibold text-forest">
                  Save {savings}%
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-charcoal-400">
              Inclusive of all taxes
            </p>
            <p className={`mt-1 text-xs font-semibold ${variant.inStock ? "text-emerald-700" : "text-rose-700"}`}>{variant.inStock ? "In stock" : "Out of stock"}</p>

            {/* Choose Size */}
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-charcoal-400">
                Choose size
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {variants.map((v, i) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSizeIdx(i)}
                    className={`rounded-2xl border px-5 py-3 text-left transition ${
                      sizeIdx === i
                        ? "border-forest bg-forest text-cream shadow-sm"
                        : "border-charcoal/14 bg-white text-charcoal hover:border-forest"
                    }`}
                  >
                    <span className="block text-sm font-semibold">
                      {v.label}
                    </span>
                    <span
                      className={`text-xs ${
                        sizeIdx === i ? "text-mustard-300" : "text-charcoal-400"
                      }`}
                    >
                      {formatInr(v.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Qty + Order Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <div className="inline-flex items-center gap-3 rounded-full border border-charcoal/15 bg-white px-3 py-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-forest hover:bg-forest-50"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[1.5rem] text-center text-base font-semibold">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-forest hover:bg-forest-50"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary !py-3.5 !px-7"
              >
                <MessageCircle className="h-4 w-4" />
                Order on WhatsApp
              </a>

              <Link href={enquiryHref} className="btn-gold !py-3.5 !px-6">
                Send enquiry
              </Link>
            </div>

            {/* Trust badges */}
            <div className="mt-8 grid gap-3 border-t border-charcoal/10 pt-6 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-2xl bg-cream-200/60 px-4 py-3 text-xs font-medium text-forest">
                <Leaf className="h-4 w-4 shrink-0 text-olive" />
                100% natural
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl bg-cream-200/60 px-4 py-3 text-xs font-medium text-forest">
                <Clock className="h-4 w-4 shrink-0 text-mustard-600" />
                {product.shelfLife}
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl bg-cream-200/60 px-4 py-3 text-xs font-medium text-forest">
                <ShieldCheck className="h-4 w-4 shrink-0 text-forest" />
                Hygienically sealed
              </div>
            </div>
          </div>
        </div>

        {/* About this oil */}
        <div className="mt-20 grid gap-10 rounded-[2rem] border border-charcoal/10 bg-white/85 p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-olive">
              About this oil
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest">
              Made <span className="italic font-normal text-mustard-600">slowly,</span> for a reason
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-600">
              {product.fullStory}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {product.bestFor.map((use) => (
                <span
                  key={use}
                  className="rounded-full border border-forest/15 bg-forest-50 px-3.5 py-1.5 text-xs font-medium text-forest"
                >
                  {use}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h3 className="font-serif text-xl font-semibold text-forest">
              Why you&apos;ll love it
            </h3>
            <ul className="mt-4 space-y-3">
              {product.benefits.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-2.5 text-sm text-charcoal-600"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mustard-100 text-mustard-600">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Related Oils */}
        <div className="mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-olive">
            You may also like
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-forest">
            More from VIRUPPAM
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/products/${item.slug}`}
                className="group overflow-hidden rounded-3xl border border-charcoal/10 bg-white transition hover:-translate-y-1 hover:border-mustard/70 hover:shadow-lg"
              >
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="font-tamil text-xs text-olive">
                    {item.tamilName}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-forest">
                    {item.name}
                  </h3>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="font-semibold text-forest">
                      From {formatInr(item.variants[0].price)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-mustard-600">
                      View <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
