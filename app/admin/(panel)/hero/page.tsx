import DocumentForm, { type FormSection } from "@/components/admin/document-form"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

function personFields(prefix: "chairman" | "principal"): FieldDef[] {
  return [
    { name: `${prefix}.name`, label: "Name", type: "text" },
    { name: `${prefix}.designation`, label: "Designation", type: "textarea", rows: 3, help: "Line breaks are kept." },
    { name: `${prefix}.image`, label: "Photo", type: "image", folder: "hero" },
    { name: `${prefix}.excerpt`, label: "Short message", type: "textarea", rows: 3, help: "Shown on the home page card." },
    { name: `${prefix}.message`, label: "Full message", type: "textarea", rows: 14, help: "Shown when visitors click “Read More”." },
  ]
}

const sections: FormSection[] = [
  {
    title: "Image slider",
    description: "The large slideshow in the middle of the home page. Wide (landscape) photos work best.",
    fields: [
      {
        name: "carouselImages",
        label: "Slides",
        type: "list",
        fields: [
          { name: "src", label: "Image", type: "image", folder: "hero" },
          { name: "caption", label: "Caption shown on the slide", type: "text" },
          { name: "alt", label: "Image description (for screen readers)", type: "text" },
        ],
        itemDefaults: { id: 0, src: "", caption: "", alt: "" },
      },
    ],
  },
  { title: "President (Governing Body)", fields: personFields("chairman") },
  { title: "Principal", fields: personFields("principal") },
]

export default async function HeroAdminPage() {
  const hero = await getContentFresh("hero")
  return (
    <>
      <PageHeader title="Home Hero" description="The top of the home page: president and principal messages and the image slider." />
      <DocumentForm contentKey="hero" initial={hero} sections={sections} />
    </>
  )
}
