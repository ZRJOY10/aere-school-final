import CollectionManager from "@/components/admin/collection-manager"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

const fields: FieldDef[] = [
  { name: "name", label: "Name", type: "text", required: true },
  { name: "designation", label: "Designation", type: "text" },
  { name: "image", label: "Photo", type: "image", folder: "teachers", help: "A portrait (3:4) photo looks best." },
  { name: "mobile", label: "Mobile", type: "text" },
  { name: "email", label: "Email", type: "text" },
]

export default async function TeachersAdminPage() {
  const { teachers } = await getContentFresh("teachers")
  return (
    <>
      <PageHeader title="Teachers" description="Shown on the Teachers page, in this order." />
      <CollectionManager
        contentKey="teachers"
        listKey="teachers"
        initialItems={teachers}
        fields={fields}
        itemLabel="Teacher"
        titleField="name"
        subtitleField="designation"
        imageField="image"
        addAt="end"
        newItemDefaults={{ name: "", designation: "", image: "", mobile: "", email: "" }}
      />
    </>
  )
}
