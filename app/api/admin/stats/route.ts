import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { getAdminStats } from "@/lib/queries"
import { handleRouteError } from "@/lib/api"

export async function GET() {
  try {
    await requireAdmin()
    const stats = await getAdminStats()
    return NextResponse.json(stats)
  } catch (error) {
    return handleRouteError(error)
  }
}
