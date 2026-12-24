"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import type { Course } from "@/lib/types"

export default function AdminCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [courses, setCourses] = useState<Course[]>([])

  const loadCourses = async () => {
    const response = await fetch("/api/admin/courses", { credentials: "include" })
    const data = await response.json()
    setCourses(data.courses ?? [])
  }

  useEffect(() => {
    loadCourses()
  }, [])

  const handleDelete = async (course: Course) => {
    if (!confirm(`Delete ${course.title}?`)) return
    await fetch(`/api/courses/${course.slug}`, { method: "DELETE", credentials: "include" })
    await loadCourses()
  }

  const filteredCourses = courses.filter(
    (course) =>
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Course Management</h1>
          <p className="text-muted-foreground">Create, edit, and manage your courses.</p>
        </div>
        <Link href="/admin/courses/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Course
          </Button>
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search courses..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {filteredCourses.length > 0 ? (
              filteredCourses.map((course) => (
                <div key={course.id} className="p-6 hover:bg-accent/50 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{course.title}</h3>
                        <Badge variant={course.category === "IGCSE" ? "default" : "secondary"}>{course.category}</Badge>
                        <Badge variant={course.published ? "default" : "secondary"}>
                          {course.published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Price: ${(course.priceCents / 100).toFixed(2)}</span>
                        {course.instructorName && <span>By: {course.instructorName}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/courses/${course.slug}`} target="_blank">
                        <Button variant="ghost" size="sm" aria-label="View course">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/admin/courses/${course.slug}/edit`}>
                        <Button variant="ghost" size="sm" aria-label="Edit course">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" aria-label="Delete course" onClick={() => handleDelete(course)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-muted-foreground">No courses found</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
