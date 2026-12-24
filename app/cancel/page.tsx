"use client"

import Link from "next/link"
import { XCircle, ArrowLeft, Home } from "lucide-react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function CancelPage() {
  return (
    <>
      <Header />
      <main id="main-content" className="min-h-screen py-16">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 mb-6">
              <XCircle className="h-10 w-10 text-destructive" />
            </div>
            <h1 className="text-4xl font-bold text-foreground mb-4">Payment Cancelled</h1>
            <p className="text-lg text-muted-foreground">
              Your payment was cancelled. No charges have been made to your account.
            </p>
          </div>

          <Card className="mb-8">
            <CardContent className="p-6">
              <h2 className="font-semibold text-lg mb-3">What Happened?</h2>
              <p className="text-muted-foreground leading-relaxed">
                The payment process was cancelled before completion. This could have been intentional, or there may have
                been an issue with your payment method. Your cart is still saved if you'd like to try again.
              </p>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => window.history.back()} className="w-full sm:w-auto">
                <ArrowLeft className="mr-2 h-5 w-5" />
                Try Again
              </Button>
              <Link href="/courses">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                  Browse Courses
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
              <h3 className="font-semibold mb-2">Need Help?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                If you're experiencing issues with payment, our support team is here to help.
              </p>
              <Link href="/contact">
                <Button variant="outline" size="sm">
                  Contact Support
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  )
}
