import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import ProjectDetails from '@/components/ProjectDetails'

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const { id } = await params
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      tasks: {
        include: {
          assignee: true,
          createdBy: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
      documentLinks: {
        orderBy: {
          createdAt: 'desc',
        },
      },
      contacts: {
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
  })

  if (!project) {
    notFound()
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
    },
  })

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-gray-400 hover:text-white text-sm"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        <ProjectDetails
          project={project}
          users={users}
          currentUserId={session.user.id}
        />
      </main>
    </div>
  )
}
