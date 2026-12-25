import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  appendAuditLog,
  deleteStockItem,
  updateStockItem,
} from "@/lib/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("stock");
  if (error) return error;
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateStockItem(
      id,
      {
        productName: body.productName !== undefined ? String(body.productName) : undefined,
        tamilName: body.tamilName !== undefined ? String(body.tamilName) : undefined,
        productSlug: body.productSlug !== undefined ? String(body.productSlug) : undefined,
        category: body.category !== undefined ? body.category : undefined,
        method: body.method !== undefined ? body.method : undefined,
        variantLabel: body.variantLabel !== undefined ? String(body.variantLabel) : undefined,
        litresPerUnit: body.litresPerUnit !== undefined ? Number(body.litresPerUnit) : undefined,
        image: body.image !== undefined ? String(body.image) : undefined,
        price: body.price !== undefined ? Number(body.price) : undefined,
        mrp: body.mrp !== undefined ? Number(body.mrp) : undefined,
        stockQty:
          body.stockQty !== undefined ? Number(body.stockQty) : undefined,
        delta: body.delta !== undefined ? Number(body.delta) : undefined,
        lowStockThreshold:
          body.lowStockThreshold !== undefined
            ? Number(body.lowStockThreshold)
            : undefined,
        batchCode:
          body.batchCode !== undefined ? String(body.batchCode) : undefined,
        packedDate:
          body.packedDate !== undefined ? String(body.packedDate) : undefined,
        isActive:
          body.isActive !== undefined ? Boolean(body.isActive) : undefined,
        reason: body.reason !== undefined ? String(body.reason) : undefined,
      },
      user.email
    );

    if (!updated) {
      return NextResponse.json({ error: "SKU not found." }, { status: 404 });
    }

    const detail =
      body.delta !== undefined
        ? `${Number(body.delta) > 0 ? "+" : ""}${body.delta} units (now ${updated.stockQty})`
        : `Qty ${updated.stockQty} · ₹${updated.price}`;

    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "STOCK_UPDATE",
      entityType: "STOCK",
      summary: `Updated ${updated.sku}: ${detail}.`,
    });

    return NextResponse.json({ item: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update SKU." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("stock");
  if (error) return error;
  try {
    const { id } = await context.params;
    const ok = await deleteStockItem(id);
    if (!ok) {
      return NextResponse.json({ error: "SKU not found." }, { status: 404 });
    }
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "STOCK_DELETE",
      entityType: "STOCK",
      summary: `Deleted stock SKU ID ${id}.`,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed." },
      { status: 500 }
    );
  }
}
