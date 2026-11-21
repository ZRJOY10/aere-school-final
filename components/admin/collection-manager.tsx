"use client"

import { useMemo, useRef, useState, useTransition } from "react"
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { saveContentAction } from "@/app/admin/actions"
import { uploadImage } from "@/lib/resize-image"
import { FieldInput, nextId, type FieldDef, type Row } from "./fields"

type Props = {
  contentKey: string
  /** Property of the content document that holds the array, e.g. "notices". */
  listKey: string
  initialItems: Row[]
  fields: FieldDef[]
  itemLabel: string
  titleField: string
  subtitleField?: string
  imageField?: string
  newItemDefaults: Row
  /** Where new items go. Notices are shown newest first, so they are added at the start. */
  addAt?: "start" | "end"
  /** Enables "Upload many photos", creating one item per image. */
  bulkUpload?: { folder: string; groupField?: string; groupLabel?: string }
}

export default function CollectionManager({
  contentKey,
  listKey,
  initialItems,
  fields,
  itemLabel,
  titleField,
  subtitleField,
  imageField,
  newItemDefaults,
  addAt = "start",
  bulkUpload,
}: Props) {
  const [items, setItems] = useState<Row[]>(initialItems)
  const [editing, setEditing] = useState<Row | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [query, setQuery] = useState("")
  const [saving, startSaving] = useTransition()
  const [bulkProgress, setBulkProgress] = useState<string | null>(null)
  const [bulkGroup, setBulkGroup] = useState("")
  const bulkRef = useRef<HTMLInputElement>(null)

  const isNew = editing !== null && !items.some((item) => item.id === editing.id)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) =>
      [titleField, subtitleField].some((key) => key && String(item[key] ?? "").toLowerCase().includes(q)),
    )
  }, [items, query, titleField, subtitleField])

  /** Saves the whole list. Rolls back the screen if the save fails. */
  function persist(next: Row[], successMessage: string, onSuccess?: () => void) {
    const previous = items
    setItems(next)
    startSaving(async () => {
      const result = await saveContentAction(contentKey, { [listKey]: next })
      if (result.ok) {
        toast.success(successMessage)
        onSuccess?.()
      } else {
        setItems(previous)
        toast.error(result.error)
      }
    })
  }

  function openNew() {
    setEditing({ ...newItemDefaults, id: nextId(items) })
  }

  function saveEditing() {
    if (!editing) return
    const missing = fields.find((field) => field.required && !String(editing[field.name] ?? "").trim())
    if (missing) {
      toast.error(`${missing.label} is required`)
      return
    }
    const next = isNew
      ? addAt === "start"
        ? [editing, ...items]
        : [...items, editing]
      : items.map((item) => (item.id === editing.id ? editing : item))
    persist(next, isNew ? `${itemLabel} added` : `${itemLabel} updated`, () => setEditing(null))
  }

  function move(item: Row, delta: number) {
    const index = items.indexOf(item)
    const target = index + delta
    if (target < 0 || target >= items.length) return
    const next = [...items]
    ;[next[index], next[target]] = [next[target], next[index]]
    persist(next, "Order saved")
  }

  function toggleHidden(item: Row) {
    persist(
      items.map((i) => (i.id === item.id ? { ...i, hidden: !i.hidden } : i)),
      item.hidden ? `${itemLabel} is now visible` : `${itemLabel} hidden from the site`,
    )
  }

  function confirmDelete() {
    if (!deleting) return
    persist(
      items.filter((item) => item.id !== deleting.id),
      `${itemLabel} deleted`,
    )
    setDeleting(null)
  }

  async function handleBulk(files: FileList | null) {
    if (!files?.length || !bulkUpload || !imageField) return
    const created: Row[] = []
    let id = nextId(items)
    try {
      for (const [index, file] of Array.from(files).entries()) {
        setBulkProgress(`Uploading ${index + 1} of ${files.length}…`)
        const url = await uploadImage(file, bulkUpload.folder)
        const row: Row = { ...newItemDefaults, id: id++, [imageField]: url, [titleField]: file.name.replace(/\.[^.]+$/, "") }
        if (bulkUpload.groupField) row[bulkUpload.groupField] = bulkGroup
        created.push(row)
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setBulkProgress(null)
      if (bulkRef.current) bulkRef.current.value = ""
    }
    if (created.length) {
      persist(addAt === "start" ? [...created, ...items] : [...items, ...created], `${created.length} photo(s) added`)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative sm:w-72">
          <Search className="absolute left-2.5 top-2.5 text-gray-400" size={16} />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="pl-8" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {saving && <Loader2 className="animate-spin text-gray-400" size={18} />}
          {bulkUpload && (
            <>
              {bulkUpload.groupField && (
                <Input
                  value={bulkGroup}
                  onChange={(e) => setBulkGroup(e.target.value)}
                  placeholder={bulkUpload.groupLabel ?? "Group"}
                  className="w-44"
                />
              )}
              <Button variant="outline" disabled={!!bulkProgress} onClick={() => bulkRef.current?.click()}>
                {bulkProgress ? <Loader2 className="animate-spin" size={16} /> : <ImagePlus size={16} />}
                {bulkProgress ?? "Upload many photos"}
              </Button>
              <input ref={bulkRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleBulk(e.target.files)} />
            </>
          )}
          <Button onClick={openNew} className="bg-green-600 hover:bg-green-700 text-white">
            <Plus size={16} /> Add {itemLabel.toLowerCase()}
          </Button>
        </div>
      </div>

      <p className="text-xs text-gray-500">
        {items.length} total · Order here is the order on the website{query && ` · showing ${filtered.length} matches`}
      </p>

      <div className="rounded-lg border border-gray-200 bg-white divide-y divide-gray-100">
        {filtered.length === 0 && <p className="p-8 text-center text-sm text-gray-500">Nothing here yet.</p>}
        {filtered.map((item) => {
          const index = items.indexOf(item)
          return (
            <div key={item.id} className={`flex items-center gap-3 p-3 ${item.hidden ? "opacity-60" : ""}`}>
              {imageField && (
                <div className="w-16 h-12 shrink-0 rounded bg-gray-100 overflow-hidden">
                  {item[imageField] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item[imageField]} alt="" className="w-full h-full object-cover" loading="lazy" />
                  )}
                </div>
              )}
              <button className="flex-1 min-w-0 text-left" onClick={() => setEditing(item)}>
                <p className="font-medium text-sm text-gray-900 truncate">{item[titleField] || "(untitled)"}</p>
                {subtitleField && <p className="text-xs text-gray-500 truncate">{item[subtitleField]}</p>}
              </button>
              {item.hidden && <Badge variant="secondary">Hidden</Badge>}
              <div className="flex shrink-0">
                <Button size="icon" variant="ghost" className="h-8 w-8" disabled={saving || index === 0 || !!query} onClick={() => move(item, -1)} aria-label="Move up">
                  <ArrowUp size={15} />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" disabled={saving || index === items.length - 1 || !!query} onClick={() => move(item, 1)} aria-label="Move down">
                  <ArrowDown size={15} />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" disabled={saving} onClick={() => toggleHidden(item)} aria-label={item.hidden ? "Show" : "Hide"} title={item.hidden ? "Show on site" : "Hide from site"}>
                  {item.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditing(item)} aria-label="Edit">
                  <Pencil size={15} />
                </Button>
                <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600" disabled={saving} onClick={() => setDeleting(item)} aria-label="Delete">
                  <Trash2 size={15} />
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && !saving && setEditing(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isNew ? `Add ${itemLabel.toLowerCase()}` : `Edit ${itemLabel.toLowerCase()}`}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              {fields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={editing[field.name]}
                  onChange={(value) => setEditing((current) => current && { ...current, [field.name]: value })}
                />
              ))}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={saving} onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white" disabled={saving} onClick={saveEditing}>
              {saving && <Loader2 className="animate-spin" size={16} />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this {itemLabel.toLowerCase()}?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleting?.[titleField]}” will be removed from the website. This cannot be undone. Use the eye button instead if you only want to hide it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
