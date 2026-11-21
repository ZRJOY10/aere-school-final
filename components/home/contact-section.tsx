import { MapPin, Phone, Mail, Facebook, ArrowRight } from "lucide-react"
import Link from "next/link"
import { getContent } from "@/lib/content/store"

export default async function ContactSection() {
  const site = await getContent("site")

  return (
    <section id="contact" className="py-10 md:py-12 lg:py-16 bg-gradient-to-br from-gray-900 via-green-900 to-gray-900">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 md:gap-8 items-start">
          {/* Left - Contact Info */}
          <div className="lg:col-span-3 text-white space-y-4">
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-green-400 mb-4 md:mb-6">
              {site.instituteName}
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="shrink-0 mt-1" size={16} />
                <p>{site.address}</p>
              </div>

              <div className="flex items-start gap-2">
                <Phone className="shrink-0 mt-1" size={16} />
                <p>{site.phones}</p>
              </div>

              <div className="flex items-start gap-2">
                <Mail className="shrink-0 mt-1" size={16} />
                <p>{site.email}</p>
              </div>
            </div>

            {site.facebook && (
              <div className="pt-4">
                <a
                  href={site.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex items-center justify-center w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
                >
                  <Facebook size={20} />
                </a>
              </div>
            )}
          </div>

          {/* Center - Large Map */}
          <div className="lg:col-span-6 order-first md:order-none">
            <div className="relative h-[150px] sm:h-[200px] md:h-[250px] lg:h-[350px] rounded-lg overflow-hidden shadow-2xl">
              {site.mapEmbedUrl && (
                <iframe
                  src={site.mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`${site.instituteName} Location`}
                />
              )}
            </div>
          </div>


          {/* Right - Important Links */}
          <div className="lg:col-span-3 text-white">
            <h2 className="text-xl md:text-2xl font-bold text-green-400 mb-6">
              Important Links
            </h2>

            <nav className="space-y-2">
              {site.importantLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center gap-2 text-sm hover:text-green-400 transition-colors group"
                >
                  <ArrowRight size={16} className="shrink-0 group-hover:translate-x-1 transition-transform" />
                  <span>{link.label}</span>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </section>
  )
}
