import { getSql } from "@/lib/db"
import { sendPurchaseConfirmation } from "@/lib/emails"
import { getAppUrl } from "@/lib/app-url"

export async function fulfillPurchase(options: {
  purchaseId?: string
  stripeSessionId?: string
  paynowReference?: string
  paymentIntentId?: string | null
}) {
  const sql = getSql()

  const updated = options.purchaseId
    ? await sql`
        UPDATE purchases
        SET status = 'completed',
            stripe_payment_intent_id = COALESCE(${options.paymentIntentId ?? null}, stripe_payment_intent_id),
            updated_at = NOW()
        WHERE id = ${options.purchaseId}
          AND status <> 'completed'
        RETURNING user_id, course_id
      `
    : options.stripeSessionId
      ? await sql`
          UPDATE purchases
          SET status = 'completed',
              stripe_payment_intent_id = COALESCE(${options.paymentIntentId ?? null}, stripe_payment_intent_id),
              updated_at = NOW()
          WHERE stripe_session_id = ${options.stripeSessionId}
            AND status <> 'completed'
          RETURNING user_id, course_id
        `
      : await sql`
          UPDATE purchases
          SET status = 'completed', updated_at = NOW()
          WHERE paynow_reference = ${options.paynowReference ?? ""}
            AND status <> 'completed'
          RETURNING user_id, course_id
        `

  const purchase = updated[0]
  if (!purchase) {
    const existing = options.purchaseId
      ? await sql`SELECT user_id, course_id, status FROM purchases WHERE id = ${options.purchaseId} LIMIT 1`
      : options.stripeSessionId
        ? await sql`SELECT user_id, course_id, status FROM purchases WHERE stripe_session_id = ${options.stripeSessionId} LIMIT 1`
        : await sql`SELECT user_id, course_id, status FROM purchases WHERE paynow_reference = ${options.paynowReference ?? ""} LIMIT 1`
    return existing[0] ?? null
  }

  const details = await sql`
    SELECT u.email, u.name, c.title, c.slug
    FROM users u
    JOIN courses c ON c.id = ${purchase.course_id}
    WHERE u.id = ${purchase.user_id}
    LIMIT 1
  `
  const row = details[0]
  if (row) {
    const courseUrl = `${getAppUrl()}/dashboard/courses/${row.slug}`
    await sendPurchaseConfirmation(String(row.email), String(row.name), String(row.title), courseUrl)
    await sql`
      INSERT INTO notifications (user_id, title, message, type, link)
      VALUES (
        ${purchase.user_id},
        'Course unlocked',
        ${`You now have access to ${row.title}.`},
        'purchase',
        ${`/dashboard/courses/${row.slug}`}
      )
    `
  }

  return purchase
}
