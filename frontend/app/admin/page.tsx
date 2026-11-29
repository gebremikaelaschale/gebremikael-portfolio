import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAdminSession } from "@/lib/auth";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const instant = false;

export default async function AdminPage() {
  await connection();
  if (!(await isAdminSession())) redirect("/admin/login");
  return <AdminDashboard />;
}
