import CollectionManager from "@/components/admin/collection-manager"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

const fields: FieldDef[] = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "date", label: "Date", type: "date" },
  { name: "image", label: "Notice image", type: "image", folder: "notices", help: "A photo or scan of the notice. Visitors can download it." },
  { name: "description", label: "Short description", type: "textarea", rows: 3, help: "Shown on the notice card." },
  { name: "details", label: "Full details", type: "textarea", rows: 10, help: "Shown when the notice is opened. Line breaks are kept." },
]

export default async function NoticesAdminPage() {
  const { notices } = await getContentFresh("notices")
  return (
    <>
      <PageHeader title="Notices" description="Shown on the notice board and in the scrolling notice bar at the top of the home page." />
      <CollectionManager
        contentKey="notices"
        listKey="notices"
        initialItems={notices}
        fields={fields}
        itemLabel="Notice"
        titleField="title"
        subtitleField="date"
        imageField="image"
        newItemDefaults={{ title: "", date: new Date().toISOString().slice(0, 10), description: "", details: "", image: "" }}
      />
    </>
  )
}
