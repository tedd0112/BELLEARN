import { createHash, randomBytes } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { getSql } from "@/lib/db"
import { sendPasswordResetEmail } from "@/lib/emails"
import { jsonError } from "@/lib/api"
import { getClientIp, rateLimit } from "@/lib/rate-limit"
import { getAppUrl } from "@/lib/app-url"

const schema = z.object({
  email: z.string().email(),
})

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`forgot:${getClientIp(request)}`, 6, 15 * 60 * 1000)
    if (!limited.ok) {
      return jsonError("Too many reset requests. Try again later.", 429)
    }

    const { email } = schema.parse(await request.json())
    const sql = getSql()
    const rows = await sql`SELECT id, email FROM users WHERE email = ${email.toLowerCase()} LIMIT 1`
    let devResetUrl: string | undefined

    if (rows[0]) {
      const token = randomBytes(32).toString("hex")
      const tokenHash = createHash("sha256").update(token).digest("hex")
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString()

      await sql`
        INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
        VALUES (${rows[0].id}, ${tokenHash}, ${expiresAt})
      `

      const resetUrl = `${getAppUrl()}/auth/reset-password?token=${token}`
      await sendPasswordResetEmail(String(rows[0].email), resetUrl)
      if (process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl
      }
    }

    return NextResponse.json({ ok: true, ...(devResetUrl ? { devResetUrl } : {}) })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Enter a valid email address", 400)
    }
    console.error(error)
    return jsonError("Unable to start password reset", 500)
  }
}
