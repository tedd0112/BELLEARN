import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { handleRouteError } from "@/lib/api"

export async function GET() {
  try {
    const user = await requireUser()
    const sql = getSql()

    const [study, completion, activity] = await Promise.all([
      sql`
        SELECT COALESCE(SUM(COALESCE(t.duration_minutes, 15)), 0)::int AS minutes
        FROM user_progress up
        JOIN topics t ON t.id = up.topic_id
        WHERE up.user_id = ${user.id}
          AND up.completed = true
          AND COALESCE(up.completion_date, up.last_accessed_at, up.updated_at) >= date_trunc('month', NOW())
      `,
      sql`
        SELECT
          COALESCE(AVG(course_progress.percent), 0)::int AS average_completion
        FROM (
          SELECT
            c.id,
            CASE
              WHEN COUNT(t.id) = 0 THEN 0
              ELSE ROUND(100.0 * COUNT(up.id) FILTER (WHERE up.completed = true) / COUNT(t.id))
            END AS percent
          FROM purchases p
          JOIN courses c ON c.id = p.course_id
          LEFT JOIN topics t ON t.course_id = c.id
          LEFT JOIN user_progress up ON up.topic_id = t.id AND up.user_id = ${user.id}
          WHERE p.user_id = ${user.id} AND p.status = 'completed'
          GROUP BY c.id
        ) AS course_progress
      `,
      sql`
        SELECT * FROM (
          SELECT
            'completed'::text AS kind,
            t.title AS title,
            c.slug AS course_slug,
            COALESCE(up.completion_date, up.last_accessed_at, up.updated_at) AS occurred_at
          FROM user_progress up
          JOIN topics t ON t.id = up.topic_id
          JOIN courses c ON c.id = t.course_id
          WHERE up.user_id = ${user.id} AND up.completed = true
          UNION ALL
          SELECT
            'download'::text AS kind,
            t.title AS title,
            c.slug AS course_slug,
            d.downloaded_at AS occurred_at
          FROM downloads d
          JOIN topics t ON t.id = d.topic_id
          JOIN courses c ON c.id = t.course_id
          WHERE d.user_id = ${user.id}
        ) events
        ORDER BY occurred_at DESC
        LIMIT 8
      `,
    ])

    const minutes = Number(study[0]?.minutes ?? 0)
    return NextResponse.json({
      studyMinutes: minutes,
      studyHoursLabel: `${(minutes / 60).toFixed(1)}h`,
      averageCompletion: Number(completion[0]?.average_completion ?? 0),
      recentActivity: activity.map((row) => ({
        kind: String(row.kind),
        title: String(row.title),
        courseSlug: String(row.course_slug),
        occurredAt: new Date(String(row.occurred_at)).toISOString(),
      })),
    })
  } catch (error) {
    return handleRouteError(error)
  }
}
