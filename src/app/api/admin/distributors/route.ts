import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  appendAuditLog,
  listDistributors,
  updateDistributorEnquiry,
} from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("distributors");
  if (error) return error;
  const enquiries = await listDistributors();
  return NextResponse.json({ enquiries });
}

export async function PATCH(req: Request) {
  const { user, error } = await requireAdmin("distributors");
  if (error) return error;
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Missing enquiry ID." }, { status: 400 });
    }
    const updated = await updateDistributorEnquiry(String(body.id), {
      status: body.status,
      internalNotes:
        body.internalNotes !== undefined ? String(body.internalNotes) : undefined,
    });
    if (!updated) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "DISTRIBUTOR_UPDATE",
      entityType: "DISTRIBUTOR",
      summary: `Updated lead ${updated.businessName || updated.name} (${updated.city}) → ${updated.status}.`,
    });
    return NextResponse.json({ enquiry: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 400 }
    );
  }
}
