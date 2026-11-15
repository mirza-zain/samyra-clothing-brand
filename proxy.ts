import { NextResponse, type NextRequest } from "next/server";

function loginRedirect(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = "";
  return NextResponse.redirect(url);
}

/**
 * Gate the admin area before any admin segment renders. The session cookie is
 * validated against Better Auth (which checks the database and role), so a
 * stale or forged cookie cannot receive the prerendered admin shell.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicAdminRoute =
    pathname.startsWith("/admin/login") || pathname.startsWith("/admin/setup");

  if (!pathname.startsWith("/admin") || isPublicAdminRoute) {
    return NextResponse.next();
  }

  const cookie = request.headers.get("cookie");
  if (!cookie) return loginRedirect(request);

  try {
    const response = await fetch(new URL("/api/auth/get-session", request.url), {
      headers: { cookie },
      cache: "no-store",
    });

    if (!response.ok) return loginRedirect(request);

    const data = (await response.json()) as {
      user?: { role?: string };
    } | null;

    if (!data?.user || data.user.role !== "admin") {
      return loginRedirect(request);
    }
  } catch {
    return loginRedirect(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
