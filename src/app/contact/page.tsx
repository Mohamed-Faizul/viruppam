import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildWhatsAppUrl, SITE } from "@/data/site";
import ContactForm from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach VIRUPPAM in Theni, Tamil Nadu for cold-pressed oil orders, bulk supply or general questions.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; product?: string; qty?: string }>;
}) {
  const sp = await searchParams;
  const defaultMessage = sp.product
    ? `Hi VIRUPPAM, I'd like to enquire about ${sp.qty ? `${sp.qty} of ` : ""}${sp.product}.`
    : "";

  return (
    <div className="grain-surface bg-gradient-to-b from-cream via-cream to-cream-200/70 py-16 lg:py-24">
      <div className="container-x relative z-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-olive">
            Get in Touch
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-forest sm:text-5xl lg:text-6xl">
            We&apos;d love to{" "}
            <span className="italic font-normal text-mustard-600">
              hear from you.
            </span>
          </h1>
          <p className="mt-4 text-base text-charcoal-600 sm:text-lg">
            Questions about our oils, an order, or a bulk requirement — send us
            a message and we&apos;ll respond within one working day.
          </p>
        </div>

        {/* Contact Info Cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={SITE.phoneHref}
            className="rounded-3xl border border-charcoal/10 bg-white/85 p-5 transition hover:border-forest"
          >
            <Phone className="h-5 w-5 text-mustard-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal-400">
              Customer Care
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-forest">
              {SITE.phone}
            </p>
          </a>
          <a
            href={SITE.emailHref}
            className="rounded-3xl border border-charcoal/10 bg-white/85 p-5 transition hover:border-forest"
          >
            <Mail className="h-5 w-5 text-mustard-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal-400">
              Email
            </p>
            <p className="mt-1 break-all font-serif text-base font-semibold text-forest">
              {SITE.email}
            </p>
          </a>
          <a
            href={buildWhatsAppUrl("Hello VIRUPPAM!")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-3xl border border-charcoal/10 bg-white/85 p-5 transition hover:border-forest"
          >
            <MessageCircle className="h-5 w-5 text-[#1B6E41]" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal-400">
              WhatsApp
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-forest">
              Chat with us
            </p>
          </a>
          <div className="rounded-3xl border border-charcoal/10 bg-white/85 p-5">
            <Clock className="h-5 w-5 text-mustard-600" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal-400">
              Hours
            </p>
            <p className="mt-1 font-serif text-base font-semibold text-forest">
              {SITE.hours}
            </p>
          </div>
        </div>

        {/* Form + Addresses */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="mb-4 font-serif text-2xl font-semibold text-forest">
              Send us a message
            </h2>
            <ContactForm
              defaultTopic={sp.type}
              defaultMessage={defaultMessage}
            />
          </div>

          <div className="space-y-5 lg:col-span-4 lg:pt-12">
            <div className="rounded-3xl border border-charcoal/10 bg-white/85 p-6">
              <div className="flex items-center gap-2 text-forest">
                <MapPin className="h-4 w-4 text-mustard-600" />
                <h3 className="font-serif text-lg font-semibold">Admin Office</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                {SITE.officeAddress}
              </p>
            </div>
            <div className="rounded-3xl border border-charcoal/10 bg-white/85 p-6">
              <div className="flex items-center gap-2 text-forest">
                <MapPin className="h-4 w-4 text-olive" />
                <h3 className="font-serif text-lg font-semibold">
                  Manufactured & Marketed By
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                {SITE.millAddress}
                <br />Contact: <a href={`tel:${SITE.manufacturerPhone}`} className="text-forest hover:underline">{SITE.manufacturerPhone}</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
