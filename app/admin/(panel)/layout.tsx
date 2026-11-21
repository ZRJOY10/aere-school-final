import { redirect } from "next/navigation"
import AdminNav from "@/components/admin/admin-nav"
import { isAdmin } from "@/lib/admin-session"

export const dynamic = "force-dynamic"

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login")

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav />
      <main className="md:pl-60">
        <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">{children}</div>
      </main>
    </div>
  )
}
