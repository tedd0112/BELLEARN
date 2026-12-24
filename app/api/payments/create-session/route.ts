import { NextResponse } from "next/server"
import Stripe from "stripe"
import { getSql } from "@/lib/db"
import { requireUser } from "@/lib/auth"
import { getCourseById, userHasPurchased } from "@/lib/queries"
import { handleRouteError, jsonError } from "@/lib/api"
import { getClientIp, rateLimit } from "@/lib/rate-limit"
import { fulfillPurchase } from "@/lib/purchases"
import { initiateEcocashTransaction, initiatePaynowTransaction, paynowConfigured } from "@/lib/paynow"
import { getAppUrl } from "@/lib/app-url"

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`checkout:${getClientIp(request)}`, 12, 10 * 60 * 1000)
    if (!limited.ok) {
      return jsonError("Too many checkout attempts. Try again later.", 429)
    }

    const user = await requireUser()
    const body = await request.json()
    const courseId = body.courseId as string | undefined
    const provider = (body.provider as string | undefined) || "stripe"
    const phone = typeof body.phone === "string" ? body.phone.trim() : ""

    if (!courseId) {
      return jsonError("courseId is required", 400)
    }

    const course = await getCourseById(courseId)
    if (!course || !course.published) {
      return jsonError("Course not found", 404)
    }

    if (await userHasPurchased(user.id, course.id)) {
      return jsonError("Already purchased", 400)
    }

    const sql = getSql()
    const pending = await sql`
      INSERT INTO purchases (user_id, course_id, amount_cents, status, provider)
      VALUES (${user.id}, ${course.id}, ${course.priceCents}, 'pending', ${provider})
      ON CONFLICT (user_id, course_id)
      DO UPDATE SET amount_cents = EXCLUDED.amount_cents, status = 'pending', provider = EXCLUDED.provider, updated_at = NOW()
      RETURNING id
    `
    const purchaseId = String(pending[0].id)
    const appUrl = getAppUrl()
    const amount = (course.priceCents / 100).toFixed(2)

    if (provider === "paynow" || provider === "ecocash") {
      if (!paynowConfigured()) {
        return jsonError("Paynow is not configured. Add PAYNOW_INTEGRATION_ID and PAYNOW_INTEGRATION_KEY.", 503)
      }

      const reference = `BELLA-${purchaseId.slice(0, 8)}-${Date.now()}`
      const returnUrl = `${appUrl}/success?courseId=${course.id}&provider=${provider}`
      const resultUrl = `${appUrl}/api/webhooks/paynow`

      if (provider === "ecocash") {
        if (!phone) {
          return jsonError("Enter the Ecocash phone number", 400)
        }
        const payment = await initiateEcocashTransaction({
          reference,
          amount,
          additionalInfo: course.title,
          returnUrl,
          resultUrl,
          authEmail: user.email,
          phone,
        })
        await sql`
          UPDATE purchases
          SET paynow_reference = ${reference}, paynow_poll_url = ${payment.pollUrl}
          WHERE id = ${purchaseId}
        `
        return NextResponse.json({
          url: `${appUrl}/success?courseId=${course.id}&provider=ecocash&pending=1`,
          instructions: payment.instructions,
        })
      }

      const payment = await initiatePaynowTransaction({
        reference,
        amount,
        additionalInfo: course.title,
        returnUrl,
        resultUrl,
        authEmail: user.email,
        authName: user.name,
      })
      await sql`
        UPDATE purchases
        SET paynow_reference = ${reference}, paynow_poll_url = ${payment.pollUrl}
        WHERE id = ${purchaseId}
      `
      return NextResponse.json({ url: payment.browserUrl })
    }

    const stripeSecret = process.env.STRIPE_SECRET_KEY
    if (!stripeSecret) {
      if (process.env.ALLOW_LOCAL_CHECKOUT === "true") {
        await sql`
          UPDATE purchases
          SET provider = 'local', stripe_session_id = ${`local_${purchaseId}`}
          WHERE id = ${purchaseId}
        `
        await fulfillPurchase({ purchaseId })
        return NextResponse.json({
          sessionId: `local_${purchaseId}`,
          url: `${appUrl}/success?session_id=local_${purchaseId}&courseId=${course.id}`,
        })
      }
      return jsonError("Stripe is not configured. Add STRIPE_SECRET_KEY to enable checkout.", 503)
    }

    const stripe = new Stripe(stripeSecret)
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: course.title,
              description: course.description.substring(0, 200),
              images: course.coverUrl?.startsWith("http") ? [course.coverUrl] : [],
            },
            unit_amount: course.priceCents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        purchase_id: purchaseId,
        user_id: user.id,
        course_id: course.id,
      },
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}&courseId=${course.id}`,
      cancel_url: `${appUrl}/cancel`,
    })

    await sql`
      UPDATE purchases
      SET stripe_session_id = ${session.id}, provider = 'stripe'
      WHERE id = ${purchaseId}
    `

    return NextResponse.json({ sessionId: session.id, url: session.url })
  } catch (error) {
    return handleRouteError(error)
  }
}
