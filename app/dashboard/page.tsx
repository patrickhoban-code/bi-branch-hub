import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

const statusColors: Record<string, string> = {
  active: 'bg-white text-black',
  on_hold: 'bg-gray-600 text-white',
  complete: 'bg-gray-800 text-gray-400',
}

const statusLabels: Record<string, string> = {
  active: 'Active',
  on_hold: 'On Hold',
  complete: 'Complete',
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  const projects = await prisma.project.findMany({
    include: {
      tasks: {
        select: {
          id: true,
          status: true,
        },
      },
    },
    orderBy: {
      updatedAt: 'desc',
    },
  })

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Projects</h1>
            <p className="text-gray-500 mt-1">
              Manage your team&apos;s projects and tasks
            </p>
          </div>
          <Link
            href="/projects/new"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-black bg-white hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black focus:ring-white"
          >
            New Project
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12 bg-gray-900 rounded-lg border border-gray-800">
            <p className="text-gray-500">No projects yet.</p>
            <Link
              href="/projects/new"
              className="mt-4 inline-flex items-center text-white hover:text-gray-300"
            >
              Create your first project
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const totalTasks = project.tasks.length
              const doneTasks = project.tasks.filter(
                (t) => t.status === 'done'
              ).length
              const inProgressTasks = project.tasks.filter(
                (t) => t.status === 'in_progress'
              ).length

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="block bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors border border-gray-800"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between">
                      <h2 className="text-lg font-semibold text-white truncate">
                        {project.name}
                      </h2>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[project.status]}`}
                      >
                        {statusLabels[project.status]}
                      </span>
                    </div>

                    {project.description && (
                      <p className="mt-2 text-sm text-gray-400 line-clamp-2">
                        {project.description}
                      </p>
                    )}

                    {project.clientCompany && (
                      <p className="mt-2 text-sm text-gray-500">
                        Client: {project.clientCompany}
                      </p>
                    )}

                    <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                      <span>
                        {doneTasks}/{totalTasks} tasks done
                      </span>
                      {inProgressTasks > 0 && (
                        <span className="text-white">
                          {inProgressTasks} in progress
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
