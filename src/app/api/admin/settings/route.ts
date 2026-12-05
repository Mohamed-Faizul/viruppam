import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isTiDBConfigured, testTiDBConnection } from "@/lib/db";
import {
  appendAuditLog,
  ensureTiDBReady,
  getSiteSettings,
  listAuditLogs,
  saveSiteSettings,
} from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("settings");
  if (error) return error;
  const [settings, dbHealth, auditLogs] = await Promise.all([
    getSiteSettings(),
    testTiDBConnection(),
    listAuditLogs(60),
  ]);
  return NextResponse.json({ settings, dbHealth, auditLogs });
}

export async function PATCH(req: Request) {
  const { user, error } = await requireAdmin("settings");
  if (error) return error;
  try {
    const body = await req.json();
    const updated = await saveSiteSettings({
      ...(body.announcement !== undefined && { announcement: String(body.announcement) }),
      ...(body.phone !== undefined && { phone: String(body.phone) }),
      ...(body.whatsappNumber !== undefined && { whatsappNumber: String(body.whatsappNumber) }),
      ...(body.email !== undefined && { email: String(body.email) }),
      ...(body.hours !== undefined && { hours: String(body.hours) }),
      ...(body.officeAddress !== undefined && { officeAddress: String(body.officeAddress) }),
      ...(body.millAddress !== undefined && { millAddress: String(body.millAddress) }),
      ...(body.freeShippingAbove !== undefined && { freeShippingAbove: String(body.freeShippingAbove) }),
      ...(body.nextPressingDay !== undefined && { nextPressingDay: String(body.nextPressingDay) }),
    });
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "SETTINGS_UPDATE",
      entityType: "SETTINGS",
      summary: "Updated storefront contact & announcement settings.",
    });
    return NextResponse.json({ settings: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Save failed." },
      { status: 400 }
    );
  }
}

export async function POST(req: Request) {
  const { user, error } = await requireAdmin("settings");
  if (error) return error;
  const body = (await req.json().catch(() => ({}))) as { action?: string };

  if (body.action === "seed" && isTiDBConfigured()) {
    try {
      await ensureTiDBReady(true);
      await appendAuditLog({
        actorEmail: user.email,
        actorRole: user.role,
        action: "DB_SEED",
        entityType: "SYSTEM",
        summary: "Verified TiDB schema & seeded missing default records.",
      });
      const dbHealth = await testTiDBConnection();
      return NextResponse.json({ ok: true, dbHealth, message: "TiDB schema verified & default rows seeded." });
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : "Seed failed." },
        { status: 500 }
      );
    }
  }

  const dbHealth = await testTiDBConnection();
  return NextResponse.json({ ok: dbHealth.ok, dbHealth });
}
