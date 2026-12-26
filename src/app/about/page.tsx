import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, MessageCircle } from "lucide-react";
import { ABOUT_VALUES } from "@/data/content";
import { buildWhatsAppUrl, SITE } from "@/data/site";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Rooted in Theni. Pressed with patience. A family oil mill near Vaigai Dam bringing traditional chekku oils to modern kitchens.",
};

export default function AboutPage() {
  return (
    <div className="bg-cream">
      {/* Intro Hero */}
      <section className="grain-surface py-16 lg:py-24">
        <div className="container-x relative z-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
              About VIRUPPAM
            </p>
            <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl lg:text-6xl">
              Rooted in Theni.{" "}
              <span className="italic font-normal text-mustard-600">
                Pressed with patience.
              </span>
            </h1>
            <p className="mt-4 text-lg text-charcoal-600">
              A family oil mill bringing traditional chekku oils to modern
              kitchens.
            </p>
          </div>

          <div className="mt-12 overflow-hidden rounded-[2.25rem] border border-charcoal/10 shadow-[0_28px_70px_-34px_rgba(35,75,53,0.22)]">
            <img
              src="/images/vaigai-farm.webp"
              alt="Sun-drying copra and groundnuts near the Vaigai Dam hills in Theni"
              className="aspect-[21/9] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Where it all began */}
      <section className="border-y border-charcoal/8 bg-cream-200/60 py-20 lg:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
              Our Story
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Where it all began
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-charcoal-600">
              <p>
                VIRUPPAM grew out of a small oil mill near the Vaigai Dam in
                Theni district, Tamil Nadu. Surrounded by groundnut, sesame and
                coconut farms, we saw how much flavour and goodness was lost
                when seeds were rushed through high-heat refineries.
              </p>
              <p>
                So we chose the slower path. We buy directly from nearby
                farmers, dry every batch under the sun, and press it in
                traditional wooden and cold-press chekkus. The oil is left to
                settle naturally and filtered — never bleached, deodorised or
                blended.
              </p>
              <p>
                Today, VIRUPPAM oils reach homes, organic stores and restaurants
                that care about what goes into their food. Our process
                hasn&apos;t changed, and it never will.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-charcoal/10 shadow-xl">
              <img
                src="/images/chekku-mill.webp"
                alt="Traditional wooden mara chekku press releasing golden oil in Theni"
                className="aspect-[16/11] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* What we stand for */}
      <section className="py-20 lg:py-28">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
              What We Stand For
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-forest sm:text-4xl">
              Tradition you can taste,{" "}
              <span className="italic font-normal text-mustard-600">
                purity you can trust.
              </span>
            </h2>
            <p className="mt-3 text-base text-charcoal-600">
              We believe good food starts with good oil. Our mission is to make
              traditional, unrefined oils accessible to every family — while
              paying farmers fairly and keeping age-old pressing methods alive.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {ABOUT_VALUES.map((val) => (
              <div
                key={val.num}
                className="rounded-3xl border border-charcoal/10 bg-white p-8 shadow-xs"
              >
                <span className="font-serif text-sm font-semibold text-mustard-600">
                  {val.num}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-forest">
                  {val.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal-600">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit the mill */}
      <section className="border-t border-charcoal/8 bg-forest-900 py-20 text-cream">
        <div className="container-x">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-mustard-300">
            Where We Are
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Visit the mill
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-cream/12 bg-cream/[0.05] p-7">
              <div className="flex items-center gap-2 text-mustard-300">
                <MapPin className="h-5 w-5" />
                <h3 className="font-serif text-xl font-semibold text-cream">
                  Manufactured & Marketed By
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-cream/80">
                {SITE.millAddress}
              </p>
            </div>
            <div className="rounded-3xl border border-cream/12 bg-cream/[0.05] p-7">
              <div className="flex items-center gap-2 text-mustard-300">
                <MapPin className="h-5 w-5" />
                <h3 className="font-serif text-xl font-semibold text-cream">
                  Admin Office
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-cream/80">
                {SITE.officeAddress}
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-gold">
              Get in touch <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={buildWhatsAppUrl(
                "Hello VIRUPPAM, I'd like to know more about visiting your mill."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-6 py-3.5 text-sm font-medium text-cream transition hover:border-mustard-300 hover:bg-cream/10"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
