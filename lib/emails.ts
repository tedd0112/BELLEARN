import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { Resend } from "resend"
import { getAppUrl } from "@/lib/app-url"

function getResend() {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  return new Resend(apiKey)
}

function fromAddress() {
  return process.env.EMAIL_FROM || "Bella Institute <noreply@bellainstitute.com>"
}

function writeLocalOutbox(to: string, subject: string, html: string) {
  try {
    const dir = join(process.cwd(), "storage", "email-outbox")
    mkdirSync(dir, { recursive: true })
    const filename = `${Date.now()}-${to.replace(/[^a-z0-9@._-]/gi, "_")}.json`
    writeFileSync(
      join(dir, filename),
      JSON.stringify({ to, subject, html, createdAt: new Date().toISOString() }, null, 2),
    )
    return true
  } catch (error) {
    console.error("[email] Local outbox unavailable", error)
    return false
  }
}

async function sendEmail(to: string, subject: string, html: string) {
  try {
    const resend = getResend()
    if (!resend) {
      const storedLocally = writeLocalOutbox(to, subject, html)
      if (storedLocally) {
        console.log(`[email] Saved locally for ${to}: ${subject}`)
      } else {
        console.log(`[email] Skipped delivery for ${to}: ${subject}`)
      }
      return { delivered: false, storedLocally }
    }

    await resend.emails.send({
      from: fromAddress(),
      to,
      subject,
      html,
    })
    return { delivered: true, storedLocally: false }
  } catch (error) {
    console.error("[email] Failed to send", error)
    return { delivered: false, storedLocally: false }
  }
}

export async function sendPurchaseConfirmation(to: string, userName: string, courseName: string, courseUrl: string) {
  return sendEmail(
    to,
    `Your course is ready: ${courseName}`,
    `
      <h1>Welcome to ${courseName}!</h1>
      <p>Hi ${userName},</p>
      <p>Thank you for your purchase. Your course is now available.</p>
      <a href="${courseUrl}">Start Learning</a>
    `,
  )
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  return sendEmail(
    to,
    "Reset your password",
    `
      <h1>Reset your password</h1>
      <p>Click the link below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link expires in 1 hour.</p>
    `,
  )
}

export async function sendWelcomeEmail(to: string, userName: string) {
  return sendEmail(
    to,
    "Welcome to Bella Institute",
    `
      <h1>Welcome to Bella Institute!</h1>
      <p>Hi ${userName},</p>
      <p>Thank you for joining us. Explore our courses and start learning today.</p>
      <a href="${getAppUrl()}/courses">Browse Courses</a>
    `,
  )
}
