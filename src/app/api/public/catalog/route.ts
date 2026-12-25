import { NextResponse } from "next/server";
import { listStockItems } from "@/lib/store";
import { getTiDBPool, isTiDBConfigured } from "@/lib/db";
import type { RowDataPacket } from "mysql2/promise";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let items: Array<{ productSlug: string; productName: string; tamilName: string; variantLabel: string; price: number; mrp: number; inStock: boolean; image: string }>;
    if (isTiDBConfigured()) {
      // Read only the public columns. Do not bootstrap admin users from a public request.
      const [rows] = await getTiDBPool().query<RowDataPacket[]>(
        "SELECT product_slug, product_name, tamil_name, variant_label, price, mrp, stock_qty, image FROM stock_items WHERE is_active = 1"
      );
      items = rows.map((row) => ({
        productSlug: String(row.product_slug), productName: String(row.product_name), tamilName: String(row.tamil_name || ""),
        variantLabel: String(row.variant_label), price: Number(row.price), mrp: Number(row.mrp),
        inStock: Number(row.stock_qty) > 0, image: String(row.image || ""),
      }));
    } else {
      const localItems = await listStockItems();
      items = localItems.filter((item) => item.isActive).map((item) => ({
        productSlug: item.productSlug, productName: item.productName, tamilName: item.tamilName,
        variantLabel: item.variantLabel, price: item.price, mrp: item.mrp,
        inStock: item.stockQty > 0, image: item.image,
      }));
    }
    return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ items: [] }, { status: 200, headers: { "Cache-Control": "no-store" } });
  }
}
