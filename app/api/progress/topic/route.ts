import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { getTopicById, userHasPurchased } from "@/lib/queries"
import { handleRouteError, jsonError } from "@/lib/api"

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const { topicId, completed } = await request.json()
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
    const completionDate = completed ? new Date().toISOString() : null
    const rows = await sql`
      INSERT INTO user_progress (user_id, topic_id, completed, last_accessed_at, completion_date)
      VALUES (${user.id}, ${topicId}, ${Boolean(completed)}, NOW(), ${completionDate})
      ON CONFLICT (user_id, topic_id)
      DO UPDATE SET
        completed = EXCLUDED.completed,
        last_accessed_at = NOW(),
        completion_date = EXCLUDED.completion_date
      RETURNING *
    `

    return NextResponse.json({ progress: rows[0] })
  } catch (error) {
    return handleRouteError(error)
  }
}
