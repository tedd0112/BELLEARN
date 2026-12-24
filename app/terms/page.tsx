import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export const metadata = {
  title: "Terms of Service",
  description: "Terms of Service for Bella Institute learning platform.",
}

export default function TermsPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="py-16">
        <div className="container mx-auto px-4 max-w-4xl prose prose-slate">
          <h1>Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Bella Institute's platform, you accept and agree to be bound by these Terms of
            Service and our Privacy Policy.
          </p>

          <h2>2. Use of Services</h2>
          <p>
            You must be at least 13 years old to use our services. You are responsible for maintaining the
            confidentiality of your account credentials and for all activities under your account.
          </p>

          <h2>3. Course Access and License</h2>
          <p>
            Upon purchase, you receive a personal, non-transferable license to access course materials for your
            individual use. You may not share, distribute, or resell course content.
          </p>

          <h2>4. Payments and Refunds</h2>
          <p>
            All payments are processed securely through Stripe. We offer a 14-day money-back guarantee on all course
            purchases. Refund requests must be submitted within 14 days of purchase.
          </p>

          <h2>5. Intellectual Property</h2>
          <p>
            All course materials, including PDFs, text, and images, are protected by copyright and owned by Bella
            Institute and our instructors. Unauthorized distribution is prohibited.
          </p>

          <h2>6. User Conduct</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Share your account credentials with others</li>
            <li>Distribute or republish course materials</li>
            <li>Use automated systems to access the platform</li>
            <li>Interfere with the proper functioning of the platform</li>
          </ul>

          <h2>7. Disclaimer</h2>
          <p>
            Course materials are provided "as is" without warranties. We do not guarantee specific results from using
            our courses.
          </p>

          <h2>8. Limitation of Liability</h2>
          <p>
            Bella Institute shall not be liable for any indirect, incidental, or consequential damages arising from your
            use of our services.
          </p>

          <h2>9. Changes to Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. Continued use of the platform after changes
            constitutes acceptance of the new terms.
          </p>

          <h2>10. Contact</h2>
          <p>
            For questions about these terms, contact us at{" "}
            <a href="mailto:legal@bellainstitute.com">legal@bellainstitute.com</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
