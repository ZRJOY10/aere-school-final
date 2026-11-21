import { getContent } from "@/lib/content/store"
import HeaderClient from "./header-client"

export default async function Header() {
  const site = await getContent("site")
  return <HeaderClient site={site} />
}
