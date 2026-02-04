import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

export async function sendDailyCheckInEmail(
  to: string,
  unfinishedTaskCount: number
) {
  if (!resend) {
    console.warn('RESEND_API_KEY not configured, skipping email')
    return null
  }

  const appUrl = process.env.APP_URL || 'http://localhost:3000'

  const { data, error } = await resend.emails.send({
    from: 'BI Branch <noreply@bibranch.com>',
    to,
    subject: 'BI Branch Check-in',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>BI Branch Check-in</h2>
        <p>Time to check in with BI Branch - there are <strong>${unfinishedTaskCount}</strong> unfinished tasks.</p>
        <p>
          <a href="${appUrl}/dashboard" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
            View Dashboard
          </a>
        </p>
      </div>
    `,
  })

  if (error) {
    console.error('Failed to send email:', error)
    throw error
  }

  return data
}
