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

    const documentLink = await prisma.documentLink.create({
      data: {
        label: body.label,
        url: body.url,
        projectId: body.projectId,
      },
    })

    return NextResponse.json(documentLink, { status: 201 })
  } catch (error) {
    console.error('Create document link error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
