import type { Metadata } from "next";
import ProductsCatalog from "@/components/products/ProductsCatalog";

export const metadata: Metadata = {
  title: "Our Oils",
  description:
    "Cold-pressed and wood-pressed groundnut, sesame and coconut oils, each made in small batches from a single seed in Theni.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; method?: string }>;
}) {
  const sp = await searchParams;

  return (
    <section className="grain-surface bg-gradient-to-b from-cream via-cream to-cream-200/60 py-16 lg:py-24">
      <div className="container-x relative z-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
            Our Oils
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl lg:text-6xl">
            The <span className="italic font-normal text-mustard-600">VIRUPPAM</span> collection
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal-600 sm:text-lg">
            Cold-pressed and wood-pressed oils, each made in small batches from
            a single seed — sun-dried, slowly pressed and naturally settled in
            Theni.
          </p>
        </div>

        <div className="mt-10">
          <ProductsCatalog
            initialCategory={sp.category}
            initialMethod={sp.method}
          />
        </div>
      </div>
    </section>
  );
}
