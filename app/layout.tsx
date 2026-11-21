import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { getContent } from "@/lib/content/store"
// @ts-ignore: global CSS module declaration missing in TypeScript
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export async function generateMetadata(): Promise<Metadata> {
  const site = await getContent("site")
  return {
    title: site.metaTitle,
    description: site.metaDescription,
    generator: "Next.js",
    icons: {
      icon: site.logo,
      apple: site.logo,
    },
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
