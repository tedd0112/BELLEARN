import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { getSessionUser, requireAdmin } from "@/lib/auth"
import { getCourseBySlug, getTopicsByCourseId, userHasPurchased } from "@/lib/queries"
import { courseSchema } from "@/lib/validations"
import { mapCourse } from "@/lib/mappers"
import { handleRouteError, jsonError } from "@/lib/api"

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const user = await getSessionUser()
    const course = await getCourseBySlug(slug, user?.role === "admin")
    if (!course) {
      return jsonError("Course not found", 404)
    }

    const topics = await getTopicsByCourseId(course.id)
    const hasAccess = user ? user.role === "admin" || (await userHasPurchased(user.id, course.id)) : false

    return NextResponse.json({ course, topics, hasAccess })
  } catch (error) {
    console.error(error)
    return jsonError("Unable to load course", 500)
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()
    const { slug } = await params
    const body = courseSchema.partial().parse(await request.json())
    const existing = await getCourseBySlug(slug, true)
    if (!existing) {
      return jsonError("Course not found", 404)
    }

    const sql = getSql()
    const rows = await sql`
      UPDATE courses SET
        title = ${body.title ?? existing.title},
        description = ${body.description ?? existing.description},
        long_description = ${body.longDescription ?? existing.longDescription},
        category = ${body.category ?? existing.category},
        price_cents = ${body.priceCents ?? existing.priceCents},
        cover_url = ${body.coverUrl ?? existing.coverUrl ?? null},
        instructor_name = ${body.instructorName ?? existing.instructorName ?? null},
        instructor_bio = ${body.instructorBio ?? existing.instructorBio ?? null},
        is_published = ${body.published ?? existing.published},
        is_featured = ${body.featured ?? existing.featured ?? false}
      WHERE id = ${existing.id}
      RETURNING *
    `

    return NextResponse.json({ course: mapCourse(rows[0] as Record<string, unknown>) })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid course details", 400)
    }
    return handleRouteError(error)
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()
    const { slug } = await params
    const existing = await getCourseBySlug(slug, true)
    if (!existing) {
      return jsonError("Course not found", 404)
    }

    const sql = getSql()
    await sql`DELETE FROM courses WHERE id = ${existing.id}`
    return NextResponse.json({ ok: true })
  } catch (error) {
    return handleRouteError(error)
  }
}
