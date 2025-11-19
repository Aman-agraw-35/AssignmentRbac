import { NextRequest, NextResponse } from "next/server";

const apiBase =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

export async function POST(request: NextRequest) {
  try {
    const credentials = await request.json();
    console.log("Proxy login attempt", { email: credentials?.email });
    const response = await fetch(`${apiBase}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.token) {
      console.warn("Proxy login failed", {
        status: response.status,
        message: payload.message,
      });
      return NextResponse.json(
        { message: payload.message || "Unable to login" },
        { status: response.status || 500 }
      );
    }
    const nextResponse = NextResponse.json({
      user: payload.user,
      token: payload.token,
    });
    nextResponse.cookies.set({
      name: "token",
      value: payload.token,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    console.log("Proxy login success", { email: payload.user?.email });
    return nextResponse;
  } catch (error) {
    console.error("Proxy login crashed", error);
    return NextResponse.json({ message: "Unable to login" }, { status: 500 });
  }
}

