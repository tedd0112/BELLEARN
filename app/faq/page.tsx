import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export const metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Bella Institute courses, purchases, and platform features.",
}

export default function FAQPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <section className="bg-primary/5 py-16 border-b border-border">
          <div className="container mx-auto px-4 text-center max-w-3xl">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">Frequently Asked Questions</h1>
            <p className="text-lg text-muted-foreground">
              Find answers to common questions about our courses and platform.
            </p>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4 max-w-3xl">
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="item-1">
                <AccordionTrigger>How do I access my course after purchase?</AccordionTrigger>
                <AccordionContent>
                  After completing your purchase, you'll be able to access your course immediately from your dashboard.
                  Simply log in and navigate to "My Courses" to view all your purchased materials.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2">
                <AccordionTrigger>Can I download the course materials?</AccordionTrigger>
                <AccordionContent>
                  Yes! All course materials are available as PDF downloads. You can download them to study offline at
                  your convenience. Each topic has its own PDF that you can download individually.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3">
                <AccordionTrigger>Do courses have an expiration date?</AccordionTrigger>
                <AccordionContent>
                  No, once you purchase a course, you have lifetime access. You can study at your own pace and return to
                  the materials whenever you need to review.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-4">
                <AccordionTrigger>What payment methods do you accept?</AccordionTrigger>
                <AccordionContent>
                  We accept all major credit and debit cards through Stripe, our secure payment processor. For customers
                  in Zimbabwe, we also support Paynow and Ecocash payments.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5">
                <AccordionTrigger>Can I get a refund if I'm not satisfied?</AccordionTrigger>
                <AccordionContent>
                  Yes, we offer a 14-day money-back guarantee. If you're not satisfied with your purchase, contact us
                  within 14 days for a full refund. Preview materials are available for most courses so you can make an
                  informed decision before buying.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-6">
                <AccordionTrigger>Are the IGCSE courses up to date with the latest syllabus?</AccordionTrigger>
                <AccordionContent>
                  Yes, all our IGCSE courses are regularly updated to align with the latest Cambridge IGCSE syllabus
                  requirements. We monitor syllabus changes and update materials accordingly.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-7">
                <AccordionTrigger>Do you offer certificates upon completion?</AccordionTrigger>
                <AccordionContent>
                  For our Professional CPD courses, certificates of completion are available once you've reviewed all
                  course materials. IGCSE courses are revision materials to help you prepare for your official Cambridge
                  exams.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-8">
                <AccordionTrigger>Can I share my course access with others?</AccordionTrigger>
                <AccordionContent>
                  Course access is for individual use only. Sharing account credentials or distributing course materials
                  violates our terms of service and copyright law. If multiple people need access, please purchase
                  additional licenses.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
