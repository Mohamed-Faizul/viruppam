import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProcessSection from "@/components/sections/ProcessSection";

export const metadata: Metadata = {
  title: "Our Process",
  description:
    "Five unhurried stages turn sun-dried seeds into pure, unrefined cold-pressed and wood-pressed oils in Theni.",
};

export default function ProcessPage() {
  return (
    <>
      <section className="grain-surface bg-cream pb-8 pt-16 lg:pt-24">
        <div className="container-x relative z-10 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
            Our Process
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl lg:text-6xl">
            From the farm to your kitchen,{" "}
            <span className="italic font-normal text-mustard-600">slowly.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-charcoal-600 sm:text-lg">
            Cold pressing keeps temperatures low so the oil keeps its natural
            aroma, colour and nutrients. Here is how every VIRUPPAM bottle is
            made.
          </p>
        </div>
      </section>

      <ProcessSection showComparison standalone />

      <section className="bg-cream py-16 text-center">
        <div className="container-x">
          <Link href="/products" className="btn-primary group">
            Shop our oils
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
