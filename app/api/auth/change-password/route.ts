import { NextResponse } from "next/server"
import { z } from "zod"
import { getSql } from "@/lib/db"
import { hashPassword, requireUser, verifyPassword } from "@/lib/auth"
import { handleRouteError, jsonError } from "@/lib/api"
import { getClientIp, rateLimit } from "@/lib/rate-limit"

const schema = z.object({
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8).max(100),
})

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`change-password:${getClientIp(request)}`, 8, 15 * 60 * 1000)
    if (!limited.ok) {
      return jsonError("Too many attempts. Try again later.", 429)
    }

    const user = await requireUser()
    const body = schema.parse(await request.json())
    const sql = getSql()
    const rows = await sql`SELECT password_hash FROM users WHERE id = ${user.id} LIMIT 1`
    const passwordHash = rows[0]?.password_hash ? String(rows[0].password_hash) : null

    if (passwordHash) {
      if (!body.currentPassword || !(await verifyPassword(body.currentPassword, passwordHash))) {
        return jsonError("Current password is incorrect", 400)
      }
    }

    const nextHash = await hashPassword(body.newPassword)
    await sql`
      UPDATE users
      SET password_hash = ${nextHash}, password_changed_at = NOW()
      WHERE id = ${user.id}
    `

    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Enter a valid new password of at least 8 characters", 400)
    }
    return handleRouteError(error)
  }
}
