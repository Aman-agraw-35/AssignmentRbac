import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { canAccess } from "./lib/route-guards";

const encoder = new TextEncoder();
const secret = encoder.encode(process.env.JWT_SECRET || "local-dev-secret");

const publicPaths = ["/_next", "/favicon.ico", "/api", "/public"];

function isPublic(pathname: string) {
  return publicPaths.some((path) => pathname.startsWith(path));
}

export async function middleware(request: NextRequest) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const token = request.cookies.get("token")?.value;
  console.log("Middleware check", { pathname, hasToken: !!token });
  if (pathname === "/login") {
    if (token) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }
  if (isPublic(pathname)) {
    return NextResponse.next();
  }
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  try {
    const { payload } = await jwtVerify(token, secret);
    const role = payload.role as "admin" | "manager" | "user";
    if (pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (!canAccess(pathname, role)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  } catch (error) {
    console.error("Middleware token verify failed", error);
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("token");
    return response;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

