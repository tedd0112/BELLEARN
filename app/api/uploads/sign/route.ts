import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { handleRouteError } from "@/lib/api"

export async function POST() {
  try {
    await requireAdmin()
    return NextResponse.json({
      uploadUrl: "/api/uploads",
      method: "POST",
    })
  } catch (error) {
    return handleRouteError(error)
  }
}
