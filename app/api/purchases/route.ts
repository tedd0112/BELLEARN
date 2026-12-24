import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getPurchasedCourses, getUserPurchases } from "@/lib/queries"
import { handleRouteError } from "@/lib/api"

export async function GET() {
  try {
    const user = await requireUser()
    const [purchases, courses] = await Promise.all([getUserPurchases(user.id), getPurchasedCourses(user.id)])
    return NextResponse.json({ purchases, courses })
  } catch (error) {
    return handleRouteError(error)
  }
}
