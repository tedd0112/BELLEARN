import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { CourseForm } from "@/components/Admin/CourseForm"

export default function NewCoursePage() {
  return (
    <div className="space-y-6">
      <Link href="/admin/courses" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Courses
      </Link>

      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Create New Course</h1>
        <p className="text-muted-foreground">Add a new course with topics and materials.</p>
      </div>

      <CourseForm />
    </div>
  )
}
