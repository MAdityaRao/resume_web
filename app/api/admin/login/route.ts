import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminSessionToken, isAdminPasswordValid } from "@/lib/adminAuth";

export async function POST(req: Request) {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword) {
    console.error("ADMIN_PASSWORD is not configured");
    return NextResponse.json(
      { success: false, message: "Admin sign-in is not configured" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("password" in body) ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json({ success: false, message: "Password is required" }, { status: 400 });
  }

  if (isAdminPasswordValid(body.password, expectedPassword)) {
    (await cookies()).set("admin_auth", createAdminSessionToken(expectedPassword), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 8 * 60 * 60,
    });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ success: false }, { status: 401 });
}
