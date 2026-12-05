import DocumentForm, { type FormSection } from "@/components/admin/document-form"
import PageHeader from "@/components/admin/page-header"
import type { FieldDef } from "@/components/admin/fields"
import { getContentFresh } from "@/lib/content/store"

function links(name: string, label: string, help?: string): FieldDef {
  return {
    name,
    label,
    type: "list",
    help: help ?? "Links can be a page on this site (e.g. /gallery/photos) or a full web address.",
    fields: [
      { name: "label", label: "Text", type: "text" },
      { name: "href", label: "Link", type: "text" },
    ],
    itemDefaults: { label: "", href: "" },
  }
}

const sections: FormSection[] = [
  {
    title: "Announcement popup",
    description: "A message that pops up once when visitors open the home page. Editing the text shows it again to everyone.",
    fields: [
      { name: "announcementShow", label: "Show popup", type: "checkbox", placeholder: "Show the announcement popup" },
      { name: "announcementTitle", label: "Title", type: "text" },
      { name: "announcementText", label: "Message", type: "textarea", rows: 4 },
      { name: "announcementLinkLabel", label: "Button text", type: "text", placeholder: "e.g. View Results" },
      {
        name: "announcementLink",
        label: "Button link",
        type: "text",
        placeholder: "/#admission-result",
        help: "Use /#admission-result for the results section, /#notices for the notice board, or any web address.",
      },
    ],
  },
  {
    title: "Institute",
    fields: [
      { name: "instituteName", label: "Institute name", type: "text" },
      { name: "shortName", label: "Short name", type: "text", help: "Used in the footer." },
      { name: "eiin", label: "EIIN", type: "text" },
      { name: "logo", label: "Logo", type: "image", folder: "site" },
    ],
  },
  {
    title: "Contact",
    description: "Shown in the contact section at the bottom of the home page.",
    fields: [
      { name: "address", label: "Address", type: "text" },
      { name: "phones", label: "Phone numbers", type: "text", help: "Separate several numbers with commas." },
      { name: "email", label: "Email", type: "text" },
      {
        name: "mapEmbedUrl",
        label: "Google Maps embed link",
        type: "textarea",
        rows: 3,
        help: "In Google Maps: Share → Embed a map → copy only the link inside src=\"…\".",
      },
    ],
  },
  {
    title: "Social media",
    description: "Leave a field empty to hide that icon.",
    fields: [
      { name: "facebook", label: "Facebook page", type: "url" },
      { name: "youtube", label: "YouTube channel", type: "url" },
      { name: "twitter", label: "X (Twitter)", type: "url" },
      { name: "instagram", label: "Instagram", type: "url" },
    ],
  },
  {
    title: "Header",
    fields: [
      {
        name: "topButtons",
        label: "Top buttons",
        type: "list",
        help: "Buttons at the top right. A button whose ID is “login” is also shown on mobile.",
        fields: [
          { name: "label", label: "Text", type: "text" },
          { name: "href", label: "Link", type: "text" },
          {
            name: "variant",
            label: "Style",
            type: "select",
            options: [
              { label: "Green", value: "default" },
              { label: "Red", value: "destructive" },
              { label: "White", value: "outline" },
            ],
          },
          { name: "id", label: "ID", type: "text" },
        ],
        itemDefaults: { id: "", label: "", href: "", variant: "default" },
      },
      {
        name: "navigation",
        label: "Main menu",
        type: "list",
        fields: [
          { name: "label", label: "Text", type: "text" },
          { name: "href", label: "Link", type: "text" },
        ],
        itemDefaults: { id: "", label: "", href: "" },
      },
    ],
  },
  {
    title: "Home page",
    fields: [
      { name: "welcomeTitle", label: "Welcome section title", type: "text" },
      { name: "welcomeText", label: "Welcome section text", type: "textarea", rows: 3 },
      links("quickLinksLeft", "Quick links: left column"),
      links("quickLinksRight", "Quick links: right column"),
      links("importantLinks", "Important links (contact section)"),
    ],
  },
  {
    title: "Footer",
    fields: [
      links("footerQuickLinks", "Quick Links column"),
      links("footerResourceLinks", "Resources column"),
      links("footerBottomLinks", "Bottom links"),
      { name: "copyright", label: "Copyright text", type: "text" },
    ],
  },
  {
    title: "Search engines",
    description: "How the site appears in Google results and browser tabs.",
    fields: [
      { name: "metaTitle", label: "Page title", type: "text" },
      { name: "metaDescription", label: "Description", type: "textarea", rows: 3 },
    ],
  },
]

export default async function SettingsAdminPage() {
  const site = await getContentFresh("site")
  return (
    <>
      <PageHeader title="Site Settings" description="Institute details, contact information, menus and links used across the website." />
      <DocumentForm contentKey="site" initial={site} sections={sections} />
    </>
  )
}
