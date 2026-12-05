import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  appendAuditLog,
  createStockItem,
  listStockItems,
  listStockLogs,
} from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("stock");
  if (error) return error;
  try {
    const [items, logs] = await Promise.all([
      listStockItems(),
      listStockLogs(40),
    ]);
    return NextResponse.json({ items, logs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load stock." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { user, error } = await requireAdmin("stock");
  if (error) return error;
  try {
    const body = await req.json();
    if (!body.sku || !body.productName || !body.variantLabel) {
      return NextResponse.json(
        { error: "SKU, product name and pack size are required." },
        { status: 400 }
      );
    }
    const category = ["groundnut", "sesame", "coconut"].includes(body.category)
      ? body.category
      : "groundnut";
    const method =
      body.method === "WOOD_PRESSED" ? "WOOD_PRESSED" : "COLD_PRESSED";
    const imageMap: Record<string, string> = {
      groundnut: "/images/oil-groundnut.webp",
      sesame: "/images/oil-sesame.webp",
      coconut: "/images/oil-coconut.webp",
    };

    const created = await createStockItem(
      {
        sku: String(body.sku),
        productSlug:
          body.productSlug ||
          `${method === "WOOD_PRESSED" ? "wood" : "cold"}-pressed-${category}-oil`,
        productName: String(body.productName).trim(),
        tamilName: String(body.tamilName || "").trim(),
        category,
        method,
        variantLabel: String(body.variantLabel).trim(),
        litresPerUnit: Math.max(0.1, Number(body.litresPerUnit || 1)),
        price: Math.max(1, Math.trunc(Number(body.price || 100))),
        mrp: Math.max(
          Math.trunc(Number(body.price || 100)),
          Math.trunc(Number(body.mrp || body.price || 100))
        ),
        stockQty: Math.max(0, Math.trunc(Number(body.stockQty || 0))),
        lowStockThreshold: Math.max(
          0,
          Math.trunc(Number(body.lowStockThreshold || 12))
        ),
        batchCode: String(body.batchCode || "").trim(),
        packedDate: String(
          body.packedDate || new Date().toISOString().slice(0, 10)
        ),
        isActive: body.isActive !== false,
        image: imageMap[category],
      },
      user.email
    );

    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "STOCK_CREATE",
      entityType: "STOCK",
      summary: `Added SKU ${created.sku} — ${created.productName} (${created.variantLabel}) · Qty ${created.stockQty}.`,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create SKU." },
      { status: 400 }
    );
  }
}
