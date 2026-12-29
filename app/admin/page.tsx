import { pool } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboard from "./AdminDashboard";
import { isAdminSessionValid } from "@/lib/adminAuth";

async function getLogs() {
  try {
    const result = await pool.query(`
      SELECT * FROM resume_agent_logs
      WHERE COALESCE(LOWER(visitor_name), '') NOT LIKE '%test%'
      ORDER BY created_at DESC
    `);
    return { logs: result.rows, error: false };
  } catch (error) {
    console.error("Database error:", error);
    return { logs: [], error: true };
  }
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  if (!isAdminSessionValid(cookieStore.get("admin_auth")?.value, process.env.ADMIN_PASSWORD)) {
    redirect("/admin/login");
  }

  const { logs, error } = await getLogs();

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg p-6 text-center text-primary">
        <div role="alert">
          <h1 className="text-xl font-semibold">Unable to load agent logs</h1>
          <p className="mt-2 text-sm text-secondary">The database could not be reached. Please try again later.</p>
        </div>
      </div>
    );
  }
  return <AdminDashboard logs={logs} />;
}
