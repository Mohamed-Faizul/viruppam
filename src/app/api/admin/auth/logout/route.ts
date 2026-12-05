import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser } from "@/lib/auth";
import { appendAuditLog } from "@/lib/store";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (user) {
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "LOGOUT",
      entityType: "AUTH",
      summary: `${user.name} signed out.`,
    }).catch(() => {});
  }
  await clearSessionCookie(req);
  return NextResponse.json({ ok: true });
}
