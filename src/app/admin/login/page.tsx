import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/auth";
import AdminLoginForm from "@/components/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const store = await cookies();
  if (await verifyAdminSession(store.get(ADMIN_COOKIE)?.value)) {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}
