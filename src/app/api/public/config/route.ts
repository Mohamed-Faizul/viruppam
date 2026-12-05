import { NextResponse } from "next/server";
import { getSiteSettings, listOffers } from "@/lib/store";
import { SITE } from "@/data/site";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [settings, offers] = await Promise.all([
      getSiteSettings(),
      listOffers(),
    ]);
    const today = new Date().toISOString().slice(0, 10);
    const liveBannerOffer = offers.find(
      (o) => o.isActive && o.showBanner && o.endsAt >= today
    );

    const announcement = liveBannerOffer
      ? liveBannerOffer.bannerText ||
        `${liveBannerOffer.title} · Use code ${liveBannerOffer.code}`
      : settings.announcement || SITE.announcement;

    return NextResponse.json({
      announcement,
      activeOfferCode: liveBannerOffer?.code ?? null,
      nextPressingDay: settings.nextPressingDay,
      freeShippingAbove: settings.freeShippingAbove,
    });
  } catch {
    return NextResponse.json({
      announcement: SITE.announcement,
      activeOfferCode: null,
    });
  }
}
