import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const registerSchema = z.object({
  name: z.string().min(2).max(255),
  email: z.string().email(),
  password: z.string().min(8).max(100),
})

export const courseSchema = z.object({
  title: z.string().min(3).max(500),
  description: z.string().min(10),
  longDescription: z.string().optional(),
  priceCents: z.number().int().min(0).max(1000000),
  category: z.enum(["IGCSE", "CPD"]),
  coverUrl: z.string().optional(),
  instructorName: z.string().optional(),
  instructorBio: z.string().optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  slug: z.string().optional(),
})

export const topicSchema = z.object({
  title: z.string().min(2).max(500),
  slug: z.string().optional(),
  description: z.string().optional(),
  pdfUrl: z.string().min(1),
  order: z.number().int().min(1).optional(),
  previewAllowed: z.boolean().optional(),
})
