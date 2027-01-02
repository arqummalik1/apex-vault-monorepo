import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  DEMO_COOKIE,
  getSupabaseAnonKey,
  getSupabaseUrl,
  isAdminEmail,
  isDemoModeAllowed,
  isSupabaseConfigured,
} from "@/lib/admin";

const PUBLIC_PATHS = ["/login", "/auth/callback", "/api/admin/login-check"];

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function copySessionCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) to.headers.set(header, value);
  }
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let supabaseResponse = NextResponse.next({ request });

  if (isDemoModeAllowed()) {
    const demo = request.cookies.get(DEMO_COOKIE)?.value === "1";
    if (!demo && !isPublicPath(pathname) && pathname !== "/") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Admin session required." }, { status: 401 });
      }
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    if (!demo && pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    if (demo && pathname === "/login") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value),
        );
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  const signedInAdmin = Boolean(data?.claims) && isAdminEmail(email);

  if (data?.claims && !isAdminEmail(email)) {
    await supabase.auth.signOut();
    if (pathname.startsWith("/api/")) {
      const forbidden = NextResponse.json(
        { error: "Access denied. This console is restricted to authorized administrators." },
        { status: 403 },
      );
      copySessionCookies(supabaseResponse, forbidden);
      return forbidden;
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("error", "allowlist");
    const redirect = NextResponse.redirect(url);
    copySessionCookies(supabaseResponse, redirect);
    return redirect;
  }

  if (!signedInAdmin && !isPublicPath(pathname)) {
    if (pathname.startsWith("/api/")) {
      const unauthorized = NextResponse.json({ error: "Admin session required." }, { status: 401 });
      copySessionCookies(supabaseResponse, unauthorized);
      return unauthorized;
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    copySessionCookies(supabaseResponse, redirect);
    return redirect;
  }

  if (signedInAdmin && pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    const redirect = NextResponse.redirect(url);
    copySessionCookies(supabaseResponse, redirect);
    return redirect;
  }

  return supabaseResponse;
}
