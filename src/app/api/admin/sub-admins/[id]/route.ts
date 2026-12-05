import { NextResponse } from "next/server";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { ROLE_META, type AdminPermission, type AdminRole } from "@/lib/admin-types";
import {
  appendAuditLog,
  deleteAdminUser,
  findAdminById,
  updateAdminUser,
} from "@/lib/store";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireAdmin("sub_admins");
  if (error) return error;

  try {
    const { id } = await context.params;
    const target = await findAdminById(id);
    if (!target) {
      return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
    }

    const body = await req.json();

    if (target.id === user.id && (body.status === "SUSPENDED" || (body.role && body.role !== "SUPER_ADMIN"))) {
      return NextResponse.json(
        { error: "You cannot suspend or demote your own Super Admin account." },
        { status: 400 }
      );
    }

    const patch: {
      name?: string;
      phone?: string;
      role?: AdminRole;
      permissions?: AdminPermission[];
      status?: "ACTIVE" | "SUSPENDED";
      passwordHash?: string;
    } = {};

    if (body.name !== undefined) patch.name = String(body.name);
    if (body.phone !== undefined) patch.phone = String(body.phone);
    if (body.role !== undefined && body.role in ROLE_META) patch.role = body.role;
    if (Array.isArray(body.permissions)) {
      patch.permissions = Array.from(new Set(["dashboard", ...body.permissions])) as AdminPermission[];
    }
    if (body.status === "ACTIVE" || body.status === "SUSPENDED") {
      patch.status = body.status;
    }
    if (body.newPassword && String(body.newPassword).trim().length > 0) {
      if (String(body.newPassword).length < 6) {
        return NextResponse.json(
          { error: "Reset password must be at least 6 characters." },
          { status: 400 }
        );
      }
      patch.passwordHash = hashPassword(String(body.newPassword));
    }

    const updated = await updateAdminUser(id, patch);
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "SUBADMIN_UPDATE",
      entityType: "ADMIN_USER",
      summary: `Updated sub-admin ${target.email} (${patch.status || patch.role || "details/password"}).`,
    });

    return NextResponse.json({ admin: updated });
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
  const { user, error } = await requireAdmin("sub_admins");
  if (error) return error;

  const { id } = await context.params;
  if (id === user.id) {
    return NextResponse.json(
      { error: "You cannot delete your own active account." },
      { status: 400 }
    );
  }
  const target = await findAdminById(id);
  if (!target) {
    return NextResponse.json({ error: "Admin not found." }, { status: 404 });
  }
  if (target.role === "SUPER_ADMIN" && user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Cannot delete a Super Admin account." },
      { status: 403 }
    );
  }

  await deleteAdminUser(id);
  await appendAuditLog({
    actorEmail: user.email,
    actorRole: user.role,
    action: "SUBADMIN_DELETE",
    entityType: "ADMIN_USER",
    summary: `Removed sub-admin ${target.name} (${target.email}).`,
  });
  return NextResponse.json({ ok: true });
}
