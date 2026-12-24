import { NextResponse } from "next/server"
import { requireUser } from "@/lib/auth"
import { getSql } from "@/lib/db"
import { pollPaynowStatus } from "@/lib/paynow"
import { fulfillPurchase } from "@/lib/purchases"
import { handleRouteError, jsonError } from "@/lib/api"

export async function GET(request: Request) {
  try {
    const user = await requireUser()
    const courseId = new URL(request.url).searchParams.get("courseId")
    if (!courseId) {
      return jsonError("courseId is required", 400)
    }

    const sql = getSql()
    const rows = await sql`
      SELECT id, status, paynow_poll_url, paynow_reference
      FROM purchases
      WHERE user_id = ${user.id} AND course_id = ${courseId}
      LIMIT 1
    `
    const purchase = rows[0]
    if (!purchase) {
      return jsonError("Purchase not found", 404)
    }
    if (purchase.status === "completed") {
      return NextResponse.json({ status: "completed" })
    }
    if (!purchase.paynow_poll_url) {
      return NextResponse.json({ status: purchase.status })
    }

    const polled = await pollPaynowStatus(String(purchase.paynow_poll_url))
    const status = (polled.status || "").toLowerCase()
    if (status === "paid" || status === "awaiting delivery" || status === "delivered") {
      await fulfillPurchase({ purchaseId: String(purchase.id) })
      return NextResponse.json({ status: "completed" })
    }

    return NextResponse.json({ status: polled.status || purchase.status })
  } catch (error) {
    return handleRouteError(error)
  }
}
