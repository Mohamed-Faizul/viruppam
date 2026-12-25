import ProductsCatalog from "@/components/products/ProductsCatalog";

export default function HomeProductsSection() {
  return (
    <section id="viruppam-oils" className="scroll-mt-20 bg-cream py-20 sm:py-24">
      <div className="container-x">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-olive">Viruppam · Wood Pressed</p>
          <h2 className="mt-3 font-serif text-4xl font-semibold text-forest sm:text-5xl">Our <span className="italic font-normal text-mustard-600">Viruppam</span> Oils</h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-charcoal-600">Explore our groundnut, sesame, and coconut oils with the supplied pack photos, sizes, and prices.</p>
        </div>
        <ProductsCatalog />
      </div>
    </section>
  );
}
