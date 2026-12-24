import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react"
import { getSessionUser } from "@/lib/auth"
import { getSql } from "@/lib/db"
import { getCourseBySlug, getTopicBySlugs, getTopicsByCourseId, userHasPurchased } from "@/lib/queries"
import PDFViewer from "@/components/PDFViewer"
import SEO from "@/components/SEO"
import { MarkCompleteButton } from "@/components/MarkCompleteButton"

interface TopicPageProps {
  params: Promise<{
    slug: string
    topicSlug: string
  }>
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { slug, topicSlug } = await params
  const course = await getCourseBySlug(slug)
  const result = await getTopicBySlugs(slug, topicSlug)

  if (!course || !result || result.topic.courseId !== course.id) {
    notFound()
  }

  const topic = result.topic
  const user = await getSessionUser()
  if (!user) {
    redirect(`/auth/login?redirect=/courses/${slug}/topics/${topicSlug}`)
  }

  const isPurchased = user.role === "admin" || (await userHasPurchased(user.id, course.id))
  const hasAccess = Boolean(topic.previewAllowed) || isPurchased

  if (hasAccess) {
    const sql = getSql()
    await sql`
      INSERT INTO user_progress (user_id, topic_id, last_accessed_at)
      VALUES (${user.id}, ${topic.id}, NOW())
      ON CONFLICT (user_id, topic_id)
      DO UPDATE SET last_accessed_at = NOW()
    `
  }
  const allTopics = await getTopicsByCourseId(course.id)
  const currentIndex = allTopics.findIndex((item) => item.slug === topicSlug)
  const previousTopic = currentIndex > 0 ? allTopics[currentIndex - 1] : null
  const nextTopic = currentIndex < allTopics.length - 1 ? allTopics[currentIndex + 1] : null

  return (
    <>
      <SEO
        title={`${topic.title} - ${course.title}`}
        description={topic.description || `Learn about ${topic.title} in the ${course.title} course.`}
      />

      <div className="min-h-screen bg-background">
        <div className="border-b border-gray-200 bg-white">
          <div className="container mx-auto px-4 py-3">
            <nav className="flex items-center gap-2 text-sm" aria-label="Breadcrumb">
              <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
                Home
              </Link>
              <span className="text-muted-foreground">/</span>
              <Link href="/courses" className="text-muted-foreground hover:text-foreground transition-colors">
                Courses
              </Link>
              <span className="text-muted-foreground">/</span>
              <Link
                href={`/courses/${slug}`}
                className="text-muted-foreground hover:text-foreground transition-colors line-clamp-1"
              >
                {course.title}
              </Link>
              <span className="text-muted-foreground">/</span>
              <span className="text-foreground font-medium line-clamp-1">{topic.title}</span>
            </nav>
          </div>
        </div>

        <div className="border-b border-gray-200 bg-white">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    Topic {currentIndex + 1} of {allTopics.length}
                  </span>
                </div>
                <h1 className="text-3xl font-bold mb-2">{topic.title}</h1>
                {topic.description && <p className="text-muted-foreground max-w-3xl">{topic.description}</p>}
              </div>

              <div className="flex items-center gap-3">
                {hasAccess && <MarkCompleteButton topicId={topic.id} />}
                {isPurchased && (
                  <Link
                    href={`/dashboard/courses/${slug}`}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                  >
                    Course Overview
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <PDFViewer
            pdfUrl={topic.pdfUrl}
            topicId={topic.id}
            title={topic.title}
            isPurchased={hasAccess}
            allowDownload={isPurchased}
          />
        </div>

        <div className="border-t border-gray-200 bg-white">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between gap-4">
              {previousTopic ? (
                <Link
                  href={`/courses/${slug}/topics/${previousTopic.slug}`}
                  className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                  <div className="text-left">
                    <div className="text-xs text-muted-foreground">Previous</div>
                    <div className="text-sm font-medium line-clamp-1">{previousTopic.title}</div>
                  </div>
                </Link>
              ) : (
                <div></div>
              )}

              {nextTopic ? (
                <Link
                  href={`/courses/${slug}/topics/${nextTopic.slug}`}
                  className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors group ml-auto"
                >
                  <div className="text-right">
                    <div className="text-xs text-muted-foreground">Next</div>
                    <div className="text-sm font-medium line-clamp-1">{nextTopic.title}</div>
                  </div>
                  <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              ) : isPurchased ? (
                <Link
                  href={`/dashboard/courses/${slug}`}
                  className="flex items-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors ml-auto"
                >
                  Complete Course
                  <ChevronRight className="h-5 w-5" />
                </Link>
              ) : (
                <div></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
