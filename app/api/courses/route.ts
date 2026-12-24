import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { requireAdmin } from "@/lib/auth"
import { listPublishedCourses } from "@/lib/queries"
import { courseSchema } from "@/lib/validations"
import { mapCourse, slugify } from "@/lib/mappers"
import { handleRouteError, jsonError } from "@/lib/api"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const courses = await listPublishedCourses({
      category: searchParams.get("category"),
      search: searchParams.get("search"),
    })
    return NextResponse.json({ courses })
  } catch (error) {
    console.error(error)
    return jsonError("Unable to load courses", 500)
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin()
    const body = courseSchema.parse(await request.json())
    const sql = getSql()
    const slug = body.slug?.trim() || slugify(body.title)

    const rows = await sql`
      INSERT INTO courses (
        slug, title, description, long_description, category, price_cents, cover_url,
        instructor_name, instructor_bio, is_published, is_featured
      ) VALUES (
        ${slug},
        ${body.title},
        ${body.description},
        ${body.longDescription ?? body.description},
        ${body.category},
        ${body.priceCents},
        ${body.coverUrl ?? null},
        ${body.instructorName ?? null},
        ${body.instructorBio ?? null},
        ${body.published ?? false},
        ${body.featured ?? false}
      )
      RETURNING *
    `

    return NextResponse.json({ course: mapCourse(rows[0] as Record<string, unknown>) }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid course details", 400)
    }
    return handleRouteError(error)
  }
}
