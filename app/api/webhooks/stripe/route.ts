import { NextResponse } from "next/server"
import Stripe from "stripe"
import { getSql } from "@/lib/db"
import { fulfillPurchase } from "@/lib/purchases"

export async function POST(request: Request) {
  const stripeSecret = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!stripeSecret || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook is not configured" }, { status: 503 })
  }

  const stripe = new Stripe(stripeSecret)
  const body = await request.text()
  const signature = request.headers.get("stripe-signature")

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid signature"
    return NextResponse.json({ error: message }, { status: 400 })
  }

  const sql = getSql()

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const paymentIntentId =
          typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null
        await fulfillPurchase({ stripeSessionId: session.id, paymentIntentId })
        break
      }
      case "payment_intent.payment_failed": {
        const failedIntent = event.data.object as Stripe.PaymentIntent
        await sql`
          UPDATE purchases
          SET status = 'failed', updated_at = NOW()
          WHERE stripe_payment_intent_id = ${failedIntent.id}
        `
        break
      }
      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ error: "Webhook error" }, { status: 500 })
  }
}
