"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export function MarkCompleteButton({ topicId }: { topicId: string }) {
  const [completed, setCompleted] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleClick = async () => {
    setSaving(true)
    try {
      const response = await fetch("/api/progress/topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ topicId, completed: !completed }),
      })
      if (response.ok) {
        setCompleted((value) => !value)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <Button variant={completed ? "outline" : "default"} size="sm" onClick={handleClick} disabled={saving}>
      {completed ? "Completed" : "Mark as complete"}
    </Button>
  )
}
