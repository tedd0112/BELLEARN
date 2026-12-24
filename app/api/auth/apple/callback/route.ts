import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getSql } from "@/lib/db"
import { setSessionCookie } from "@/lib/auth"
import { mapUser } from "@/lib/mappers"
import { sendWelcomeEmail } from "@/lib/emails"
import { getAppUrl } from "@/lib/app-url"
import { appleConfigured, createAppleClientSecret, verifyAppleIdToken } from "@/lib/apple-auth"

function appleName(userRaw: FormDataEntryValue | null, email: string) {
  if (typeof userRaw !== "string" || !userRaw) {
    return email.split("@")[0] || "Student"
  }

  try {
    const parsed = JSON.parse(userRaw) as { name?: { firstName?: string; lastName?: string } }
    const fullName = [parsed.name?.firstName, parsed.name?.lastName].filter(Boolean).join(" ").trim()
    return fullName || email.split("@")[0] || "Student"
  } catch {
    return email.split("@")[0] || "Student"
  }
}

async function finishAppleLogin(request: Request) {
  const appUrl = getAppUrl()
  const cookieStore = await cookies()
  const expectedState = cookieStore.get("bella_apple_state")?.value
  cookieStore.set("bella_apple_state", "", { path: "/", maxAge: 0 })

  if (!appleConfigured()) {
    return NextResponse.redirect(`${appUrl}/auth/login?error=apple_not_configured`)
  }

  const form = await request.formData()
  const code = String(form.get("code") || "")
  const state = String(form.get("state") || "")
  const idToken = String(form.get("id_token") || "")

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${appUrl}/auth/login?error=apple_failed`)
  }

  try {
    const clientId = process.env.APPLE_CLIENT_ID as string
    const clientSecret = await createAppleClientSecret()
    const tokenResponse = await fetch("https://appleid.apple.com/auth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${appUrl}/api/auth/apple/callback`,
        grant_type: "authorization_code",
      }),
    })
    const tokenData = await tokenResponse.json()
    const tokenToVerify = String(tokenData.id_token || idToken)
    if (!tokenResponse.ok || !tokenToVerify) {
      return NextResponse.redirect(`${appUrl}/auth/login?error=apple_failed`)
    }

    const verified = await verifyAppleIdToken(tokenToVerify)
    const emailFromForm =
      typeof form.get("user") === "string"
        ? (() => {
            try {
              const parsed = JSON.parse(String(form.get("user"))) as { email?: string }
              return parsed.email ? parsed.email.toLowerCase() : ""
            } catch {
              return ""
            }
          })()
        : ""
    const email = verified.email || emailFromForm
    const appleId = verified.appleId
    const name = appleName(form.get("user"), email)

    if (!appleId) {
      return NextResponse.redirect(`${appUrl}/auth/login?error=apple_failed`)
    }

    const sql = getSql()
    const existing = email
      ? await sql`
          SELECT id, email, name, role, created_at
          FROM users
          WHERE apple_id = ${appleId} OR email = ${email}
          LIMIT 1
        `
      : await sql`
          SELECT id, email, name, role, created_at
          FROM users
          WHERE apple_id = ${appleId}
          LIMIT 1
        `

    let userRow = existing[0]
    if (userRow) {
      await sql`UPDATE users SET apple_id = ${appleId} WHERE id = ${userRow.id}`
    } else {
      if (!email) {
        return NextResponse.redirect(`${appUrl}/auth/login?error=apple_failed`)
      }
      const created = await sql`
        INSERT INTO users (email, name, password_hash, apple_id, role)
        VALUES (${email}, ${name}, NULL, ${appleId}, 'student')
        RETURNING id, email, name, role, created_at
      `
      userRow = created[0]
      await sql`INSERT INTO user_settings (user_id) VALUES (${userRow.id}) ON CONFLICT (user_id) DO NOTHING`
      await sendWelcomeEmail(email, name)
    }

    await setSessionCookie(mapUser(userRow as Record<string, unknown>))
    return NextResponse.redirect(`${appUrl}/dashboard`)
  } catch (error) {
    console.error(error)
    return NextResponse.redirect(`${appUrl}/auth/login?error=apple_failed`)
  }
}

export async function POST(request: Request) {
  return finishAppleLogin(request)
}

export async function GET() {
  const appUrl = getAppUrl()
  return NextResponse.redirect(`${appUrl}/auth/login?error=apple_failed`)
}
