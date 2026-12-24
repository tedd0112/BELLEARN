import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { listUsers } from "@/lib/queries"
import { handleRouteError } from "@/lib/api"

export async function GET() {
  try {
    await requireAdmin()
    const users = await listUsers()
    return NextResponse.json({ users })
  } catch (error) {
    return handleRouteError(error)
  }
}
