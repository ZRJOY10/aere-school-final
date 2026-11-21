import TeachersList from "@/components/teachers/teachers-list"
import { getContent, visible } from "@/lib/content/store"

export default async function TeachersPage() {
  const { teachers } = await getContent("teachers")
  return <TeachersList teachers={visible(teachers)} />
}
