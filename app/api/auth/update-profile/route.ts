import { NextResponse } from "next/server"
import { z } from "zod"
import { getSql } from "@/lib/db"
import { requireUser, setSessionCookie } from "@/lib/auth"
import { mapUser } from "@/lib/mappers"
import { handleRouteError, jsonError } from "@/lib/api"

const profileSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email(),
})

export async function PATCH(request: Request) {
  try {
    const user = await requireUser()
    const body = profileSchema.parse(await request.json())
    const sql = getSql()
    const email = body.email.toLowerCase()

    const existing = await sql`SELECT id FROM users WHERE email = ${email} AND id <> ${user.id} LIMIT 1`
    if (existing[0]) {
      return jsonError("That email is already in use", 409)
    }

    const rows = await sql`
      UPDATE users
      SET name = ${body.name.trim()}, email = ${email}
      WHERE id = ${user.id}
      RETURNING id, email, name, role, created_at
    `

    const updated = mapUser(rows[0] as Record<string, unknown>)
    await setSessionCookie(updated)
    return NextResponse.json({ user: updated })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid profile details", 400)
    }
    return handleRouteError(error)
  }
}
