"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Users, DollarSign, TrendingUp } from "lucide-react"

interface AdminStats {
  totalUsers: number
  totalCourses: number
  totalPurchases: number
  totalRevenue: number
  recentPurchases: Array<{
    id: string
    user_name: string
    course_title: string
    created_at: string
  }>
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "include" })
      .then((response) => response.json())
      .then((data) => setStats(data))
      .catch(() => setStats(null))
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage your learning platform and monitor performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalCourses ?? "—"}</div>
            <p className="text-xs text-muted-foreground mt-1">All courses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalUsers ?? "—"}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered students</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? `$${(stats.totalRevenue / 100).toFixed(2)}` : "—"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Completed purchases</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Purchases</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalPurchases ?? "—"}</div>
            <p className="text-xs text-muted-foreground mt-1">Completed orders</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentPurchases?.length ? (
              stats.recentPurchases.map((purchase) => (
                <div key={purchase.id} className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="font-medium">Course purchased</p>
                    <p className="text-sm text-muted-foreground">
                      {purchase.user_name} bought {purchase.course_title}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(purchase.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No recent purchases yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
