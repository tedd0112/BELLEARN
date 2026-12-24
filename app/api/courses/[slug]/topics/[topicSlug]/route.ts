import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { getSessionUser, requireAdmin } from "@/lib/auth"
import { getCourseBySlug, getTopicBySlugs, userHasPurchased } from "@/lib/queries"
import { topicSchema } from "@/lib/validations"
import { mapTopic } from "@/lib/mappers"
import { handleRouteError, jsonError } from "@/lib/api"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; topicSlug: string }> },
) {
  try {
    const { slug, topicSlug } = await params
    const result = await getTopicBySlugs(slug, topicSlug)
    if (!result) {
      return jsonError("Topic not found", 404)
    }

    const user = await getSessionUser()
    if (!result.coursePublished && user?.role !== "admin") {
      return jsonError("Topic not found", 404)
    }

    const course = await getCourseBySlug(slug, user?.role === "admin")
    if (!course) {
      return jsonError("Course not found", 404)
    }

    const purchased = user ? user.role === "admin" || (await userHasPurchased(user.id, course.id)) : false
    const hasAccess = Boolean(result.topic.previewAllowed) || purchased

    if (user && hasAccess) {
      const sql = getSql()
      await sql`
        INSERT INTO user_progress (user_id, topic_id, last_accessed_at)
        VALUES (${user.id}, ${result.topic.id}, NOW())
        ON CONFLICT (user_id, topic_id)
        DO UPDATE SET last_accessed_at = NOW()
      `
    }

    return NextResponse.json({
      topic: result.topic,
      course,
      hasAccess,
      preview: Boolean(result.topic.previewAllowed),
    })
  } catch (error) {
    console.error(error)
    return jsonError("Unable to load topic", 500)
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string; topicSlug: string }> },
) {
  try {
    await requireAdmin()
    const { slug, topicSlug } = await params
    const result = await getTopicBySlugs(slug, topicSlug)
    if (!result) {
      return jsonError("Topic not found", 404)
    }

    const body = topicSchema.partial().parse(await request.json())
    const sql = getSql()
    const rows = await sql`
      UPDATE topics SET
        title = ${body.title ?? result.topic.title},
        description = ${body.description ?? result.topic.description ?? null},
        pdf_url = ${body.pdfUrl ?? result.topic.pdfUrl},
        order_index = ${body.order ?? result.topic.order},
        is_preview = ${body.previewAllowed ?? result.topic.previewAllowed ?? false}
      WHERE id = ${result.topic.id}
      RETURNING *
    `

    return NextResponse.json({ topic: mapTopic(rows[0] as Record<string, unknown>) })
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return jsonError("Invalid topic details", 400)
    }
    return handleRouteError(error)
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string; topicSlug: string }> },
) {
  try {
    await requireAdmin()
    const { slug, topicSlug } = await params
    const result = await getTopicBySlugs(slug, topicSlug)
    if (!result) {
      return jsonError("Topic not found", 404)
    }

    const sql = getSql()
    await sql`DELETE FROM topics WHERE id = ${result.topic.id}`
    return NextResponse.json({ ok: true })
  } catch (error) {
    return handleRouteError(error)
  }
}
