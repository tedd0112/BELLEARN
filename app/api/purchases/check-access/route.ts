import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import { userHasPurchased } from "@/lib/queries"
import { jsonError } from "@/lib/api"

export async function POST(request: Request) {
  try {
    const { courseId } = await request.json()
    if (!courseId) {
      return jsonError("courseId is required", 400)
    }

    const user = await getSessionUser()
    if (!user) {
      return NextResponse.json({ hasAccess: false })
    }

    if (user.role === "admin") {
      return NextResponse.json({ hasAccess: true })
    }

    const hasAccess = await userHasPurchased(user.id, courseId)
    return NextResponse.json({ hasAccess })
  } catch (error) {
    console.error(error)
    return jsonError("Unable to check access", 500)
  }
}
