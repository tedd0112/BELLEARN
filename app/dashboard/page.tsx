"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BookOpen, TrendingUp, Download, Clock } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CourseCard } from "@/components/CourseCard"
import { useUser } from "@/hooks/use-user"
import { usePurchases } from "@/hooks/use-purchases"

type DashboardStats = {
  studyHoursLabel: string
  averageCompletion: number
  recentActivity: Array<{
    kind: string
    title: string
    courseSlug: string
    occurredAt: string
  }>
}

function formatRelativeTime(value: string) {
  const delta = Date.now() - new Date(value).getTime()
  const minutes = Math.max(1, Math.round(delta / 60000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? "" : "s"} ago`
}

export default function DashboardPage() {
  const { user } = useUser()
  const { courses: purchasedCourses, loading } = usePurchases()
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    fetch("/api/dashboard/stats", { credentials: "include" })
      .then((response) => response.json())
      .then((data) => {
        if (data.studyHoursLabel) setStats(data)
      })
      .catch(() => undefined)
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Welcome back, {user?.name?.split(" ")[0]}!</h1>
        <p className="text-muted-foreground">Track your learning progress and access your courses.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{purchasedCourses.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Total enrolled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.studyHoursLabel ?? "0.0h"}</div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.averageCompletion ?? 0}%</div>
            <p className="text-xs text-muted-foreground mt-1">Average completion</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-foreground">My Courses</h2>
          <Link href="/dashboard/courses">
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading your courses...</div>
        ) : purchasedCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchasedCourses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} showCategory />
            ))}
          </div>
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

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentActivity?.length ? (
              stats.recentActivity.map((item) => (
                <div key={`${item.kind}-${item.title}-${item.occurredAt}`} className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {item.kind === "download" ? (
                      <Download className="h-5 w-5 text-primary" />
                    ) : (
                      <BookOpen className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {item.kind === "download" ? "Downloaded" : "Completed"}: {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatRelativeTime(item.occurredAt)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-4">No recent activity</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
