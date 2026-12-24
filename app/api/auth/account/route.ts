import { NextResponse } from "next/server"
import { z } from "zod"
import { getSql } from "@/lib/db"
import { clearSessionCookie, requireUser, verifyPassword } from "@/lib/auth"
import { handleRouteError, jsonError } from "@/lib/api"

const schema = z.object({
  password: z.string().optional(),
  confirm: z.literal("DELETE"),
})

export async function DELETE(request: Request) {
  try {
    const user = await requireUser()
    const body = schema.parse(await request.json())
    const sql = getSql()
    const rows = await sql`SELECT password_hash, role FROM users WHERE id = ${user.id} LIMIT 1`
    const passwordHash = rows[0]?.password_hash ? String(rows[0].password_hash) : null

    if (rows[0]?.role === "admin") {
      return jsonError("Admin accounts cannot be deleted from settings", 403)
    }

    if (passwordHash) {
      if (!body.password || !(await verifyPassword(body.password, passwordHash))) {
        return jsonError("Password is incorrect", 400)
      }
    }

    await sql`DELETE FROM users WHERE id = ${user.id}`
    await clearSessionCookie()
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Type DELETE to confirm account deletion", 400)
    }
    return handleRouteError(error)
  }
}
