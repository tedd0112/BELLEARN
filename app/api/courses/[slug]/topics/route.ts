import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { getSessionUser, requireAdmin } from "@/lib/auth"
import { getCourseBySlug, getTopicsByCourseId } from "@/lib/queries"
import { topicSchema } from "@/lib/validations"
import { mapTopic, slugify } from "@/lib/mappers"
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
    return NextResponse.json({ topics })
  } catch (error) {
    console.error(error)
    return jsonError("Unable to load topics", 500)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await requireAdmin()
    const { slug } = await params
    const course = await getCourseBySlug(slug, true)
    if (!course) {
      return jsonError("Course not found", 404)
    }

    const body = topicSchema.parse(await request.json())
    const sql = getSql()
    const existingTopics = await getTopicsByCourseId(course.id)
    const order = body.order ?? existingTopics.length + 1
    const topicSlug = body.slug?.trim() || slugify(body.title)

    const rows = await sql`
      INSERT INTO topics (course_id, slug, title, description, pdf_url, order_index, is_preview)
      VALUES (
        ${course.id},
        ${topicSlug},
        ${body.title},
        ${body.description ?? null},
        ${body.pdfUrl},
        ${order},
        ${body.previewAllowed ?? false}
      )
      RETURNING *
    `

    return NextResponse.json({ topic: mapTopic(rows[0] as Record<string, unknown>) }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid topic details", 400)
    }
    return handleRouteError(error)
  }
}
