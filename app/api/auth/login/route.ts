import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { setSessionCookie, verifyPassword } from "@/lib/auth"
import { mapUser } from "@/lib/mappers"
import { loginSchema } from "@/lib/validations"
import { jsonError } from "@/lib/api"
import { getClientIp, rateLimit } from "@/lib/rate-limit"

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`login:${getClientIp(request)}`, 10, 15 * 60 * 1000)
    if (!limited.ok) {
      return jsonError("Too many login attempts. Try again later.", 429)
    }

    const body = loginSchema.parse(await request.json())
    const sql = getSql()
    const rows = await sql`
      SELECT id, email, name, role, created_at, password_hash
      FROM users
      WHERE email = ${body.email.toLowerCase()}
      LIMIT 1
    `

    const userRow = rows[0]
    if (!userRow || !userRow.password_hash || !(await verifyPassword(body.password, String(userRow.password_hash)))) {
      return jsonError("Invalid credentials", 401)
    }

    const user = mapUser(userRow as Record<string, unknown>)
    await setSessionCookie(user)
    return NextResponse.json({ user })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid login details", 400)
    }
    console.error(error)
    return jsonError("Unable to log in", 500)
  }
}
