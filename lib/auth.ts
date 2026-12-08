import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, withDbRetry } from "@/drizzle";
import { users, type UserRole } from "@/drizzle/schema";
import { createClient } from "@/utils/supabase/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-token";

export interface SessionUser {
  id: number;
  username: string;
  role: UserRole;
  authSource: "supabase" | "legacy-sync";
}

export function toSyntheticEmail(username: string): string {
  const sanitized = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "");
  return `${sanitized || "user"}@timberise.upj.ac.id`;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyStoredPassword(
  plainPassword: string,
  storedHash: string
): boolean {
  if (!storedHash) return false;

  if (storedHash.startsWith("scrypt$")) {
    const parts = storedHash.split("$");
    if (parts.length !== 3) return false;
    const [, salt, originalHex] = parts;
    const derived = crypto.scryptSync(plainPassword, salt, 64);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  }

  // Legacy PHP accounts in public.users use 32-char lowercase MD5 hashes.
  if (/^[a-f0-9]{32}$/i.test(storedHash)) {
    const md5 = crypto.createHash("md5").update(plainPassword).digest("hex");
    return md5.toLowerCase() === storedHash.toLowerCase();
  }

  return false;
}

export async function setFallbackSessionCookie(
  username: string,
  role: UserRole
) {
  const cookieStore = await cookies();
  const token = await signSessionToken(username, role);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearFallbackSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

function normalizeRole(rawRole: string | null | undefined): UserRole {
  if (rawRole === "admin" || rawRole === "mitra" || rawRole === "user") {
    return rawRole;
  }
  return "user";
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const hasSupabaseCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!hasSupabaseCookie && !rawCookie) {
    return null;
  }

  let resolvedUsername: string | null = null;
  let authSource: "supabase" | "legacy-sync" = "supabase";

  if (hasSupabaseCookie) {
    const supabase = createClient(cookieStore);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const metaUsername =
          typeof user.user_metadata?.username === "string"
            ? user.user_metadata.username.trim()
            : "";
        resolvedUsername =
          metaUsername || (user.email ? user.email.split("@")[0] : null);
      }
    } catch {
      // Continue to check signed fallback session cookie.
    }
  }

  if (!resolvedUsername && rawCookie) {
    const verified = await verifySessionToken(rawCookie);
    if (verified) {
      resolvedUsername = verified.username;
      authSource = "legacy-sync";
    }
  }

  if (!resolvedUsername) {
    return null;
  }

  try {
    const [dbUser] = await withDbRetry(() =>
      db
        .select({
          id: users.id,
          username: users.username,
          role: users.role,
        })
        .from(users)
        .where(eq(users.username, resolvedUsername))
        .limit(1)
    );

    if (!dbUser) {
      return null;
    }

    return {
      id: dbUser.id,
      username: dbUser.username,
      role: normalizeRole(dbUser.role),
      authSource,
    };
  } catch {
    // If DB is unreachable while fallback cookie exists, fall back cleanly on signed cookie claims.
    const verified = await verifySessionToken(rawCookie);
    if (verified && verified.username === resolvedUsername) {
      return {
        id: 0,
        username: verified.username,
        role: normalizeRole(verified.role),
        authSource,
      };
    }
    return null;
  }
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "admin") redirect("/admin");
    if (user.role === "mitra") redirect("/mitra");
    redirect("/");
  }
  return user;
}
