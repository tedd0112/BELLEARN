import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getSql } from "@/lib/db"
import { hashPassword } from "@/lib/auth"
import { jsonError } from "@/lib/api"
import { getClientIp, rateLimit } from "@/lib/rate-limit"

const schema = z.object({
  token: z.string().min(16),
  password: z.string().min(8).max(100),
})

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`reset:${getClientIp(request)}`, 8, 15 * 60 * 1000)
    if (!limited.ok) {
      return jsonError("Too many reset attempts. Try again later.", 429)
    }

    const body = schema.parse(await request.json())
    const tokenHash = createHash("sha256").update(body.token).digest("hex")
    const sql = getSql()
    const rows = await sql`
      SELECT id, user_id, expires_at, used_at
      FROM password_reset_tokens
      WHERE token_hash = ${tokenHash}
      LIMIT 1
    `

    const record = rows[0]
    if (!record || record.used_at || new Date(String(record.expires_at)).getTime() < Date.now()) {
      return jsonError("This reset link is invalid or has expired", 400)
    }

    const passwordHash = await hashPassword(body.password)
    await sql`
      UPDATE users
      SET password_hash = ${passwordHash}, password_changed_at = NOW()
      WHERE id = ${record.user_id}
    `
    await sql`
      UPDATE password_reset_tokens
      SET used_at = NOW()
      WHERE id = ${record.id}
    `

    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Enter a valid password of at least 8 characters", 400)
    }
    console.error(error)
    return jsonError("Unable to reset password", 500)
  }
}
