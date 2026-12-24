import type { Course, Download, Purchase, Topic, User, UserProgress } from "@/lib/types"

export function mapUser(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    role: row.role === "admin" ? "admin" : "student",
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export function mapCourse(row: Record<string, unknown>): Course {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description),
    longDescription: String(row.long_description ?? row.description ?? ""),
    priceCents: Number(row.price_cents),
    category: row.category === "CPD" ? "CPD" : "IGCSE",
    coverUrl: row.cover_url ? String(row.cover_url) : undefined,
    featured: Boolean(row.is_featured),
    instructorName: row.instructor_name ? String(row.instructor_name) : undefined,
    instructorBio: row.instructor_bio ? String(row.instructor_bio) : undefined,
    published: Boolean(row.is_published),
    createdAt: new Date(String(row.created_at)).toISOString(),
  }
}

export function mapTopic(row: Record<string, unknown>): Topic {
  return {
    id: String(row.id),
    courseId: String(row.course_id),
    slug: String(row.slug),
    title: String(row.title),
    description: row.description ? String(row.description) : undefined,
    pdfUrl: String(row.pdf_url),
    order: Number(row.order_index),
    previewAllowed: Boolean(row.is_preview),
  }
}

export function mapPurchase(row: Record<string, unknown>): Purchase {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    courseId: String(row.course_id),
    pricePaidCents: Number(row.amount_cents),
    createdAt: new Date(String(row.created_at)).toISOString(),
    status: String(row.status ?? "completed"),
  }
}

export function mapProgress(row: Record<string, unknown>): UserProgress {
  return {
    userId: String(row.user_id),
    courseId: String(row.course_id ?? ""),
    topicId: String(row.topic_id),
    completed: Boolean(row.completed),
    lastAccessedAt: row.last_accessed_at ? new Date(String(row.last_accessed_at)).toISOString() : "",
  }
}

export function mapDownload(row: Record<string, unknown>): Download {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    topicId: String(row.topic_id),
    courseId: String(row.course_id ?? ""),
    downloadedAt: new Date(String(row.downloaded_at)).toISOString(),
  }
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
