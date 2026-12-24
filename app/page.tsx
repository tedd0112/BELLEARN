import Link from "next/link"
import { ArrowRight, BookOpen, Award, Users, Star } from "lucide-react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { CourseCard } from "@/components/CourseCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { listPublishedCourses } from "@/lib/queries"

export default async function HomePage() {
  const allCourses = await listPublishedCourses()
  const featuredCourses = allCourses.filter((course) => course.featured)

  return (
    <>
      <Header />
      <main id="main-content">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-b from-primary/5 to-background py-20 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl lg:text-6xl font-bold text-balance text-foreground mb-6">
                Quality Education for Tomorrow's Leaders
              </h1>
              <p className="text-xl text-muted-foreground text-balance mb-8 leading-relaxed">
                Expert-curated PDF courses for IGCSE revision and professional development. Learn at your own pace with
                comprehensive materials from experienced educators.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/courses">
                  <Button size="lg" className="w-full sm:w-auto">
                    Browse Courses
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <BookOpen className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground mb-2">{allCourses.length}+</div>
                <p className="text-muted-foreground">Expert Courses</p>
              </div>
              <div className="text-center">
                <Users className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground mb-2">1,000+</div>
                <p className="text-muted-foreground">Active Students</p>
              </div>
              <div className="text-center">
                <Award className="h-10 w-10 text-primary mx-auto mb-3" />
                <div className="text-3xl font-bold text-foreground mb-2">98%</div>
                <p className="text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Courses */}
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-2">Featured Courses</h2>
                <p className="text-muted-foreground">Hand-picked courses from our expert instructors</p>
              </div>
              <Link href="/courses" className="hidden md:block">
                <Button variant="outline">
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            <div className="mt-8 text-center md:hidden">
              <Link href="/courses">
                <Button variant="outline">
                  View All Courses
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-16 bg-muted/40">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-foreground text-center mb-12">Course Categories</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Link href="/courses?category=IGCSE">
                <Card className="hover:shadow-lg transition cursor-pointer h-full">
                  <CardContent className="p-8">
                    <BookOpen className="h-12 w-12 text-primary mb-4" />
                    <h3 className="text-2xl font-semibold mb-3">IGCSE Revision</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Comprehensive revision materials for IGCSE Mathematics, Biology, Chemistry, and more. Expert
                      notes, practice questions, and exam strategies.
                    </p>
                    <div className="mt-6 text-primary font-medium flex items-center">
                      Explore IGCSE Courses
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/courses?category=CPD">
                <Card className="hover:shadow-lg transition cursor-pointer h-full">
                  <CardContent className="p-8">
                    <Award className="h-12 w-12 text-primary mb-4" />
                    <h3 className="text-2xl font-semibold mb-3">Professional CPD</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Advance your career with professional development courses in leadership, customer service, and
                      essential business skills.
                    </p>
                    <div className="mt-6 text-primary font-medium flex items-center">
                      Explore CPD Courses
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <Card className="max-w-3xl mx-auto bg-primary text-primary-foreground">
              <CardContent className="p-8 lg:p-12 text-center">
                <Star className="h-12 w-12 mx-auto mb-6" />
                <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
                <p className="text-primary-foreground/90 mb-8 leading-relaxed">
                  Subscribe to our newsletter for new course releases, study tips, and exclusive offers.
                </p>
                <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-primary-foreground text-foreground flex-1"
                    aria-label="Email address"
                  />
                  <Button type="submit" variant="secondary" size="lg">
                    Subscribe
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
