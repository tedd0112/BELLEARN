"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Users, DollarSign, BookOpen } from "lucide-react"

interface AnalyticsData {
  totalUsers: number
  totalPurchases: number
  totalRevenue: number
  popularCourses: Array<{ id: string; title: string; enrollments: number }>
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsData | null>(null)

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "include" })
      .then((response) => response.json())
      .then((data) => setStats(data))
      .catch(() => setStats(null))
  }, [])

  const averageOrder =
    stats && stats.totalPurchases > 0 ? stats.totalRevenue / stats.totalPurchases / 100 : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Analytics</h1>
        <p className="text-muted-foreground">Monitor platform performance and user engagement.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-primary" />
              Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold mb-2">{stats ? `$${(stats.totalRevenue / 100).toFixed(2)}` : "—"}</p>
            <p className="text-sm text-muted-foreground">Completed purchases</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-primary" />
              Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold mb-2">{stats?.totalUsers ?? "—"}</p>
            <p className="text-sm text-muted-foreground">Registered accounts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="h-5 w-5 text-primary" />
              Course Enrollments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold mb-2">{stats?.totalPurchases ?? "—"}</p>
            <p className="text-sm text-muted-foreground">Completed purchases</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-5 w-5 text-primary" />
              Average Order Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold mb-2">${averageOrder.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Per transaction</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Popular Courses</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.popularCourses?.length ? (
              stats.popularCourses.map((course) => (
                <div key={course.id} className="flex justify-between items-center">
                  <span className="font-medium">{course.title}</span>
                  <span className="text-muted-foreground">{course.enrollments} enrollments</span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No enrollment data yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
