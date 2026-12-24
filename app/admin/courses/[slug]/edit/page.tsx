"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { CourseForm } from "@/components/Admin/CourseForm"
import type { Course, Topic } from "@/lib/types"

export default function EditCoursePage() {
  const params = useParams<{ slug: string }>()
  const [course, setCourse] = useState<Course | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/courses/${params.slug}`, { credentials: "include" })
      const data = await response.json()
      setCourse(data.course ?? null)
      setTopics(data.topics ?? [])
      setLoading(false)
    }

    load()
  }, [params.slug])

  if (loading) {
    return <p className="text-muted-foreground">Loading course...</p>
  }

  if (!course) {
    return <p className="text-muted-foreground">Course not found.</p>
  }

  return (
    <div className="space-y-6">
      <Link href="/admin/courses" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Courses
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Edit Course</h1>
        <p className="text-muted-foreground">Update course details, topics, and materials.</p>
      </div>

      <CourseForm course={course} topics={topics} isEditing />
    </div>
  )
}
