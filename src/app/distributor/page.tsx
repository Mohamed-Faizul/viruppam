import type { Metadata } from "next";
import { DISTRIBUTOR_BENEFITS } from "@/data/content";
import DistributorForm from "@/components/forms/DistributorForm";

export const metadata: Metadata = {
  title: "Become a Distributor",
  description:
    "Partner with VIRUPPAM — attractive margins, consistent weekly supply and marketing support for retailers, organic stores and distributors.",
};

export default function DistributorPage() {
  return (
    <div className="grain-surface bg-gradient-to-b from-cream via-cream to-cream-200/70 py-16 lg:py-24">
      <div className="container-x relative z-10">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
            Partner With Us
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl lg:text-6xl">
            Become a{" "}
            <span className="italic font-normal text-mustard-600">VIRUPPAM</span>{" "}
            distributor
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal-600 sm:text-lg">
            Grow with a brand built on purity and trust. We offer attractive
            margins, consistent supply and marketing support to our partners.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DISTRIBUTOR_BENEFITS.map((item, i) => (
            <div
              key={item.title}
              className="rounded-3xl border border-charcoal/10 bg-white/85 p-6 shadow-xs"
            >
              <span className="font-serif text-xs font-semibold text-mustard-600">
                0{i + 1}
              </span>
              <h2 className="mt-2 font-serif text-xl font-semibold text-forest">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-16 max-w-4xl">
          <h2 className="font-serif text-3xl font-semibold text-forest">
            Distributor application
          </h2>
          <p className="mt-2 text-sm text-charcoal-600">
            Tell us a little about your business and we&apos;ll be in touch.
          </p>
          <div className="mt-6">
            <DistributorForm />
          </div>
        </div>
      </div>
    </div>
  );
}
