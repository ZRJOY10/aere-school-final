"use client"

import { useState } from "react"
import Image from "next/image"
import { Download, ExternalLink, Trophy } from "lucide-react"
import type { Results } from "@/lib/content/schemas"

const getFileName = (title: string, image: string) =>
  `${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}${image.slice(image.lastIndexOf("."))}`

export default function ResultsSection({ results }: { results: Results }) {
  const items = results.items.filter((item) => item.image)
  const [selected, setSelected] = useState(0)
  const current = items[selected]

  if (!results.show || !current) return null

  return (
    <section id="admission-result" className="py-10 md:py-14 bg-white scroll-mt-32">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-6 md:mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-xs sm:text-sm font-semibold text-red-600 mb-3">
            <Trophy size={16} />
            Result Published
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3">{results.title}</h2>
          {results.description && (
            <p className="text-gray-600 text-sm md:text-base max-w-3xl mx-auto">{results.description}</p>
          )}
        </div>

        {/* Class tabs: scroll sideways on small screens */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 md:justify-center">
          {items.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setSelected(idx)}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                idx === selected ? "bg-green-600 text-white shadow" : "bg-green-50 text-green-700 hover:bg-green-100"
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-md rounded-xl border border-gray-200 bg-gray-50 p-3 sm:p-4 shadow-sm">
          <a href={current.image} target="_blank" rel="noopener noreferrer" title="Open full size" className="block w-40 mx-auto cursor-zoom-in group">
            <Image
              key={current.image}
              src={current.image}
              alt={`${results.title}: ${current.title}`}
              width={1240}
              height={1755}
              sizes="160px"
              className="w-full h-auto rounded-md bg-white border border-gray-200 shadow-sm transition-transform group-hover:scale-105"
            />
          </a>
          <p className="text-center text-xs text-gray-500 mt-2">Click the image to view it full size</p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center mt-4">
            <a
              href={current.image}
              download={getFileName(`${results.title} ${current.title}`, current.image)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <Download size={16} />
              Download {current.title} result
            </a>
            <a
              href={current.image}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-green-600 text-green-700 hover:bg-green-50 text-sm font-semibold rounded-lg transition-colors"
            >
              <ExternalLink size={16} />
              Open full size
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
