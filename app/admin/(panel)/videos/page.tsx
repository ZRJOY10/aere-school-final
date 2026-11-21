import CollectionManager from "@/components/admin/collection-manager"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

const fields: FieldDef[] = [
  { name: "title", label: "Title", type: "text", required: true },
  {
    name: "videoUrl",
    label: "Video link",
    type: "url",
    required: true,
    placeholder: "https://www.youtube.com/watch?v=…",
    help: "Upload the video to YouTube (it can be unlisted) and paste its link here.",
  },
  { name: "thumbnail", label: "Thumbnail image", type: "image", folder: "videos" },
  { name: "date", label: "Date", type: "date" },
  { name: "duration", label: "Duration", type: "text", placeholder: "e.g. 12:45" },
  { name: "description", label: "Description", type: "textarea", rows: 3 },
]

export default async function VideosAdminPage() {
  const { videos } = await getContentFresh("videos")
  return (
    <>
      <PageHeader
        title="Videos"
        description="Shown on the Video Gallery page. The first 5 also appear in the welcome video section on the home page."
      />
      <CollectionManager
        contentKey="videos"
        listKey="videos"
        initialItems={videos}
        fields={fields}
        itemLabel="Video"
        titleField="title"
        subtitleField="videoUrl"
        imageField="thumbnail"
        newItemDefaults={{ title: "", videoUrl: "", thumbnail: "", date: "", duration: "", description: "" }}
      />
    </>
  )
}
