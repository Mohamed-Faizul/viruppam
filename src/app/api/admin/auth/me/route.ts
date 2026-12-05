import { NextResponse } from "next/server";
import {
  getSessionUser,
  hashPassword,
  requireAdmin,
  verifyPassword,
} from "@/lib/auth";
import { getDbMode } from "@/lib/db";
import {
  appendAuditLog,
  findAdminByEmailWithPassword,
  updateAdminUser,
} from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { user: null, dbMode: getDbMode() },
      { status: 401 }
    );
  }
  return NextResponse.json({ user, dbMode: getDbMode() });
}

/** Change currently signed-in admin's own password */
export async function PATCH(req: Request) {
  const { user, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = (await req.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const record = await findAdminByEmailWithPassword(user.email);
    if (!record || !verifyPassword(currentPassword, record.passwordHash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    await updateAdminUser(user.id, { passwordHash: hashPassword(newPassword) });
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "PASSWORD_CHANGE",
      entityType: "AUTH",
      summary: `${user.email} updated their account password.`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Password update failed." },
      { status: 500 }
    );
  }
}
