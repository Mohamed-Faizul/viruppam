import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { appendAuditLog, createBatch, listBatches } from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("batches");
  if (error) return error;
  try {
    const batches = await listBatches();
    return NextResponse.json({ batches });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load batches." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const { user, error } = await requireAdmin("batches");
  if (error) return error;
  try {
    const body = await req.json();
    if (!body.batchCode || !body.pressedDate) {
      return NextResponse.json(
        { error: "Batch code and pressing date are required." },
        { status: 400 }
      );
    }
    const batch = await createBatch({
      batchCode: String(body.batchCode),
      oilCategory: ["groundnut", "sesame", "coconut"].includes(body.oilCategory)
        ? body.oilCategory
        : "groundnut",
      method: body.method === "WOOD_PRESSED" ? "WOOD_PRESSED" : "COLD_PRESSED",
      seedOrigin: String(body.seedOrigin || "Vaigai Dam farms, Theni").trim(),
      rawSeedKg: Math.max(0, Number(body.rawSeedKg || 0)),
      oilYieldLitres: Math.max(0, Number(body.oilYieldLitres || 0)),
      pressTempC: Math.max(20, Math.min(80, Number(body.pressTempC || 38))),
      stage: body.stage || "PRESSING",
      pressedDate: String(body.pressedDate).slice(0, 10),
      operatorName: String(body.operatorName || "").trim(),
      notes: String(body.notes || "").trim(),
    });

    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "BATCH_CREATE",
      entityType: "BATCH",
      summary: `Logged pressing batch ${batch.batchCode} (${batch.oilYieldLitres} L @ ${batch.pressTempC}°C).`,
    });

    return NextResponse.json({ batch }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create batch." },
      { status: 400 }
    );
  }
}
