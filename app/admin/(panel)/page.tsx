import Link from "next/link"
import { AlertTriangle, Bell, CalendarDays, CheckCircle2, Images, Settings, Sparkles, Users, Video } from "lucide-react"
import PageHeader from "@/components/admin/page-header"
import { getContentFresh, usingDatabase } from "@/lib/content/store"
import { blobToken } from "@/lib/env"

export default async function AdminDashboard() {
  const [notices, events, gallery, videos, teachers] = await Promise.all([
    getContentFresh("notices"),
    getContentFresh("events"),
    getContentFresh("gallery"),
    getContentFresh("videos"),
    getContentFresh("teachers"),
  ])

  const cards = [
    { href: "/admin/notices", label: "Notices", count: notices.notices.length, icon: Bell },
    { href: "/admin/events", label: "Events", count: events.events.length, icon: CalendarDays },
    { href: "/admin/gallery", label: "Photos", count: gallery.photos.length, icon: Images },
    { href: "/admin/videos", label: "Videos", count: videos.videos.length, icon: Video },
    { href: "/admin/teachers", label: "Teachers", count: teachers.teachers.length, icon: Users },
  ]

  const blobReady = Boolean(blobToken)
  const onVercel = Boolean(process.env.VERCEL)
  const latest = notices.notices[0]

  return (
    <>
      <PageHeader title="Dashboard" description="Manage everything shown on the school website." />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {cards.map(({ href, label, count, icon: Icon }) => (
          <Link key={href} href={href} className="rounded-lg border border-gray-200 bg-white p-4 hover:border-green-500 hover:shadow transition">
            <Icon className="text-green-600 mb-2" size={20} />
            <p className="text-2xl font-bold text-gray-900">{count}</p>
            <p className="text-sm text-gray-500">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 mb-8">
        <Link href="/admin/notices" className="rounded-lg border border-gray-200 bg-white p-5 hover:border-green-500 transition">
          <p className="text-xs font-semibold uppercase text-green-600 mb-1">Latest notice</p>
          <p className="font-medium text-gray-900">{latest?.title ?? "No notices yet"}</p>
          {latest && <p className="text-sm text-gray-500">{latest.date}</p>}
        </Link>
        <div className="rounded-lg border border-gray-200 bg-white p-5 grid grid-cols-2 gap-2">
          <Link href="/admin/hero" className="flex items-center gap-2 text-sm text-gray-700 hover:text-green-600">
            <Sparkles size={16} /> Chairman, principal & slider
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-2 text-sm text-gray-700 hover:text-green-600">
            <Settings size={16} /> Contact, menus & links
          </Link>
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-3">
        <h2 className="font-semibold text-gray-900">System status</h2>
        <Status
          ok={usingDatabase || !onVercel}
          label={usingDatabase ? "Database connected (Neon Postgres)" : onVercel ? "No database connected: changes cannot be saved" : "Local mode: changes are saved to the data/ JSON files"}
        />
        <Status
          ok={blobReady || !onVercel}
          label={blobReady ? "Image storage connected (Vercel Blob)" : onVercel ? "No image storage connected: uploads will fail" : "Local mode: uploads are saved to public/uploads"}
        />
      </div>
    </>
  )
}

function Status({ ok, label }: { ok: boolean; label: string }) {
  return (
    <p className={`flex items-center gap-2 text-sm ${ok ? "text-gray-700" : "text-red-600"}`}>
      {ok ? <CheckCircle2 size={16} className="text-green-600" /> : <AlertTriangle size={16} />}
      {label}
    </p>
  )
}
