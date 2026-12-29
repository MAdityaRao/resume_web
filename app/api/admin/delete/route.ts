import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { pool } from "@/lib/db";
import { isAdminSessionValid } from "@/lib/adminAuth";

export async function POST(req: Request) {
  const cookieStore = await cookies();
  if (!isAdminSessionValid(cookieStore.get("admin_auth")?.value, process.env.ADMIN_PASSWORD)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  if (req.headers.get("X-Requested-With") !== "XMLHttpRequest") {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 });
  }

  const id =
    typeof body === "object" && body !== null && "id" in body && typeof body.id === "string"
      ? body.id
      : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ success: false, message: "Invalid ID format" }, { status: 400 });
  }

  try {
    await pool.query("DELETE FROM resume_agent_logs WHERE id = $1", [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Database error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
