import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, deleteOrder, updateOrder } from "@/lib/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("orders");
  if (error) return error;
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateOrder(id, {
      orderStatus: body.orderStatus,
      paymentStatus: body.paymentStatus,
      notes: body.notes !== undefined ? String(body.notes) : undefined,
    });
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "ORDER_UPDATE",
      entityType: "ORDER",
      summary: `Updated ${updated.orderNumber}: status ${updated.orderStatus}, payment ${updated.paymentStatus}.`,
    });
    return NextResponse.json({ order: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("orders");
  if (error) return error;
  const { id } = await context.params;
  const ok = await deleteOrder(id);
  if (!ok) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  await appendAuditLog({
    actorEmail: user.email,
    actorRole: user.role,
    action: "ORDER_DELETE",
    entityType: "ORDER",
    summary: `Deleted order ID ${id}.`,
  });
  return NextResponse.json({ ok: true });
}
