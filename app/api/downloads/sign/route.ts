import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { getTopicById, userHasPurchased } from "@/lib/queries"
import { createSignedFileUrl } from "@/lib/storage"
import { handleRouteError, jsonError } from "@/lib/api"

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const { topicId } = await request.json()
    if (!topicId) {
      return jsonError("topicId is required", 400)
    }

    const topic = await getTopicById(topicId)
    if (!topic) {
      return jsonError("Topic not found", 404)
    }

    const hasAccess = user.role === "admin" || topic.previewAllowed || (await userHasPurchased(user.id, topic.courseId))
    if (!hasAccess) {
      return jsonError("Access denied", 403)
    }

    const sql = getSql()
    await sql`
      INSERT INTO downloads (user_id, topic_id)
      VALUES (${user.id}, ${topic.id})
    `

    return NextResponse.json({
      url: createSignedFileUrl(topic.pdfUrl, 3600),
      signedUrl: createSignedFileUrl(topic.pdfUrl, 3600),
    })
  } catch (error) {
    return handleRouteError(error)
  }
}

export async function GET(request: Request) {
  try {
    const user = await requireUser()
    const { searchParams } = new URL(request.url)
    const topicId = searchParams.get("topicId")
    const url = searchParams.get("url")

    const sql = getSql()
    let topic = topicId ? await getTopicById(topicId) : null

    if (!topic && url) {
      const rows = await sql`SELECT * FROM topics WHERE pdf_url = ${url} LIMIT 1`
      topic = rows[0]
        ? {
            id: String(rows[0].id),
            courseId: String(rows[0].course_id),
            slug: String(rows[0].slug),
            title: String(rows[0].title),
            pdfUrl: String(rows[0].pdf_url),
            order: Number(rows[0].order_index),
            previewAllowed: Boolean(rows[0].is_preview),
          }
        : null
    }

    if (!topic) {
      return jsonError("Topic not found", 404)
    }

    const hasAccess = user.role === "admin" || topic.previewAllowed || (await userHasPurchased(user.id, topic.courseId))
    if (!hasAccess) {
      return jsonError("Access denied", 403)
    }

    await sql`
      INSERT INTO downloads (user_id, topic_id)
      VALUES (${user.id}, ${topic.id})
    `

    const signedUrl = createSignedFileUrl(topic.pdfUrl, 3600)
    return NextResponse.json({ url: signedUrl, signedUrl })
  } catch (error) {
    return handleRouteError(error)
  }
}
