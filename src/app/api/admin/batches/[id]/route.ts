import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, deleteBatch, updateBatch } from "@/lib/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("batches");
  if (error) return error;
  try {
    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateBatch(id, {
      ...(body.stage !== undefined && { stage: body.stage }),
      ...(body.oilYieldLitres !== undefined && { oilYieldLitres: Number(body.oilYieldLitres) }),
      ...(body.rawSeedKg !== undefined && { rawSeedKg: Number(body.rawSeedKg) }),
      ...(body.pressTempC !== undefined && { pressTempC: Number(body.pressTempC) }),
      ...(body.operatorName !== undefined && { operatorName: String(body.operatorName) }),
      ...(body.notes !== undefined && { notes: String(body.notes) }),
    });
    if (!updated) {
      return NextResponse.json({ error: "Batch not found." }, { status: 404 });
    }
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "BATCH_UPDATE",
      entityType: "BATCH",
      summary: `Updated batch ${updated.batchCode} → stage ${updated.stage} (${updated.oilYieldLitres} L).`,
    });
    return NextResponse.json({ batch: updated });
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
  const { user, error } = await requireAdmin("batches");
  if (error) return error;
  const { id } = await context.params;
  const ok = await deleteBatch(id);
  if (!ok) return NextResponse.json({ error: "Batch not found." }, { status: 404 });
  await appendAuditLog({
    actorEmail: user.email,
    actorRole: user.role,
    action: "BATCH_DELETE",
    entityType: "BATCH",
    summary: `Deleted pressing batch ID ${id}.`,
  });
  return NextResponse.json({ ok: true });
}
