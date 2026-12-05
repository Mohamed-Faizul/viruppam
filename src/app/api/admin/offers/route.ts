import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, createOffer, listOffers } from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("offers");
  if (error) return error;
  try {
    const offers = await listOffers();
    return NextResponse.json({ offers });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load offers." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { user, error } = await requireAdmin("offers");
  if (error) return error;
  try {
    const body = await req.json();
    if (!body.title || !body.code || !body.startsAt || !body.endsAt) {
      return NextResponse.json(
        { error: "Title, coupon code, start date and end date are required." },
        { status: 400 }
      );
    }
    const created = await createOffer({
      title: String(body.title).trim(),
      code: String(body.code).trim().toUpperCase(),
      description: String(body.description || "").trim(),
      discountType: ["PERCENT", "FLAT", "FREE_SHIPPING"].includes(
        body.discountType
      )
        ? body.discountType
        : "PERCENT",
      discountValue: Math.max(0, Math.trunc(Number(body.discountValue || 0))),
      minOrderAmount: Math.max(0, Math.trunc(Number(body.minOrderAmount || 0))),
      maxDiscount:
        body.maxDiscount === "" ||
        body.maxDiscount === null ||
        body.maxDiscount === undefined
          ? null
          : Math.max(0, Math.trunc(Number(body.maxDiscount))),
      appliesTo: body.appliesTo || "ALL",
      usageLimit:
        body.usageLimit === "" ||
        body.usageLimit === null ||
        body.usageLimit === undefined
          ? null
          : Math.max(1, Math.trunc(Number(body.usageLimit))),
      startsAt: String(body.startsAt).slice(0, 10),
      endsAt: String(body.endsAt).slice(0, 10),
      isActive: body.isActive !== false,
      showBanner: Boolean(body.showBanner),
      bannerText: String(body.bannerText || "").trim(),
    });

    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "OFFER_CREATE",
      entityType: "OFFER",
      summary: `Created offer ${created.code} — ${created.title}.`,
    });

    return NextResponse.json({ offer: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create offer." },
      { status: 400 }
    );
  }
}
