import { getSql } from "@/lib/db"
import { mapCourse, mapProgress, mapPurchase, mapTopic, mapUser } from "@/lib/mappers"
import type { Course, Purchase, Topic, User, UserProgress } from "@/lib/types"

export async function listPublishedCourses(options?: { category?: string | null; search?: string | null }) {
  const sql = getSql()
  const category = options?.category || null
  const search = options?.search ? `%${options.search}%` : null

  const rows = await sql`
    SELECT c.*, COUNT(t.id)::int AS topic_count
    FROM courses c
    LEFT JOIN topics t ON t.course_id = c.id
    WHERE c.is_published = true
      AND (${category}::text IS NULL OR c.category = ${category})
      AND (
        ${search}::text IS NULL
        OR c.title ILIKE ${search}
        OR c.description ILIKE ${search}
      )
    GROUP BY c.id
    ORDER BY c.is_featured DESC, c.created_at DESC
  `

  return rows.map((row) => mapCourse(row as Record<string, unknown>))
}

export async function listAllCourses() {
  const sql = getSql()
  const rows = await sql`
    SELECT c.*, COUNT(t.id)::int AS topic_count
    FROM courses c
    LEFT JOIN topics t ON t.course_id = c.id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `
  return rows.map((row) => mapCourse(row as Record<string, unknown>))
}

export async function getCourseBySlug(slug: string, includeUnpublished = false) {
  const sql = getSql()
  const rows = includeUnpublished
    ? await sql`SELECT * FROM courses WHERE slug = ${slug} LIMIT 1`
    : await sql`SELECT * FROM courses WHERE slug = ${slug} AND is_published = true LIMIT 1`

  return rows[0] ? mapCourse(rows[0] as Record<string, unknown>) : null
}

export async function getCourseById(id: string) {
  const sql = getSql()
  const rows = await sql`SELECT * FROM courses WHERE id = ${id} LIMIT 1`
  return rows[0] ? mapCourse(rows[0] as Record<string, unknown>) : null
}

export async function getTopicsByCourseId(courseId: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT * FROM topics
    WHERE course_id = ${courseId}
    ORDER BY order_index ASC
  `
  return rows.map((row) => mapTopic(row as Record<string, unknown>))
}

export async function getTopicBySlugs(courseSlug: string, topicSlug: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT t.*, c.slug AS course_slug, c.is_published
    FROM topics t
    JOIN courses c ON c.id = t.course_id
    WHERE c.slug = ${courseSlug} AND t.slug = ${topicSlug}
    LIMIT 1
  `
  if (!rows[0]) return null
  return {
    topic: mapTopic(rows[0] as Record<string, unknown>),
    coursePublished: Boolean(rows[0].is_published),
  }
}

export async function getTopicById(topicId: string) {
  const sql = getSql()
  const rows = await sql`SELECT * FROM topics WHERE id = ${topicId} LIMIT 1`
  return rows[0] ? mapTopic(rows[0] as Record<string, unknown>) : null
}

export async function userHasPurchased(userId: string, courseId: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT id FROM purchases
    WHERE user_id = ${userId} AND course_id = ${courseId} AND status = 'completed'
    LIMIT 1
  `
  return Boolean(rows[0])
}

export async function getUserPurchases(userId: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT p.*, c.slug AS course_slug
    FROM purchases p
    JOIN courses c ON c.id = p.course_id
    WHERE p.user_id = ${userId} AND p.status = 'completed'
    ORDER BY p.created_at DESC
  `
  return rows.map((row) => mapPurchase(row as Record<string, unknown>))
}

export async function getPurchasedCourses(userId: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT c.*
    FROM purchases p
    JOIN courses c ON c.id = p.course_id
    WHERE p.user_id = ${userId} AND p.status = 'completed'
    ORDER BY p.created_at DESC
  `
  return rows.map((row) => mapCourse(row as Record<string, unknown>))
}

export async function getUserProgress(userId: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT up.*, t.course_id
    FROM user_progress up
    JOIN topics t ON t.id = up.topic_id
    WHERE up.user_id = ${userId}
  `
  return rows.map((row) => mapProgress(row as Record<string, unknown>))
}

export async function getCourseProgress(userId: string, courseId: string) {
  const sql = getSql()
  const rows = await sql`
    SELECT up.*, t.course_id
    FROM user_progress up
    JOIN topics t ON t.id = up.topic_id
    WHERE up.user_id = ${userId} AND t.course_id = ${courseId}
  `
  return rows.map((row) => mapProgress(row as Record<string, unknown>))
}

export async function listUsers() {
  const sql = getSql()
  const rows = await sql`
    SELECT id, email, name, role, created_at
    FROM users
    ORDER BY created_at DESC
  `
  return rows.map((row) => mapUser(row as Record<string, unknown>))
}

export async function getAdminStats() {
  const sql = getSql()
  const [users, courses, purchases, revenue, recent, popular] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM users`,
    sql`SELECT COUNT(*)::int AS count FROM courses`,
    sql`SELECT COUNT(*)::int AS count FROM purchases WHERE status = 'completed'`,
    sql`SELECT COALESCE(SUM(amount_cents), 0)::int AS total FROM purchases WHERE status = 'completed'`,
    sql`
      SELECT p.*, u.name AS user_name, u.email AS user_email, c.title AS course_title
      FROM purchases p
      JOIN users u ON u.id = p.user_id
      JOIN courses c ON c.id = p.course_id
      WHERE p.status = 'completed'
      ORDER BY p.created_at DESC
      LIMIT 10
    `,
    sql`
      SELECT c.id, c.title, COUNT(p.id)::int AS enrollments
      FROM courses c
      LEFT JOIN purchases p ON p.course_id = c.id AND p.status = 'completed'
      GROUP BY c.id
      ORDER BY enrollments DESC, c.title ASC
      LIMIT 5
    `,
  ])

  return {
    totalUsers: users[0]?.count ?? 0,
    totalCourses: courses[0]?.count ?? 0,
    totalPurchases: purchases[0]?.count ?? 0,
    totalRevenue: revenue[0]?.total ?? 0,
    recentPurchases: recent,
    popularCourses: popular,
  }
}

export type { Course, Purchase, Topic, User, UserProgress }
