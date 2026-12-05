import { NextResponse } from "next/server";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import {
  appendAuditLog,
  findAdminByEmailWithPassword,
  touchAdminLastLogin,
} from "@/lib/store";
import { getDbMode } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter both email and password." },
        { status: 400 }
      );
    }

    const user = await findAdminByEmailWithPassword(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        {
          error:
            "This admin account has been suspended. Please contact the Super Admin.",
        },
        { status: 403 }
      );
    }

    await setSessionCookie({ id: user.id, email: user.email }, req);
    await touchAdminLastLogin(user.id);
    await appendAuditLog({
      actorEmail: user.email,
      actorRole: user.role,
      action: "LOGIN",
      entityType: "AUTH",
      summary: `${user.name} signed in to VIRUPPAM Admin.`,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...safeUser } = user;
    return NextResponse.json({ user: safeUser, dbMode: getDbMode() });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Login error: ${err.message}`
            : "Unable to sign in right now.",
      },
      { status: 500 }
    );
  }
}
