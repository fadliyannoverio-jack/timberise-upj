import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/session-token";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const PROTECTED_PREFIXES = ["/admin", "/mitra", "/dompet", "/pesanan-saya", "/checkout"];

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requiresAuth = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));

  const fallbackCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const fallbackSession = fallbackCookie
    ? await verifySessionToken(fallbackCookie)
    : null;

  // Fast path: skip Supabase Auth round-trip when the visitor has no Supabase auth cookie.
  if (!hasSupabaseCookie) {
    if (requiresAuth && !fallbackSession) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (fallbackSession) {
      const role = fallbackSession.role;
      if (pathname.startsWith("/admin") && role !== "admin") {
        const target = request.nextUrl.clone();
        target.pathname = role === "mitra" ? "/mitra" : "/";
        return NextResponse.redirect(target);
      }
      if (pathname.startsWith("/mitra") && role !== "mitra") {
        const target = request.nextUrl.clone();
        target.pathname = role === "admin" ? "/admin" : "/";
        return NextResponse.redirect(target);
      }
      if (pathname.startsWith("/dompet") && role !== "admin" && role !== "mitra") {
        const target = request.nextUrl.clone();
        target.pathname = "/";
        return NextResponse.redirect(target);
      }
    }

    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value)
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  const isAuthenticated = Boolean(claims) || Boolean(fallbackSession);

  if (requiresAuth && !isAuthenticated) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Enforce role gate in proxy when fallback/supabase username is available.
  if (
    isAuthenticated &&
    (pathname.startsWith("/admin") ||
      pathname.startsWith("/mitra") ||
      pathname.startsWith("/dompet"))
  ) {
    let role: string | null = fallbackSession?.role ?? null;

    if (!role && claims) {
      const meta = claims.user_metadata as Record<string, unknown> | undefined;
      const rawUsername =
        typeof meta?.username === "string"
          ? meta.username
          : typeof claims.email === "string"
            ? claims.email.split("@")[0]
            : null;

      if (rawUsername) {
        const { data: userRow } = await supabase
          .from("users")
          .select("role")
          .eq("username", rawUsername)
          .maybeSingle();
        role = userRow?.role ?? null;
      }
    }

    if (pathname.startsWith("/admin") && role && role !== "admin") {
      const target = request.nextUrl.clone();
      target.pathname = role === "mitra" ? "/mitra" : "/";
      return NextResponse.redirect(target);
    }

    if (pathname.startsWith("/mitra") && role && role !== "mitra") {
      const target = request.nextUrl.clone();
      target.pathname = role === "admin" ? "/admin" : "/";
      return NextResponse.redirect(target);
    }

    if (pathname.startsWith("/dompet") && role && role !== "admin" && role !== "mitra") {
      const target = request.nextUrl.clone();
      target.pathname = "/";
      return NextResponse.redirect(target);
    }
  }

  return supabaseResponse;
}
