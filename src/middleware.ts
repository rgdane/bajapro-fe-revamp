import { NextRequest, NextResponse } from "next/server";

const AUTH_PATHS = ["/login", "/register", "/waiting-approval"];

function isPublicPath(pathname: string): boolean {
  return pathname === "/" || AUTH_PATHS.some((p) => pathname.startsWith(p));
}

type Role = "admin" | "teacher" | "student";

function roleHomePath(role: Role | null): string {
  if (role === "teacher") return "/manage-material/course";
  if (role === "student") return "/student/course";
  return "/manage-user/user";
}

function getRoleFromToken(token: string): Role | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as {
      role?: string;
    };
    if (json.role === "admin" || json.role === "teacher" || json.role === "student") {
      return json.role;
    }
    return null;
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("access_token")?.value;
  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));
  const isPublic = isPublicPath(pathname);

  if (!token && !isPublic) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (token && (isAuthPage || pathname === "/")) {
    const role = getRoleFromToken(token);
    const url = req.nextUrl.clone();
    url.pathname = roleHomePath(role);
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (token && (pathname.startsWith("/manage-") || pathname.startsWith("/dashboard") || pathname.startsWith("/badge"))) {
    const role = getRoleFromToken(token);
    if (role === "student") {
      const url = req.nextUrl.clone();
      url.pathname = "/student/course";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
