import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getUserProgress } from "@/lib/queries"
import { handleRouteError } from "@/lib/api"

export async function GET() {
  try {
    const user = await requireUser()
    const progress = await getUserProgress(user.id)
    return NextResponse.json({ progress })
  } catch (error) {
    return handleRouteError(error)
  }
}
