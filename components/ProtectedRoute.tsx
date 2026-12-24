"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useUser } from "@/hooks/use-user"

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requireAdmin?: boolean
  redirectTo?: string
}

/**
 * Protected Route component that checks authentication and authorization
 * TODO: Replace with real auth check from Supabase or custom backend
 */
export function ProtectedRoute({
  children,
  requireAuth = true,
  requireAdmin = false,
  redirectTo = "/auth/login",
}: ProtectedRouteProps) {
  const router = useRouter()
  const { user, loading } = useUser()

  useEffect(() => {
    if (loading) return

    // Check if authentication is required and user is not logged in
    if (requireAuth && !user) {
      router.push(redirectTo)
      return
    }

    // Check if admin access is required
    if (requireAdmin && user?.role !== "admin") {
      router.push("/dashboard")
      return
    }
  }, [user, loading, requireAuth, requireAdmin, redirectTo, router])

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Don't render children if auth check fails
  if (requireAuth && !user) {
    return null
  }

  if (requireAdmin && user?.role !== "admin") {
    return null
  }

  return <>{children}</>
}

/**
 * Hook to check if user has purchased a course
 */
export function useHasPurchased(courseId: string): boolean {
  const { user } = useUser()
  const [hasPurchased, setHasPurchased] = useState(false)

  useEffect(() => {
    const checkAccess = async () => {
      if (!user) {
        setHasPurchased(false)
        return
      }

      const response = await fetch("/api/purchases/check-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ courseId }),
      })
      const data = await response.json()
      setHasPurchased(Boolean(data.hasAccess))
    }

    checkAccess()
  }, [user, courseId])

  return hasPurchased
}

/**
 * Component to protect course content based on purchase status
 */
interface ProtectedCourseContentProps {
  courseId: string
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function ProtectedCourseContent({ courseId, children, fallback }: ProtectedCourseContentProps) {
  const { user, loading } = useUser()
  const hasPurchased = useHasPurchased(courseId)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user || !hasPurchased) {
    return (
      fallback || (
        <div className="text-center py-12 text-muted-foreground">
          Please purchase this course to access the content.
        </div>
      )
    )
  }

  return <>{children}</>
}
