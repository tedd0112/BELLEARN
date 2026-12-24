import { NextResponse } from "next/server"
import { z } from "zod"
import { getSql } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { handleRouteError, jsonError } from "@/lib/api"

const settingsSchema = z.object({
  emailNotifications: z.boolean(),
  courseUpdates: z.boolean(),
  promotionalEmails: z.boolean(),
  language: z.string().min(2).max(10),
})

export async function GET() {
  try {
    const user = await requireUser()
    const sql = getSql()
    const rows = await sql`SELECT * FROM user_settings WHERE user_id = ${user.id} LIMIT 1`
    const row = rows[0]
    return NextResponse.json({
      settings: {
        emailNotifications: row ? Boolean(row.email_notifications) : true,
        courseUpdates: row ? Boolean(row.course_updates) : true,
        promotionalEmails: row ? Boolean(row.promotional_emails) : false,
        language: row ? String(row.language) : "en",
      },
    })
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser()
    const body = settingsSchema.parse(await request.json())
    const sql = getSql()
    await sql`
      INSERT INTO user_settings (user_id, email_notifications, course_updates, promotional_emails, language)
      VALUES (${user.id}, ${body.emailNotifications}, ${body.courseUpdates}, ${body.promotionalEmails}, ${body.language})
      ON CONFLICT (user_id) DO UPDATE SET
        email_notifications = EXCLUDED.email_notifications,
        course_updates = EXCLUDED.course_updates,
        promotional_emails = EXCLUDED.promotional_emails,
        language = EXCLUDED.language,
        updated_at = NOW()
    `
    return NextResponse.json({ settings: body })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid settings", 400)
    }
    return handleRouteError(error)
  }
}
