"use client"

import { useState, useTransition } from "react"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { saveContentAction } from "@/app/admin/actions"
import { FieldInput, getPath, setPath, type FieldDef, type Row } from "./fields"

export type FormSection = { title: string; description?: string; fields: FieldDef[] }

/** Edits a single content document (site settings, hero). Field names may be dotted paths like "chairman.name". */
export default function DocumentForm({ contentKey, initial, sections }: { contentKey: string; initial: Row; sections: FormSection[] }) {
  const [data, setData] = useState<Row>(initial)
  const [saved, setSaved] = useState<Row>(initial)
  const [saving, startSaving] = useTransition()
  const dirty = JSON.stringify(data) !== JSON.stringify(saved)

  function save() {
    startSaving(async () => {
      const result = await saveContentAction(contentKey, data)
      if (result.ok) {
        setSaved(data)
        toast.success("Saved. The website is updated.")
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <div className="space-y-6 pb-24">
      {sections.map((section) => (
        <section key={section.title} className="rounded-lg border border-gray-200 bg-white p-5 space-y-4">
          <div>
            <h2 className="font-semibold text-gray-900">{section.title}</h2>
            {section.description && <p className="text-sm text-gray-500">{section.description}</p>}
          </div>
          {section.fields.map((field) => (
            <FieldInput
              key={field.name}
              field={field}
              value={getPath(data, field.name)}
              onChange={(value) => setData((current) => setPath(current, field.name, value))}
            />
          ))}
        </section>
      ))}

      <div className="fixed bottom-0 left-0 right-0 md:left-60 border-t border-gray-200 bg-white/95 backdrop-blur px-4 py-3 flex items-center justify-end gap-3 z-10">
        {dirty && <span className="text-sm text-amber-600">You have unsaved changes</span>}
        <Button variant="outline" disabled={!dirty || saving} onClick={() => setData(saved)}>
          Discard
        </Button>
        <Button className="bg-green-600 hover:bg-green-700 text-white" disabled={!dirty || saving} onClick={save}>
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          Save changes
        </Button>
      </div>
    </div>
  )
}
