"use client"

import { useEffect, useState } from "react"
import type { Course } from "@/lib/types"
import { useUser } from "./use-user"

export function usePurchases() {
  const { user } = useUser()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!user) {
        setCourses([])
        setLoading(false)
        return
      }

      try {
        const response = await fetch("/api/purchases", { credentials: "include" })
        if (!response.ok) {
          setCourses([])
          return
        }
        const data = await response.json()
        setCourses(data.courses ?? [])
      } catch {
        setCourses([])
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [user])

  return { courses, loading }
}
