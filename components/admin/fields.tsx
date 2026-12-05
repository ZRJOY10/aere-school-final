"use client"

import { useRef, useState } from "react"
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { uploadImage } from "@/lib/resize-image"

export type FieldDef = {
  name: string
  label: string
  type: "text" | "textarea" | "date" | "url" | "image" | "select" | "list" | "checkbox"
  help?: string
  placeholder?: string
  rows?: number
  required?: boolean
  /** select */
  options?: { label: string; value: string }[]
  /** image: upload folder */
  folder?: string
  /** list: fields of each row and the values a new row starts with */
  fields?: FieldDef[]
  itemDefaults?: Record<string, unknown>
}

export type Row = Record<string, any>

/** Reads "a.b.c" from an object. */
export function getPath(obj: Row, path: string): any {
  return path.split(".").reduce((value, key) => value?.[key], obj)
}

/** Returns a copy of obj with "a.b.c" set to value. */
export function setPath(obj: Row, path: string, value: unknown): Row {
  const [head, ...rest] = path.split(".")
  return { ...obj, [head]: rest.length ? setPath(obj?.[head] ?? {}, rest.join("."), value) : value }
}

export function nextId(items: { id?: number }[]) {
  return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

export function FieldInput({ field, value, onChange }: { field: FieldDef; value: any; onChange: (value: any) => void }) {
  const id = `field-${field.name}`
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-medium text-gray-800">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </Label>
      <FieldControl id={id} field={field} value={value} onChange={onChange} />
      {field.help && <p className="text-xs text-gray-500">{field.help}</p>}
    </div>
  )
}

function FieldControl({ id, field, value, onChange }: { id: string; field: FieldDef; value: any; onChange: (value: any) => void }) {
  switch (field.type) {
    case "textarea":
      return (
        <Textarea
          id={id}
          rows={field.rows ?? 4}
          value={value ?? ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )
    case "date":
      return <Input id={id} type="date" value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="w-48" />
    case "select":
      return (
        <select
          id={id}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs"
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )
    case "checkbox":
      return (
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer w-fit">
          <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-green-600" />
          {field.placeholder ?? "Yes"}
        </label>
      )
    case "image":
      return <ImageInput value={value ?? ""} folder={field.folder ?? "site"} onChange={onChange} />
    case "list":
      return <ListInput field={field} value={Array.isArray(value) ? value : []} onChange={onChange} />
    default:
      return (
        <Input
          id={id}
          value={value ?? ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )
  }
}

export function ImageInput({ value, folder, onChange }: { value: string; folder: string; onChange: (value: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      onChange(await uploadImage(file, folder))
      toast.success("Image uploaded")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed")
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="relative w-28 h-20 shrink-0 rounded-md border border-dashed border-gray-300 bg-gray-50 overflow-hidden flex items-center justify-center">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <ImagePlus className="text-gray-400" size={22} />
        )}
      </div>
      <div className="flex-1 space-y-2 min-w-0">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 className="animate-spin" size={14} /> : <ImagePlus size={14} />}
            {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
          </Button>
          {value && (
            <Button type="button" size="sm" variant="ghost" className="text-red-600" onClick={() => onChange("")}>
              <X size={14} /> Remove
            </Button>
          )}
        </div>
        <Input
          value={value}
          placeholder="…or paste an image URL / path"
          onChange={(e) => onChange(e.target.value)}
          className="text-xs h-8"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  )
}

function ListInput({ field, value, onChange }: { field: FieldDef; value: Row[]; onChange: (value: Row[]) => void }) {
  const subfields = field.fields ?? []
  const hasImage = subfields.some((sub) => sub.type === "image")

  function update(index: number, name: string, fieldValue: unknown) {
    onChange(value.map((row, i) => (i === index ? { ...row, [name]: fieldValue } : row)))
  }

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= value.length) return
    const copy = [...value]
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
    onChange(copy)
  }

  function add() {
    const row: Row = { ...(field.itemDefaults ?? {}) }
    if ("id" in row) row.id = typeof row.id === "number" ? nextId(value) : `item-${Date.now()}`
    onChange([...value, row])
  }

  return (
    <div className="space-y-2">
      {value.map((row, index) => (
        <div key={index} className="flex gap-2 items-start rounded-md border border-gray-200 bg-white p-2">
          <div className={hasImage ? "flex-1 space-y-2" : "flex-1 grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(140px,1fr))]"}>
            {subfields.map((sub) =>
              sub.type === "image" || sub.type === "select" ? (
                <div key={sub.name}>
                  <p className="text-[11px] text-gray-500 mb-1">{sub.label}</p>
                  <FieldControl id={`${field.name}-${index}-${sub.name}`} field={sub} value={row[sub.name]} onChange={(v) => update(index, sub.name, v)} />
                </div>
              ) : (
                <Input
                  key={sub.name}
                  value={row[sub.name] ?? ""}
                  placeholder={sub.label}
                  title={sub.label}
                  onChange={(e) => update(index, sub.name, e.target.value)}
                  className="h-8 text-sm"
                />
              ),
            )}
          </div>
          <div className="flex shrink-0">
            <Button type="button" size="icon" variant="ghost" className="h-8 w-8" disabled={index === 0} onClick={() => move(index, -1)} aria-label="Move up">
              <ArrowUp size={14} />
            </Button>
            <Button type="button" size="icon" variant="ghost" className="h-8 w-8" disabled={index === value.length - 1} onClick={() => move(index, 1)} aria-label="Move down">
              <ArrowDown size={14} />
            </Button>
            <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-red-600" onClick={() => onChange(value.filter((_, i) => i !== index))} aria-label="Remove">
              <Trash2 size={14} />
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={add}>
        <Plus size={14} /> Add
      </Button>
    </div>
  )
}
