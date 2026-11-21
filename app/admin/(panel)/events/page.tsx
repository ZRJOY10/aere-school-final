import CollectionManager from "@/components/admin/collection-manager"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

const fields: FieldDef[] = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "image", label: "Image", type: "image", folder: "events" },
  { name: "date", label: "Date", type: "date" },
  { name: "startDate", label: "Start date", type: "date" },
  { name: "endDate", label: "End date", type: "date" },
  { name: "venue", label: "Venue", type: "text" },
  { name: "excerpt", label: "Description", type: "textarea", rows: 5 },
]

export default async function EventsAdminPage() {
  const { events } = await getContentFresh("events")
  return (
    <>
      <PageHeader
        title="Events"
        description="Shown on the News & Events page. The home page carousel shows the last 7 events in this list."
      />
      <CollectionManager
        contentKey="events"
        listKey="events"
        initialItems={events}
        fields={fields}
        itemLabel="Event"
        titleField="title"
        subtitleField="date"
        imageField="image"
        addAt="end"
        newItemDefaults={{ title: "", image: "", date: "", startDate: "", endDate: "", venue: "", excerpt: "" }}
      />
    </>
  )
}
