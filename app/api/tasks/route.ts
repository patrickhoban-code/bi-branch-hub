import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()

    const task = await prisma.task.create({
      data: {
        name: body.name,
        status: body.status || 'not_started',
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        description: body.description,
        projectId: body.projectId,
        assigneeId: body.assigneeId || null,
        createdById: session.user.id,
      },
      include: {
        assignee: true,
        createdBy: true,
      },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
