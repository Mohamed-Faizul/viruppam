import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getDbMode } from "@/lib/db";
import AdminApp from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  return <AdminApp initialUser={user} initialDbMode={getDbMode()} />;
}
