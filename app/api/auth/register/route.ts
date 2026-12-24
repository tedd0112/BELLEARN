import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { hashPassword, setSessionCookie } from "@/lib/auth"
import { mapUser } from "@/lib/mappers"
import { registerSchema } from "@/lib/validations"
import { jsonError } from "@/lib/api"
import { sendWelcomeEmail } from "@/lib/emails"
import { getClientIp, rateLimit } from "@/lib/rate-limit"

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`register:${getClientIp(request)}`, 8, 15 * 60 * 1000)
    if (!limited.ok) {
      return jsonError("Too many registration attempts. Try again later.", 429)
    }

    const body = registerSchema.parse(await request.json())
    const email = body.email.toLowerCase()
    const sql = getSql()

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`
    if (existing[0]) {
      return jsonError("An account with this email already exists", 409)
    }

    const passwordHash = await hashPassword(body.password)
    const rows = await sql`
      INSERT INTO users (email, name, password_hash, role)
      VALUES (${email}, ${body.name.trim()}, ${passwordHash}, 'student')
      RETURNING id, email, name, role, created_at
    `

    const user = mapUser(rows[0] as Record<string, unknown>)
    await sql`INSERT INTO user_settings (user_id) VALUES (${user.id}) ON CONFLICT (user_id) DO NOTHING`
    await setSessionCookie(user)
    await sendWelcomeEmail(user.email, user.name)

    return NextResponse.json({ user }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Please check your registration details", 400)
    }
    console.error(error)
    return jsonError("Unable to create account", 500)
  }
}
