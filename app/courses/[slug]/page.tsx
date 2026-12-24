import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import CourseHero from "@/components/CourseHero"
import TopicList from "@/components/TopicList"
import SEO from "@/components/SEO"
import { getSessionUser } from "@/lib/auth"
import { getCourseBySlug, getTopicsByCourseId, userHasPurchased } from "@/lib/queries"

interface CoursePageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {
  const { slug } = await params
  const course = await getCourseBySlug(slug)

  if (!course) {
    return {
      title: "Course Not Found",
    }
  }

  return {
    title: course.title,
    description: course.description,
  }
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { slug } = await params
  const course = await getCourseBySlug(slug)

  if (!course) {
    notFound()
  }

  const topics = await getTopicsByCourseId(course.id)
  const user = await getSessionUser()
  const isPurchased = user ? user.role === "admin" || (await userHasPurchased(user.id, course.id)) : false

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    provider: {
      "@type": "Organization",
      name: "Bella Institute",
      sameAs: "https://bellainstitute.com",
    },
    offers: {
      "@type": "Offer",
      price: course.priceCents / 100,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    ...(course.instructorName && {
      instructor: {
        "@type": "Person",
        name: course.instructorName,
      },
    }),
  }

  return (
    <>
      <SEO title={course.title} description={course.description} image={course.coverUrl} type="website" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Header />
      <main id="main-content">
        <CourseHero course={course} isPurchased={isPurchased} topicCount={topics.length} />

        <section className="py-12 lg:py-16">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-4">What You'll Learn</h2>
                  <ul className="space-y-3">
                    {[
                      "Comprehensive coverage of all syllabus topics",
                      "Detailed notes with worked examples and clear explanations",
                      "Practice questions and exam strategies to maximize your score",
                      "Downloadable PDF materials for offline study and revision",
                      "Study at your own pace with lifetime access to all materials",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <svg
                          className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <TopicList topics={topics} courseSlug={course.slug} isPurchased={isPurchased} completedTopics={[]} />

                {course.longDescription && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h2 className="text-2xl font-bold mb-4">Course Description</h2>
                    <div className="prose max-w-none">
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                        {course.longDescription}
                      </p>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-2xl font-bold mb-4">Requirements</h2>
                  <ul className="space-y-2 text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>
                        Basic understanding of{" "}
                        {course.category === "IGCSE" ? "secondary school curriculum" : "workplace dynamics"}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>Access to a computer or tablet for viewing PDF materials</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span>Commitment to self-paced learning and practice</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="font-semibold mb-4">This course includes:</h3>
                  <ul className="space-y-3 text-sm">
                    <li>{topics.length} comprehensive topics</li>
                    <li>Downloadable PDF materials</li>
                    <li>Lifetime access</li>
                    <li>Additional course materials</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
        <Footer />
      </main>
    </>
  )
}
