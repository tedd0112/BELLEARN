import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export const metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Bella Institute learning platform.",
}

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="py-16">
        <div className="container mx-auto px-4 max-w-4xl prose prose-slate">
          <h1>Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly to us, including:</p>
          <ul>
            <li>Account information (name, email, password)</li>
            <li>Payment information (processed securely through Stripe)</li>
            <li>Course progress and learning data</li>
            <li>Communications with us</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>We use your information to:</p>
          <ul>
            <li>Provide and maintain our services</li>
            <li>Process transactions and send related information</li>
            <li>Send updates about courses and platform features</li>
            <li>Respond to your requests and support needs</li>
            <li>Improve our platform and courses</li>
          </ul>

          <h2>3. Information Sharing</h2>
          <p>We do not sell your personal information. We may share information with:</p>
          <ul>
            <li>Service providers (Stripe for payments, hosting services)</li>
            <li>When required by law or to protect our rights</li>
            <li>With your consent</li>
          </ul>

          <h2>4. Data Security</h2>
          <p>
            We implement appropriate security measures to protect your personal information. However, no method of
            transmission over the internet is 100% secure.
          </p>

          <h2>5. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access your personal information</li>
            <li>Correct inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Opt-out of marketing communications</li>
            <li>Export your data</li>
          </ul>

          <h2>6. Cookies</h2>
          <p>
            We use cookies to maintain your session and improve user experience. You can control cookies through your
            browser settings.
          </p>

          <h2>7. Third-Party Links</h2>
          <p>
            Our platform may contain links to third-party websites. We are not responsible for their privacy practices.
          </p>

          <h2>8. Children's Privacy</h2>
          <p>
            Our services are not intended for children under 13. We do not knowingly collect personal information from
            children under 13.
          </p>

          <h2>9. Changes to Privacy Policy</h2>
          <p>We may update this policy from time to time. We will notify you of significant changes.</p>

          <h2>10. Contact Us</h2>
          <p>
            For privacy concerns or questions, contact us at{" "}
            <a href="mailto:privacy@bellainstitute.com">privacy@bellainstitute.com</a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
