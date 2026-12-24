"use client"

import Link from "next/link"
import { CheckCircle2, Circle, Lock, FileText } from "lucide-react"
import type { Topic } from "@/lib/types"

interface TopicListProps {
  topics: Topic[]
  courseSlug: string
  isPurchased?: boolean
  completedTopics?: string[]
  className?: string
}

export default function TopicList({
  topics,
  courseSlug,
  isPurchased = false,
  completedTopics = [],
  className = "",
}: TopicListProps) {
  const sortedTopics = [...topics].sort((a, b) => a.order - b.order)

  return (
    <div className={`space-y-2 ${className}`}>
      <h3 className="text-lg font-semibold mb-4">Course Topics</h3>
      <div className="border border-gray-200 rounded-lg divide-y divide-gray-200">
        {sortedTopics.map((topic, index) => {
          const isCompleted = completedTopics.includes(topic.id)
          const isLocked = !isPurchased && !topic.previewAllowed

          return (
            <div
              key={topic.id}
              className={`flex items-center gap-4 p-4 transition-colors ${
                isLocked ? "bg-gray-50" : "hover:bg-gray-50"
              }`}
            >
              {/* Topic number/status icon */}
              <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
                {isLocked ? (
                  <Lock className="h-5 w-5 text-gray-400" aria-label="Locked" />
                ) : isCompleted ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" aria-label="Completed" />
                ) : (
                  <Circle className="h-5 w-5 text-gray-400" aria-label="Not started" />
                )}
              </div>

              {/* Topic content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-muted-foreground">Topic {index + 1}</span>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
                <h4 className="font-medium text-foreground">{topic.title}</h4>
                {topic.description && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{topic.description}</p>
                )}
              </div>

              {/* Action button */}
              <div className="flex-shrink-0">
                {isLocked ? (
                  <button
                    disabled
                    className="px-4 py-2 text-sm font-medium text-gray-400 bg-gray-100 rounded-lg cursor-not-allowed"
                    aria-label="Purchase course to unlock"
                  >
                    Locked
                  </button>
                ) : (
                  <Link
                    href={`/courses/${courseSlug}/topics/${topic.slug}`}
                    className="px-4 py-2 text-sm font-medium text-primary hover:text-primary/90 border border-primary rounded-lg hover:bg-primary/5 transition-colors"
                  >
                    {isCompleted ? "Review" : "Start"}
                  </Link>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Progress summary */}
      {isPurchased && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Your Progress</span>
            <span className="text-sm text-muted-foreground">
              {completedTopics.length} of {topics.length} completed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(completedTopics.length / topics.length) * 100}%` }}
              role="progressbar"
              aria-valuenow={(completedTopics.length / topics.length) * 100}
              aria-valuemin={0}
              aria-valuemax={100}
            ></div>
          </div>
        </div>
      )}

      {/* Purchase CTA for locked topics */}
      {!isPurchased && (
        <div className="mt-4 p-6 bg-primary/5 border border-primary/20 rounded-lg text-center">
          <h4 className="font-semibold text-lg mb-2">Unlock All Topics</h4>
          <p className="text-sm text-muted-foreground mb-4">
            Get full access to all {topics.length} topics and downloadable content
          </p>
          <Link
            href={`/courses/${courseSlug}#purchase`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            Purchase Course
          </Link>
        </div>
      )}
    </div>
  )
}
