import DocumentForm, { type FormSection } from "@/components/admin/document-form"
import PageHeader from "@/components/admin/page-header"
import { getContentFresh } from "@/lib/content/store"

const sections: FormSection[] = [
  {
    title: "Results section",
    description: "Shown on the home page just below the slider, with one tab per item.",
    fields: [
      { name: "show", label: "Show on home page", type: "checkbox", placeholder: "Show this section" },
      { name: "title", label: "Title", type: "text", placeholder: "e.g. Admission Test Result 2027" },
      { name: "description", label: "Description", type: "textarea", rows: 3 },
      {
        name: "items",
        label: "Result images",
        type: "list",
        help: "One image per class or group. The text is used as the tab name.",
        fields: [
          { name: "title", label: "Tab name (e.g. Class VI)", type: "text" },
          { name: "image", label: "Result image", type: "image", folder: "results" },
        ],
        itemDefaults: { id: 0, title: "", image: "" },
      },
    ],
  },
]

export default async function ResultsAdminPage() {
  const results = await getContentFresh("results")
  return (
    <>
      <PageHeader title="Results" description="Publish exam or admission results on the home page. Untick “Show” to hide the section when it is no longer needed." />
      <DocumentForm contentKey="results" initial={results} sections={sections} />
    </>
  )
}
