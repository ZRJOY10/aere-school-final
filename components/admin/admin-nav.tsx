"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, CalendarDays, ExternalLink, Images, LayoutDashboard, LogOut, Menu, Settings, Sparkles, Trophy, Users, Video, X } from "lucide-react"
import { logout } from "@/app/admin/actions"

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/notices", label: "Notices", icon: Bell },
  { href: "/admin/results", label: "Results", icon: Trophy },
  { href: "/admin/events", label: "Events", icon: CalendarDays },
  { href: "/admin/gallery", label: "Photo Gallery", icon: Images },
  { href: "/admin/videos", label: "Videos", icon: Video },
  { href: "/admin/teachers", label: "Teachers", icon: Users },
  { href: "/admin/hero", label: "Home Hero", icon: Sparkles },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
]

export default function AdminNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
              active ? "bg-green-600 text-white" : "text-gray-300 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Icon size={17} />
            {label}
          </Link>
        )
      })}
      <div className="my-2 border-t border-gray-800" />
      <a href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">
        <ExternalLink size={17} /> View website
      </a>
      <form action={logout}>
        <button className="w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">
          <LogOut size={17} /> Log out
        </button>
      </form>
    </nav>
  )

  return (
    <>
      <div className="md:hidden sticky top-0 z-20 flex items-center justify-between bg-gray-900 px-4 py-3 text-white">
        <span className="font-semibold">AERE Admin</span>
        <button onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && <div className="md:hidden fixed inset-x-0 top-12 z-20 bg-gray-900 shadow-xl">{nav}</div>}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col bg-gray-900">
        <div className="px-5 py-5 border-b border-gray-800">
          <p className="text-white font-bold">AERE Admin</p>
          <p className="text-xs text-gray-400">Website control panel</p>
        </div>
        {nav}
      </aside>
    </>
  )
}
