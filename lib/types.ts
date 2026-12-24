// Core TypeScript interfaces for Bella Institute learning platform

export interface User {
  id: string
  name: string
  email: string
  role: "student" | "admin"
  createdAt: string
}

export interface Course {
  id: string
  slug: string
  title: string
  description: string
  longDescription: string
  priceCents: number
  category: "IGCSE" | "CPD"
  coverUrl?: string
  featured?: boolean
  instructorName?: string
  instructorBio?: string
  published: boolean
  createdAt: string
}

export interface Topic {
  id: string
  courseId: string
  slug: string
  title: string
  description?: string
  pdfUrl: string
  order: number
  previewAllowed?: boolean
}

export interface Purchase {
  id: string
  userId: string
  courseId: string
  pricePaidCents: number
  createdAt: string
  status?: string
}

export interface Download {
  id: string
  userId: string
  topicId: string
  courseId: string
  downloadedAt: string
}

export interface UserProgress {
  userId: string
  courseId: string
  topicId: string
  completed: boolean
  lastAccessedAt: string
}
