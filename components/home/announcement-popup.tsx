"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Megaphone } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

type Props = { title: string; text: string; linkLabel: string; link: string }

/** Shows once per browser session. Changing the announcement text shows it again. */
export default function AnnouncementPopup({ title, text, linkLabel, link }: Props) {
  const [open, setOpen] = useState(false)
  const storageKey = `announcement-seen:${title}:${text}`

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey)) return
    } catch {
      // Storage blocked (private mode): just show it.
    }
    const timer = setTimeout(() => setOpen(true), 600)
    return () => clearTimeout(timer)
  }, [storageKey])

  function close() {
    setOpen(false)
    try {
      sessionStorage.setItem(storageKey, "1")
    } catch {}
  }

  return (
    <Dialog open={open} onOpenChange={(value) => !value && close()}>
      <DialogContent className="w-[92vw] sm:max-w-md">
        <DialogHeader className="items-center text-center sm:text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-2">
            <Megaphone className="text-red-600" size={28} />
          </div>
          <DialogTitle className="text-xl font-bold text-gray-900">{title}</DialogTitle>
          <DialogDescription className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{text}</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col sm:flex-row gap-2 justify-center mt-2">
          {link && (
            <Link
              href={link}
              onClick={close}
              className="inline-flex items-center justify-center px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {linkLabel || "Learn more"}
            </Link>
          )}
          <button
            onClick={close}
            className="inline-flex items-center justify-center px-5 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
