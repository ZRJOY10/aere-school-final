import { redirect } from "next/navigation"
import { isAdmin } from "@/lib/admin-session"
import LoginForm from "./login-form"

export const dynamic = "force-dynamic"

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  if (await isAdmin()) redirect(next?.startsWith("/admin") ? next : "/admin")

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white px-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/image.png" alt="" className="w-14 h-14 rounded-full mb-3" />
          <h1 className="text-xl font-bold text-gray-900">Admin login</h1>
          <p className="text-sm text-gray-500">AERE School & College website</p>
        </div>
        <LoginForm next={next ?? ""} />
      </div>
    </main>
  )
}
