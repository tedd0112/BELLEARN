"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, Download, ArrowRight, Home } from "lucide-react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Course } from "@/lib/types"

function SuccessContent() {
  const searchParams = useSearchParams()
  const [course, setCourse] = useState<Course | null>(null)
  const [paymentStatus, setPaymentStatus] = useState("pending")

  useEffect(() => {
    const courseId = searchParams?.get("courseId")
    const provider = searchParams?.get("provider")
    const sessionId = searchParams?.get("session_id")
    if (courseId) {
      fetch("/api/courses")
        .then((response) => response.json())
        .then((data) => {
          const foundCourse = (data.courses as Course[] | undefined)?.find(
            (item) => item.id === courseId || item.slug === courseId,
          )
          setCourse(foundCourse || null)
        })
        .catch(() => setCourse(null))
    }

    if (sessionId) {
      fetch("/api/payments/confirm-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ sessionId }),
      })
        .then((response) => response.json())
        .then((data) => {
          setPaymentStatus(data.status === "completed" ? "completed" : "pending")
        })
        .catch(() => setPaymentStatus("pending"))
    } else if (!(courseId && (provider === "paynow" || provider === "ecocash"))) {
      setPaymentStatus("completed")
    }

    if (courseId && (provider === "paynow" || provider === "ecocash")) {
      setPaymentStatus("pending")
      const poll = () => {
        fetch(`/api/payments/paynow-status?courseId=${courseId}`, { credentials: "include" })
          .then((response) => response.json())
          .then((data) => {
            if (data.status === "completed") setPaymentStatus("completed")
          })
          .catch(() => undefined)
      }
      poll()
      const timer = setInterval(poll, 4000)
      return () => clearInterval(timer)
    }
  }, [searchParams])

  return (
    <>
      <Header />
      <main id="main-content" className="min-h-screen py-16">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
              <CheckCircle2 className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {paymentStatus === "completed" ? "Payment Successful!" : "Waiting for payment confirmation"}
            </h1>
            <p className="text-lg text-muted-foreground">
              {paymentStatus === "completed"
                ? "Thank you for your purchase. Your course is now available in your dashboard."
                : "Approve the Paynow or Ecocash prompt. This page will update when payment is confirmed."}
            </p>
          </div>

          {course && (
            <Card className="mb-8 text-left">
              <CardContent className="p-6">
                <h2 className="font-semibold text-xl mb-4">Order Details</h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Course:</span>
                    <span className="font-medium">{course.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="font-medium text-primary">${(course.priceCents / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Date:</span>
                    <span className="font-medium">{new Date().toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="w-full sm:w-auto">
                  <Download className="mr-2 h-5 w-5" />
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                  Browse More Courses
                </Button>
              </Link>
            </div>

            <Link href="/">
              <Button variant="ghost" size="sm">
                <Home className="mr-2 h-4 w-4" />
                Return to Homepage
              </Button>
            </Link>
          </div>

          <Card className="mt-8 bg-muted/40">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-2">What's Next?</h3>
              <ul className="text-sm text-muted-foreground space-y-2 text-left max-w-md mx-auto">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Access your course materials from your dashboard</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Download PDFs for offline study</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Track your progress as you learn</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>A confirmation email has been sent to your inbox</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="min-h-screen flex items-center justify-center">
            <p>Loading...</p>
          </main>
          <Footer />
        </>
      }
    >
      <SuccessContent />
    </Suspense>
  )
}
