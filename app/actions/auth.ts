"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, withDbRetry } from "@/drizzle";
import { users, type UserRole } from "@/drizzle/schema";
import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import {
  clearFallbackSessionCookie,
  hashPassword,
  setFallbackSessionCookie,
  toSyntheticEmail,
  verifyStoredPassword,
} from "@/lib/auth";

export interface AuthFormState {
  error?: string;
  success?: string;
}

function getSafeNextPath(nextRaw: FormDataEntryValue | null, role: UserRole): string {
  const nextStr = typeof nextRaw === "string" ? nextRaw.trim() : "";
  if (
    nextStr.startsWith("/") &&
    !nextStr.startsWith("//") &&
    !nextStr.startsWith("/login") &&
    !nextStr.startsWith("/register")
  ) {
    if (nextStr.startsWith("/admin") && role !== "admin") return "/";
    if (nextStr.startsWith("/mitra") && role !== "mitra") return "/";
    return nextStr;
  }
  if (role === "admin") return "/admin";
  if (role === "mitra") return "/mitra";
  return "/";
}

function normalizeRole(raw: string | null | undefined): UserRole {
  if (raw === "admin" || raw === "mitra" || raw === "user") return raw;
  return "user";
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextRaw = formData.get("next");

  if (!identifier || !password) {
    return { error: "Masukkan username/email dan password Anda." };
  }

  const isEmail = identifier.includes("@");

  // Fast path for username logins (including legacy MD5 accounts like tokokayu/admin)
  if (!isEmail) {
    try {
      const [dbUser] = await withDbRetry(() =>
        db
          .select()
          .from(users)
          .where(eq(users.username, identifier))
          .limit(1)
      );

      if (dbUser && verifyStoredPassword(password, dbUser.password)) {
        const role = normalizeRole(dbUser.role);
        await setFallbackSessionCookie(dbUser.username, role);
        revalidatePath("/", "layout");
        redirect(getSafeNextPath(nextRaw, role));
      }
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        String((err as { digest?: unknown }).digest ?? "").startsWith(
          "NEXT_REDIRECT"
        )
      ) {
        throw err;
      }
      console.error("[auth] Username login DB lookup failed:", err);
      return {
        error:
          "Koneksi ke database PostgreSQL gagal. Silakan coba lagi beberapa saat.",
      };
    }
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const emailCandidate = isEmail
    ? identifier.toLowerCase()
    : toSyntheticEmail(identifier);

  // 2. Try native Supabase Auth (for email logins or Supabase Auth password updates).
  const { data: authData } = await supabase.auth.signInWithPassword({
    email: emailCandidate,
    password,
  });

  if (authData?.user) {
    const metaUsername =
      typeof authData.user.user_metadata?.username === "string"
        ? authData.user.user_metadata.username.trim()
        : "";
    const lookupUsername =
      metaUsername || (isEmail ? emailCandidate.split("@")[0] : identifier);

    let role: UserRole = "user";
    let finalUsername = lookupUsername;

    try {
      const [dbUser] = await withDbRetry(() =>
        db
          .select({ username: users.username, role: users.role })
          .from(users)
          .where(eq(users.username, lookupUsername))
          .limit(1)
      );

      if (dbUser) {
        role = normalizeRole(dbUser.role);
        finalUsername = dbUser.username;
      } else {
        await withDbRetry(() =>
          db.insert(users).values({
            username: lookupUsername,
            password: hashPassword(password),
            role: "user",
          })
        );
      }
    } catch (err) {
      console.error("[auth] Post-Supabase login DB sync failed:", err);
      return {
        error:
          "Koneksi ke database PostgreSQL gagal. Silakan coba lagi beberapa saat.",
      };
    }

    await setFallbackSessionCookie(finalUsername, role);
    revalidatePath("/", "layout");
    redirect(getSafeNextPath(nextRaw, role));
  }

  // 3. Fallback check if email prefix matches a legacy public.users record.
  if (isEmail) {
    const lookupName = identifier.split("@")[0];
    try {
      const [dbUser] = await withDbRetry(() =>
        db
          .select()
          .from(users)
          .where(eq(users.username, lookupName))
          .limit(1)
      );

      if (dbUser && verifyStoredPassword(password, dbUser.password)) {
        const role = normalizeRole(dbUser.role);
        await setFallbackSessionCookie(dbUser.username, role);
        revalidatePath("/", "layout");
        redirect(getSafeNextPath(nextRaw, role));
      }
    } catch (err) {
      if (
        err &&
        typeof err === "object" &&
        "digest" in err &&
        String((err as { digest?: unknown }).digest ?? "").startsWith(
          "NEXT_REDIRECT"
        )
      ) {
        throw err;
      }
      console.error("[auth] Email-prefix login DB lookup failed:", err);
      return {
        error:
          "Koneksi ke database PostgreSQL gagal. Silakan coba lagi beberapa saat.",
      };
    }
  }

  return {
    error:
      "Username atau password tidak sesuai. Periksa kembali kredensial Anda.",
  };
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const username = String(formData.get("username") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const rawRole = String(formData.get("role") ?? "user");
  const role: UserRole = rawRole === "mitra" ? "mitra" : "user";

  if (!username || username.length < 3 || username.length > 50) {
    return { error: "Username harus terdiri dari 3 hingga 50 karakter." };
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
    return {
      error:
        "Username hanya boleh berisi huruf, angka, titik (.), garis bawah (_), atau tanda hubung (-).",
    };
  }

  if (!email || !email.includes("@")) {
    return { error: "Masukkan alamat email yang valid." };
  }

  if (password.length < 6) {
    return { error: "Password minimal harus 6 karakter." };
  }

  try {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existing) {
      return {
        error: "Username sudah terdaftar. Gunakan username lain atau masuk ke akun Anda.",
      };
    }
  } catch {
    return {
      error:
        "Koneksi ke database PostgreSQL gagal. Pastikan DATABASE_URL pada file .env sudah diisi password Supabase yang benar.",
    };
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username,
      },
    },
  });

  if (signUpError) {
    return {
      error: `Pendaftaran Supabase Auth gagal: ${signUpError.message}`,
    };
  }

  try {
    await db.insert(users).values({
      username,
      password: hashPassword(password),
      role,
    });
  } catch {
    return {
      error: "Akun gagal disimpan ke tabel pengguna. Silakan coba lagi.",
    };
  }

  if (signUpData.session) {
    await setFallbackSessionCookie(username, role);
    revalidatePath("/", "layout");
    redirect(role === "mitra" ? "/mitra" : "/");
  }

  return {
    success:
      "Akun berhasil didaftarkan. Periksa kotak masuk email untuk verifikasi, lalu masuk di halaman Login.",
  };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  await supabase.auth.signOut();
  await clearFallbackSessionCookie();
  revalidatePath("/", "layout");
  redirect("/login");
}
