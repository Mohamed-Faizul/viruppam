import { NextResponse } from "next/server";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { ROLE_META, type AdminPermission, type AdminRole } from "@/lib/admin-types";
import {
  appendAuditLog,
  createAdminUser,
  listAdminUsers,
} from "@/lib/store";

export async function GET() {
  const { error } = await requireAdmin("sub_admins");
  if (error) return error;
  const admins = await listAdminUsers();
  return NextResponse.json({ admins });
}

export async function POST(req: Request) {
  const { user, error } = await requireAdmin("sub_admins");
  if (error) return error;
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();
    const role: AdminRole =
      body.role && body.role in ROLE_META ? body.role : "MANAGER";

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid name and email are required." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }
    if (role === "SUPER_ADMIN" && user.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only a Super Admin can create another Super Admin." },
        { status: 403 }
      );
    }

    const permissions: AdminPermission[] =
      Array.isArray(body.permissions) && body.permissions.length > 0
        ? Array.from(new Set(["dashboard", ...body.permissions])) as AdminPermission[]
        : [...ROLE_META[role].defaultPermissions];

    const created = await createAdminUser({
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      role,
      permissions,
    });

    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "SUBADMIN_CREATE",
      entityType: "ADMIN_USER",
      summary: `Created sub-admin ${created.name} (${created.email}) as ${created.role}.`,
    });

    return NextResponse.json({ admin: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create sub-admin." },
      { status: 400 }
    );
  }
}
