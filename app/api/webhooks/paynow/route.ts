import { NextResponse } from "next/server"
import { parsePaynowMessage, verifyPaynowHash } from "@/lib/paynow"
import { fulfillPurchase } from "@/lib/purchases"
import { getSql } from "@/lib/db"

export async function POST(request: Request) {
  const integrationKey = process.env.PAYNOW_INTEGRATION_KEY
  if (!integrationKey) {
    return NextResponse.json({ error: "Paynow webhook is not configured" }, { status: 503 })
  }

  const body = await request.text()
  const values = parsePaynowMessage(body)
  if (!verifyPaynowHash(values, integrationKey)) {
    return NextResponse.json({ error: "Invalid hash" }, { status: 400 })
  }

  const status = (values.status || "").toLowerCase()
  const reference = values.reference
  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 })
  }

  if (status === "paid" || status === "awaiting delivery" || status === "delivered") {
    await fulfillPurchase({ paynowReference: reference })
  } else if (status === "cancelled" || status === "failed") {
    const sql = getSql()
    await sql`
      UPDATE purchases
      SET status = 'failed', updated_at = NOW()
      WHERE paynow_reference = ${reference}
    `
  }

  return NextResponse.json({ received: true })
}
