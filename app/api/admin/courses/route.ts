import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { listAllCourses } from "@/lib/queries"
import { handleRouteError } from "@/lib/api"

export async function GET() {
  try {
    await requireAdmin()
    const courses = await listAllCourses()
    return NextResponse.json({ courses })
  } catch (error) {
    return handleRouteError(error)
  }
}
