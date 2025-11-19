import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { token } = await request.json();
    if (!token || typeof token !== "string") {
      return NextResponse.json({ message: "Missing token" }, { status: 400 });
    }
    (await cookies()).set({
      name: "token",
      value: token,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
     
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to persist session", error);
    return NextResponse.json({ message: "Unable to persist session" }, { status: 500 });
  }
}

