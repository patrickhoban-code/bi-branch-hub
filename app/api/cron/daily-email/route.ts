import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendDailyCheckInEmail } from '@/lib/email'

export async function GET(request: NextRequest) {
  // Verify cron secret for security (optional, for Railway cron)
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Get count of unfinished tasks (not "done")
    const unfinishedTaskCount = await prisma.task.count({
      where: {
        status: {
          not: 'done',
        },
      },
    })

    // Get all users
    const users = await prisma.user.findMany({
      select: {
        email: true,
        name: true,
      },
    })

    // Send email to each user
    const results = await Promise.allSettled(
      users.map((user) =>
        sendDailyCheckInEmail(user.email, unfinishedTaskCount)
      )
    )

    const successful = results.filter((r) => r.status === 'fulfilled').length
    const failed = results.filter((r) => r.status === 'rejected').length

    return NextResponse.json({
      success: true,
      message: `Daily check-in emails sent`,
      unfinishedTasks: unfinishedTaskCount,
      emailsSent: successful,
      emailsFailed: failed,
    })
  } catch (error) {
    console.error('Daily email cron error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  // Allow POST as well for flexibility
  return GET(request)
}
