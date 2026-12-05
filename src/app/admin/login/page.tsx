import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getDbMode } from "@/lib/db";
import AdminLoginClient from "@/components/admin/AdminLoginClient";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getSessionUser();
  if (user) {
    redirect("/admin");
  }

  return <AdminLoginClient dbMode={getDbMode()} />;
}
