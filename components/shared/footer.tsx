import Image from "next/image"
import { getContent } from "@/lib/content/store"

export default async function Footer() {
  const site = await getContent("site")

  const socials = [
    { href: site.facebook, label: "Facebook", icon: "f" },
    { href: site.twitter, label: "X", icon: "𝕏" },
    { href: site.instagram, label: "Instagram", icon: "📷" },
    { href: site.youtube, label: "YouTube", icon: "▶" },
  ].filter((social) => social.href)

  return (
    <footer className="bg-gray-900 text-gray-300 py-10 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <Image src={site.logo} alt={site.shortName} width={40} height={40} className="rounded-full" />
              <div>
                <p className="text-sm font-bold text-white">{site.shortName}</p>
                <p className="text-xs text-gray-400">School & College</p>
              </div>
            </div>
            <p className="text-sm text-gray-400">{site.shortName}</p>
            <p className="text-xs text-gray-500 mt-1">EIIN: {site.eiin}</p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {site.footerQuickLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-green-400 transition">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-white mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              {site.footerResourceLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-green-400 transition">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          {socials.length > 0 && (
            <div>
              <h4 className="font-semibold text-white mb-4">Follow Us</h4>
              <div className="flex gap-4">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-600 transition"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-gray-800 pt-6 md:pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs sm:text-sm text-gray-400 text-center md:text-left">{site.copyright}</p>
            <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-xs sm:text-sm">
              {site.footerBottomLinks.map((link) => (
                <a key={link.label} href={link.href} className="hover:text-green-400 transition">
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
