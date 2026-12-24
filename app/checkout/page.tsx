"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { Loader2, CreditCard, ShieldCheck, ArrowLeft } from "lucide-react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useUser } from "@/hooks/use-user"
import type { Course } from "@/lib/types"

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, loading: userLoading } = useUser()
  const [course, setCourse] = useState<Course | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [provider, setProvider] = useState<"stripe" | "paynow" | "ecocash">("stripe")
  const [phone, setPhone] = useState("")
  const [checkoutError, setCheckoutError] = useState("")

  useEffect(() => {
    // Get course ID from URL params
    const courseId = searchParams?.get("courseId")
    if (!courseId) {
      router.push("/courses")
      return
    }

    const loadCourse = async () => {
      const response = await fetch("/api/courses")
      const data = await response.json()
      const foundCourse = (data.courses as Course[] | undefined)?.find(
        (item) => item.id === courseId || item.slug === courseId,
      )
      if (!foundCourse) {
        router.push("/courses")
        return
      }
      setCourse(foundCourse)
    }

    loadCourse()
  }, [searchParams, router])

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!userLoading && !user) {
      router.push(`/auth/login?redirect=/checkout?courseId=${course?.id || ""}`)
    }
  }, [user, userLoading, router, course])

  const handleCheckout = async () => {
    if (!course || !user) return

    setIsProcessing(true)
    setCheckoutError("")

    try {
      const response = await fetch("/api/payments/create-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          courseId: course.id,
          provider,
          phone,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setCheckoutError(data.error || "Unable to start checkout")
        setIsProcessing(false)
        return
      }

      if (data.instructions) {
        setCheckoutError(data.instructions)
      }

      if (data.url) {
        window.location.href = data.url
        return
      }

      setIsProcessing(false)
    } catch (error) {
      console.error("Checkout error:", error)
      setCheckoutError("Unable to start checkout")
      setIsProcessing(false)
    }
  }

  if (userLoading || !course) {
    return (
      <>
        <Header />
        <main className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </>
    )
  }

  const priceDisplay = (course.priceCents / 100).toFixed(2)
  const taxAmount = (course.priceCents * 0.1).toFixed(0)
  const totalCents = course.priceCents + Number.parseInt(taxAmount)
  const totalDisplay = (totalCents / 100).toFixed(2)

  return (
    <>
      <Header />
      <main id="main-content" className="min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-5xl">
          <Link
            href={`/courses/${course.slug}`}
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-8"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to course
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-8">Checkout</h1>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Order Summary */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4">
                    {course.coverUrl && (
                      <div className="relative w-24 h-24 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                        <Image
                          src={course.coverUrl || "/placeholder.svg"}
                          alt={course.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                      {course.instructorName && (
                        <p className="text-xs text-muted-foreground mt-2">by {course.instructorName}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-lg">${priceDisplay}</p>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">${priceDisplay}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax (10%)</span>
                      <span className="text-foreground">${(Number.parseInt(taxAmount) / 100).toFixed(2)}</span>
                    </div>
                    <Separator className="my-3" />
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">${totalDisplay}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Methods Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="provider"
                      checked={provider === "stripe"}
                      onChange={() => setProvider("stripe")}
                    />
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Credit & Debit Cards</p>
                      <p className="text-sm text-muted-foreground">Visa, Mastercard, American Express via Stripe</p>
                    </div>
                  </label>
                  <Separator />
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="provider"
                      checked={provider === "paynow"}
                      onChange={() => setProvider("paynow")}
                    />
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Paynow</p>
                      <p className="text-sm text-muted-foreground">Pay with Paynow using cards or mobile money</p>
                    </div>
                  </label>
                  <Separator />
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="provider"
                      className="mt-1"
                      checked={provider === "ecocash"}
                      onChange={() => setProvider("ecocash")}
                    />
                    <ShieldCheck className="h-5 w-5 text-primary mt-0.5" />
                    <div className="flex-1 space-y-2">
                      <p className="font-medium">Ecocash</p>
                      <p className="text-sm text-muted-foreground">Approve the payment prompt on your phone</p>
                      {provider === "ecocash" && (
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0771234567"
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        />
                      )}
                    </div>
                  </label>
                </CardContent>
              </Card>
            </div>

            {/* Payment Card */}
            <div>
              <Card className="sticky top-20">
                <CardContent className="p-6 space-y-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Amount to pay</p>
                    <p className="text-4xl font-bold text-primary">${totalDisplay}</p>
                  </div>

                  <Separator />

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">Secure payment with Stripe</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">14-day money-back guarantee</span>
                    </div>
                  </div>

                  <Separator />

                  {checkoutError && <p className="text-sm text-destructive">{checkoutError}</p>}

                  <Button onClick={handleCheckout} className="w-full" size="lg" disabled={isProcessing}>
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Proceed to Payment
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By completing your purchase, you agree to our{" "}
                    <Link href="/terms" className="text-primary hover:underline">
                      Terms of Service
                    </Link>
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="min-h-screen flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </main>
          <Footer />
        </>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
