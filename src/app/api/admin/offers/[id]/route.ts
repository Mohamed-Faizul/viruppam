import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, deleteOffer, updateOffer } from "@/lib/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("offers");
  if (error) return error;
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateOffer(id, {
      ...(body.title !== undefined && { title: String(body.title).trim() }),
      ...(body.code !== undefined && { code: String(body.code).trim().toUpperCase() }),
      ...(body.description !== undefined && { description: String(body.description).trim() }),
      ...(body.discountType !== undefined && { discountType: body.discountType }),
      ...(body.discountValue !== undefined && { discountValue: Math.max(0, Math.trunc(Number(body.discountValue))) }),
      ...(body.minOrderAmount !== undefined && { minOrderAmount: Math.max(0, Math.trunc(Number(body.minOrderAmount))) }),
      ...(body.maxDiscount !== undefined && {
        maxDiscount: body.maxDiscount === "" || body.maxDiscount === null ? null : Math.max(0, Math.trunc(Number(body.maxDiscount))),
      }),
      ...(body.appliesTo !== undefined && { appliesTo: body.appliesTo }),
      ...(body.usageLimit !== undefined && {
        usageLimit: body.usageLimit === "" || body.usageLimit === null ? null : Math.max(1, Math.trunc(Number(body.usageLimit))),
      }),
      ...(body.startsAt !== undefined && { startsAt: String(body.startsAt).slice(0, 10) }),
      ...(body.endsAt !== undefined && { endsAt: String(body.endsAt).slice(0, 10) }),
      ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
      ...(body.showBanner !== undefined && { showBanner: Boolean(body.showBanner) }),
      ...(body.bannerText !== undefined && { bannerText: String(body.bannerText).trim() }),
    });
    if (!updated) {
      return NextResponse.json({ error: "Offer not found." }, { status: 404 });
    }
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "OFFER_UPDATE",
      entityType: "OFFER",
      summary: `Updated offer ${updated.code} (active: ${updated.isActive ? "yes" : "no"}, banner: ${updated.showBanner ? "live" : "off"}).`,
    });
    return NextResponse.json({ offer: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update offer." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("offers");
  if (error) return error;
  try {
    const { id } = await context.params;
    const ok = await deleteOffer(id);
    if (!ok) {
      return NextResponse.json({ error: "Offer not found." }, { status: 404 });
    }
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "OFFER_DELETE",
      entityType: "OFFER",
      summary: `Deleted offer ID ${id}.`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed." },
      { status: 500 }
    );
  }
}
