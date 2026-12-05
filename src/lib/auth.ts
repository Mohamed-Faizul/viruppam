import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminPermission, AdminUserPublic } from "./admin-types";
import { hasPermission } from "./admin-types";
import { findAdminById } from "./store";

export const SESSION_COOKIE_NAME = "viruppam_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    "viruppam-local-dev-fallback-secret-rotate-in-vercel-env"
  );
}

/** Hash password with scrypt + 16-byte random salt */
export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/** Verify password using constant-time comparison */
export function verifyPassword(
  plainPassword: string,
  storedHash: string
): boolean {
  if (!storedHash || !storedHash.startsWith("scrypt$")) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expected = Buffer.from(hexHash, "hex");
  const actual = crypto.scryptSync(plainPassword, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

interface SessionPayload {
  uid: string;
  email: string;
  exp: number;
}

export function createSessionToken(user: {
  id: string;
  email: string;
}): string {
  const payload: SessionPayload = {
    uid: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.uid || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(
  user: { id: string; email: string },
  req?: Request
): Promise<void> {
  const token = createSessionToken(user);
  const cookieStore = await cookies();
  const forwardedProto = req?.headers.get("x-forwarded-proto") || "";
  const host = req?.headers.get("host") || "";
  const isHttps =
    forwardedProto.includes("https") ||
    req?.url?.startsWith("https://") ||
    process.env.VERCEL === "1" ||
    process.env.FORCE_SECURE_COOKIE === "true";
  const isEmbeddedPreview = isHttps && host.endsWith(".e2b.app");

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: isEmbeddedPreview ? "none" : "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(req?: Request): Promise<void> {
  const cookieStore = await cookies();
  const forwardedProto = req?.headers.get("x-forwarded-proto") || "";
  const host = req?.headers.get("host") || "";
  const isHttps =
    forwardedProto.includes("https") ||
    req?.url?.startsWith("https://") ||
    process.env.VERCEL === "1";
  const isEmbeddedPreview = isHttps && host.endsWith(".e2b.app");

  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: isEmbeddedPreview ? "none" : "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<AdminUserPublic | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = verifySessionToken(token);
    if (!payload) return null;
    const user = await findAdminById(payload.uid);
    if (!user || user.status !== "ACTIVE") return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireAdmin(
  permission?: AdminPermission
): Promise<
  | { user: AdminUserPublic; error: null }
  | { user: null; error: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Unauthorized. Please sign in to the admin panel." },
        { status: 401 }
      ),
    };
  }
  if (permission && !hasPermission(user, permission)) {
    return {
      user: null,
      error: NextResponse.json(
        {
          error: `Access denied. Your role does not include '${permission}' permission.`,
        },
        { status: 403 }
      ),
    };
  }
  return { user, error: null };
}
