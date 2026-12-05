import { z } from "zod"

const str = z.string().default("")
const id = z.coerce.number().int()
const hidden = z.boolean().optional()

const link = z.object({ label: str, href: str })

export const noticeSchema = z.object({
  id,
  date: str,
  title: z.string().min(1, "Title is required"),
  description: str,
  details: str,
  image: str,
  hidden,
})

export const eventSchema = z.object({
  id,
  image: str,
  date: str,
  startDate: str,
  endDate: str,
  venue: str,
  title: z.string().min(1, "Title is required"),
  excerpt: str,
  hidden,
})

export const photoSchema = z.object({
  id,
  title: str,
  album: str,
  image: z.string().min(1, "Image is required"),
  description: str,
  hidden,
})

export const videoSchema = z.object({
  id,
  title: z.string().min(1, "Title is required"),
  date: str,
  thumbnail: str,
  videoUrl: z.string().min(1, "Video URL is required"),
  duration: str,
  description: str,
  hidden,
})

export const teacherSchema = z.object({
  id,
  name: z.string().min(1, "Name is required"),
  designation: str,
  mobile: str,
  email: str,
  image: str,
  hidden,
})

export const resultsSchema = z.object({
  show: z.boolean().default(false),
  title: str,
  description: str,
  items: z.array(z.object({ id, title: str, image: str })),
})

const person = z.object({ name: str, designation: str, image: str, excerpt: str, message: str })

export const heroSchema = z.object({
  chairman: person,
  principal: person,
  carouselImages: z.array(z.object({ id, src: str, alt: str, caption: str })),
})

export const siteSchema = z.object({
  instituteName: str,
  shortName: str,
  eiin: str,
  logo: str,
  metaTitle: str,
  metaDescription: str,
  address: str,
  phones: str,
  email: str,
  facebook: str,
  twitter: str,
  instagram: str,
  youtube: str,
  mapEmbedUrl: str,
  welcomeTitle: str,
  welcomeText: str,
  topButtons: z.array(z.object({ id: str, label: str, href: str, variant: z.enum(["default", "destructive", "outline"]) })),
  navigation: z.array(z.object({ id: str, label: str, href: str })),
  quickLinksLeft: z.array(link),
  quickLinksRight: z.array(link),
  importantLinks: z.array(link),
  footerQuickLinks: z.array(link),
  footerResourceLinks: z.array(link),
  footerBottomLinks: z.array(link),
  copyright: str,
  announcementShow: z.boolean().default(false),
  announcementTitle: str,
  announcementText: str,
  announcementLinkLabel: str,
  announcementLink: str,
})

// Each content key maps to one JSON document (one file in data/, one row in the database).
export const contentSchemas = {
  notices: z.object({ notices: z.array(noticeSchema) }),
  events: z.object({ events: z.array(eventSchema) }),
  gallery: z.object({ photos: z.array(photoSchema) }),
  videos: z.object({ videos: z.array(videoSchema) }),
  teachers: z.object({ teachers: z.array(teacherSchema) }),
  hero: heroSchema,
  site: siteSchema,
  results: resultsSchema,
}

export type ContentKey = keyof typeof contentSchemas
export type Content<K extends ContentKey> = z.infer<(typeof contentSchemas)[K]>

export type Notice = z.infer<typeof noticeSchema>
export type Event = z.infer<typeof eventSchema>
export type Photo = z.infer<typeof photoSchema>
export type Video = z.infer<typeof videoSchema>
export type Teacher = z.infer<typeof teacherSchema>
export type Hero = z.infer<typeof heroSchema>
export type Site = z.infer<typeof siteSchema>
export type Results = z.infer<typeof resultsSchema>

export const contentKeys = Object.keys(contentSchemas) as ContentKey[]

export function isContentKey(value: string): value is ContentKey {
  return value in contentSchemas
}
