import { NextResponse } from "next/server"
import Stripe from "stripe"
import { requireUser } from "@/lib/auth"
import { handleRouteError, jsonError } from "@/lib/api"
import { fulfillPurchase } from "@/lib/purchases"

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const body = await request.json()
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : ""

    if (!sessionId) {
      return jsonError("sessionId is required", 400)
    }

    if (sessionId.startsWith("local_")) {
      return NextResponse.json({ status: "completed" })
    }

    const stripeSecret = process.env.STRIPE_SECRET_KEY
    if (!stripeSecret) {
      return jsonError("Stripe is not configured. Add STRIPE_SECRET_KEY to enable checkout.", 503)
    }

    const stripe = new Stripe(stripeSecret)
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (session.metadata?.user_id && session.metadata.user_id !== user.id) {
      return jsonError("This checkout session does not belong to the signed-in user", 403)
    }

    if (session.payment_status !== "paid" && session.status !== "complete") {
      return NextResponse.json({ status: session.payment_status || session.status || "pending" })
    }

    const paymentIntentId =
      typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null

    await fulfillPurchase({ stripeSessionId: session.id, paymentIntentId })
    return NextResponse.json({ status: "completed" })
  } catch (error) {
    return handleRouteError(error)
  }
}
