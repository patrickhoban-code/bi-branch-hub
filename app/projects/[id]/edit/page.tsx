import { redirect } from 'next/navigation'

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  // Redirect to project detail page - editing is now done via modal
  redirect(`/projects/${id}`)
}
