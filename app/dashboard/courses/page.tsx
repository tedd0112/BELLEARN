"use client"

import Link from "next/link"
import { Search, BookOpen } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { CourseCard } from "@/components/CourseCard"
import { usePurchases } from "@/hooks/use-purchases"
import { useState } from "react"

export default function MyCoursesPage() {
  const { courses: purchasedCourses, loading } = usePurchases()
  const [searchQuery, setSearchQuery] = useState("")

  const filteredCourses = purchasedCourses.filter(
    (course) =>
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">My Courses</h1>
        <p className="text-muted-foreground">Access all your purchased courses and track your progress.</p>
      </div>

      {/* Search */}
      {purchasedCourses.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search your courses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      )}

      {/* Courses Grid */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading your courses...</div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div key={course.id} className="relative">
              <CourseCard course={course} showCategory />
              <Link href={`/dashboard/courses/${course.slug}`} className="absolute inset-0" aria-label={course.title} />
            </div>
          ))}
        </div>
      ) : searchQuery ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No courses found matching "{searchQuery}"</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No courses yet</h3>
            <p className="text-muted-foreground mb-6">Start your learning journey by exploring our course catalog.</p>
            <Link href="/courses">
              <Button>Browse Courses</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
