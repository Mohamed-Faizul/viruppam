import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { PRODUCTS } from "@/data/products";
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
    const productName = String(body.productName).trim();
    const label = String(body.variantLabel).trim();
    const lowerName = productName.toLowerCase();
    const defaultSlug = lowerName.includes("kavigai")
      ? "kavigai-wood-pressed-groundnut-oil"
      : lowerName.includes("natrinai")
        ? `natrinai-${category}-oil`
        : `cold-pressed-${category}-oil`;
    const categoryImage: Record<string, string> = {
      groundnut: "/images/viruppam-groundnut-1l-front.webp",
      sesame: "/images/viruppam-sesame-1l-front.webp",
      coconut: "/images/viruppam-coconut-1l-front.webp",
    };
    let image = String(body.image || "").trim();
    if (!image && lowerName.includes("kavigai")) {
      image = label === "500 ml" ? "/images/kavigai-groundnut-500ml-front.webp" : label === "1 L" ? "/images/kavigai-groundnut-1l-front.webp" : label === "5 L" ? "/images/kavigai-groundnut-5l-front.webp" : "/images/kavigai-groundnut-15kg-label.webp";
    } else if (!image && lowerName.includes("natrinai")) {
      image = category === "groundnut"
        ? label === "1 L" ? "/images/brand-natrinai.webp" : "/images/natrinai-groundnut-500ml-front.webp"
        : `/images/natrinai-${category}-${label === "1 L" ? "1l" : "500ml"}-front.webp`;
    } else if (!image) {
      const product = PRODUCTS.find((p) => p.category === category && !p.slug.startsWith("wood-pressed-"));
      image = product?.variants.find((v) => v.label === label)?.image || product?.image || categoryImage[category];
    }

    const created = await createStockItem(
      {
        sku: String(body.sku),
        productSlug: body.productSlug || defaultSlug,
        productName,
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
        image,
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
