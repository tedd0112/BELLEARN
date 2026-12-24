import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Card, CardContent } from "@/components/ui/card"
import { BookOpen, Users, Award, Target } from "lucide-react"

export const metadata = {
  title: "About Us",
  description: "Learn about Bella Institute's mission to provide quality education through expert-curated courses.",
}

export default function AboutPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <section className="bg-primary/5 py-16 lg:py-24 border-b border-border">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">About Bella Institute</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              We're dedicated to providing accessible, high-quality education through expert-curated PDF courses for
              students and professionals worldwide.
            </p>
          </div>
        </section>

        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-16">
              <Card>
                <CardContent className="p-8">
                  <Target className="h-12 w-12 text-primary mb-4" />
                  <h2 className="text-2xl font-semibold mb-3">Our Mission</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    To make quality education accessible to everyone through comprehensive, affordable PDF-based courses
                    that can be studied anytime, anywhere.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-8">
                  <BookOpen className="h-12 w-12 text-primary mb-4" />
                  <h2 className="text-2xl font-semibold mb-3">What We Offer</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Expert-curated IGCSE revision materials and professional CPD courses created by experienced
                    educators and industry professionals.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12">Why Choose Us</h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <Users className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Expert Instructors</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      All courses are created by experienced educators and industry professionals with proven track
                      records.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Award className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Quality Content</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Comprehensive materials covering all topics with detailed explanations, examples, and practice
                      questions.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <BookOpen className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Flexible Learning</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      Download PDF materials and study at your own pace, on any device, online or offline.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
