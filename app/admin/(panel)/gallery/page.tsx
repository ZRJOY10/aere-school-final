import CollectionManager from "@/components/admin/collection-manager"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

const fields: FieldDef[] = [
  { name: "image", label: "Photo", type: "image", folder: "gallery", required: true },
  { name: "title", label: "Title", type: "text" },
  { name: "album", label: "Album", type: "text", placeholder: "e.g. Sports 2026", help: "Photos with the same album name are grouped together." },
  { name: "description", label: "Description", type: "textarea", rows: 2 },
]

export default async function GalleryAdminPage() {
  const { photos } = await getContentFresh("gallery")
  return (
    <>
      <PageHeader
        title="Photo Gallery"
        description="Photos on the gallery page. To add many at once, type an album name and click “Upload many photos”."
      />
      <CollectionManager
        contentKey="gallery"
        listKey="photos"
        initialItems={photos}
        fields={fields}
        itemLabel="Photo"
        titleField="title"
        subtitleField="album"
        imageField="image"
        addAt="end"
        newItemDefaults={{ title: "", album: "", image: "", description: "" }}
        bulkUpload={{ folder: "gallery", groupField: "album", groupLabel: "Album name" }}
      />
    </>
  )
}
