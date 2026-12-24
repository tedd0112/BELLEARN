import { notFound, redirect } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, PlayCircle, Download, ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { getSessionUser } from "@/lib/auth"
import { getCourseBySlug, getCourseProgress, getTopicsByCourseId, userHasPurchased } from "@/lib/queries"

interface DashboardCoursePageProps {
  params: Promise<{ slug: string }>
}

export default async function DashboardCoursePage({ params }: DashboardCoursePageProps) {
  const { slug } = await params
  const user = await getSessionUser()
  if (!user) {
    redirect(`/auth/login?redirect=/dashboard/courses/${slug}`)
  }

  const course = await getCourseBySlug(slug)
  if (!course) {
    notFound()
  }

  const purchased = user.role === "admin" || (await userHasPurchased(user.id, course.id))
  if (!purchased) {
    redirect(`/courses/${slug}`)
  }

  const topics = await getTopicsByCourseId(course.id)
  const progress = await getCourseProgress(user.id, course.id)
  const completedIds = new Set(progress.filter((item) => item.completed).map((item) => item.topicId))
  const completedTopics = completedIds.size
  const progressPercentage = topics.length ? Math.round((completedTopics / topics.length) * 100) : 0

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/courses"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to My Courses
      </Link>

      <div>
        <Badge className="mb-3" variant={course.category === "IGCSE" ? "default" : "secondary"}>
          {course.category}
        </Badge>
        <h1 className="text-3xl font-bold text-foreground mb-2">{course.title}</h1>
        <p className="text-muted-foreground">{course.description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">
                {completedTopics} of {topics.length} topics completed
              </span>
              <span className="font-medium">{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Course Topics</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {topics.map((topic, index) => {
              const isCompleted = completedIds.has(topic.id)

              return (
                <li
                  key={topic.id}
                  className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-accent/50 transition"
                >
                  <div
                    className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {index + 1}. {topic.title}
                    </p>
                    {isCompleted && <p className="text-xs text-muted-foreground mt-1">Completed</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/courses/${course.slug}/topics/${topic.slug}`}>
                      <Button variant={isCompleted ? "outline" : "default"} size="sm">
                        {isCompleted ? "Review" : "Start"}
                      </Button>
                    </Link>
                    <Link href={`/courses/${course.slug}/topics/${topic.slug}`}>
                      <Button variant="ghost" size="sm" aria-label={`Download ${topic.title}`}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
