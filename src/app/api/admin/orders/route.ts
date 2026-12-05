import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  appendAuditLog,
  createOrder,
  listOrders,
  listStockItems,
} from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("orders");
  if (error) return error;
  try {
    const [orders, stockItems] = await Promise.all([
      listOrders(),
      listStockItems(),
    ]);
    return NextResponse.json({ orders, stockItems });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load orders." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { user, error } = await requireAdmin("orders");
  if (error) return error;
  try {
    const body = await req.json();
    if (!body.customerName || !body.customerPhone || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Customer name, phone and at least one oil item are required." },
        { status: 400 }
      );
    }
    const order = await createOrder(
      {
        customerName: String(body.customerName),
        customerPhone: String(body.customerPhone),
        customerCity: String(body.customerCity || ""),
        channel: body.channel || "WHATSAPP",
        items: body.items.map((l: Record<string, unknown>) => ({
          sku: String(l.sku || ""),
          productName: String(l.productName || ""),
          variantLabel: String(l.variantLabel || ""),
          qty: Math.max(1, Math.trunc(Number(l.qty || 1))),
          unitPrice: Math.max(0, Math.trunc(Number(l.unitPrice || 0))),
          stockItemId: l.stockItemId ? String(l.stockItemId) : undefined,
        })),
        discount: Math.max(0, Math.trunc(Number(body.discount || 0))),
        offerCode: String(body.offerCode || ""),
        paymentStatus: body.paymentStatus || "PENDING",
        orderStatus: body.orderStatus || "NEW",
        notes: String(body.notes || ""),
        deductStock: body.deductStock !== false,
      },
      user.email
    );

    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "ORDER_CREATE",
      entityType: "ORDER",
      summary: `Logged order ${order.orderNumber} for ${order.customerName} (₹${order.totalAmount.toLocaleString("en-IN")}).`,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create order." },
      { status: 400 }
    );
  }
}
