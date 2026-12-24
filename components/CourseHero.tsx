import Image from "next/image"
import Link from "next/link"
import { Users, BookOpen, Star } from "lucide-react"
import type { Course } from "@/lib/types"

interface CourseHeroProps {
  course: Course
  isPurchased?: boolean
  enrollmentCount?: number
  rating?: number
  reviewCount?: number
  topicCount?: number
}

export default function CourseHero({
  course,
  isPurchased = false,
  enrollmentCount = 0,
  rating = 4.8,
  reviewCount = 0,
  topicCount = 0,
}: CourseHeroProps) {
  const formattedPrice = (course.priceCents / 100).toFixed(2)

  return (
    <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-b border-gray-200">
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Course info */}
          <div className="lg:col-span-2">
            <div className="mb-4">
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                {course.category}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-balance">{course.title}</h1>
            <p className="text-xl text-muted-foreground mb-6 text-pretty">{course.description}</p>

            {/* Course stats */}
            <div className="flex flex-wrap items-center gap-6 mb-6">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                <span className="font-semibold">{rating}</span>
                <span className="text-muted-foreground">({reviewCount} reviews)</span>
              </div>

              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <span className="text-muted-foreground">{enrollmentCount.toLocaleString()} students</span>
              </div>

              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-muted-foreground" />
                <span className="text-muted-foreground">{topicCount} topics</span>
              </div>
            </div>

            {/* Instructor info */}
            {course.instructorName && (
              <div className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200">
                <div className="flex-shrink-0">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-lg font-semibold text-primary">{course.instructorName.charAt(0)}</span>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Instructor</div>
                  <div className="font-semibold">{course.instructorName}</div>
                  {course.instructorBio && (
                    <div className="text-sm text-muted-foreground">{course.instructorBio}</div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Purchase card */}
          <div className="lg:col-span-1">
            <div className="sticky top-4 bg-white rounded-lg border border-gray-200 shadow-lg p-6" id="purchase">
              {course.coverUrl ? (
                <div className="relative aspect-video mb-6 rounded-lg overflow-hidden">
                  <Image src={course.coverUrl || "/placeholder.svg"} alt={course.title} fill className="object-cover" />
                </div>
              ) : (
                <div className="aspect-video mb-6 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <BookOpen className="h-16 w-16 text-primary" />
                </div>
              )}

              {isPurchased ? (
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
                    <p className="text-green-800 font-medium mb-1">You own this course</p>
                    <p className="text-sm text-green-700">Full access to all content</p>
                  </div>
                  <Link
                    href={`/dashboard/courses/${course.slug}`}
                    className="block w-full px-6 py-3 bg-primary text-primary-foreground text-center rounded-lg hover:bg-primary/90 transition-colors font-medium"
                  >
                    Go to Course
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-4xl font-bold mb-1">${formattedPrice}</div>
                    <div className="text-sm text-muted-foreground">One-time payment</div>
                  </div>

                  <Link
                    href={`/checkout?courseId=${course.id}`}
                    className="block w-full px-6 py-3 bg-primary text-primary-foreground text-center rounded-lg hover:bg-primary/90 transition-colors font-medium"
                  >
                    Buy Now
                  </Link>

                  <div className="text-center text-sm text-muted-foreground">30-day money-back guarantee</div>

                  <div className="pt-4 border-t border-gray-200 space-y-3">
                    <h4 className="font-semibold text-sm">This course includes:</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {topicCount} comprehensive topics
                      </li>
                      <li className="flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Downloadable PDF materials
                      </li>
                      <li className="flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Lifetime access
                      </li>
                      <li className="flex items-center gap-2">
                        <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Certificate of completion
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
