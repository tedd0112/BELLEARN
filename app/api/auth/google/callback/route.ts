import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getSql } from "@/lib/db"
import { setSessionCookie } from "@/lib/auth"
import { mapUser } from "@/lib/mappers"
import { sendWelcomeEmail } from "@/lib/emails"
import { getAppUrl } from "@/lib/app-url"

export async function GET(request: Request) {
  const appUrl = getAppUrl()
  const url = new URL(request.url)
  const code = url.searchParams.get("code")
  const state = url.searchParams.get("state")
  const cookieStore = await cookies()
  const expectedState = cookieStore.get("bella_google_state")?.value

  cookieStore.set("bella_google_state", "", { path: "/", maxAge: 0 })

  if (!code || !state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${appUrl}/auth/login?error=google_failed`)
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${appUrl}/auth/login?error=google_not_configured`)
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    })
    const tokenData = await tokenResponse.json()
    if (!tokenResponse.ok || !tokenData.access_token) {
      return NextResponse.redirect(`${appUrl}/auth/login?error=google_failed`)
    }

    const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    })
    const profile = await profileResponse.json()
    const email = String(profile.email || "").toLowerCase()
    const googleId = String(profile.id || "")
    const name = String(profile.name || email.split("@")[0] || "Student")

    if (!email || !googleId) {
      return NextResponse.redirect(`${appUrl}/auth/login?error=google_failed`)
    }

    const sql = getSql()
    const existing = await sql`
      SELECT id, email, name, role, created_at
      FROM users
      WHERE google_id = ${googleId} OR email = ${email}
      LIMIT 1
    `

    let userRow = existing[0]
    if (userRow) {
      await sql`UPDATE users SET google_id = ${googleId} WHERE id = ${userRow.id}`
    } else {
      const created = await sql`
        INSERT INTO users (email, name, password_hash, google_id, role, avatar_url)
        VALUES (${email}, ${name}, NULL, ${googleId}, 'student', ${profile.picture ? String(profile.picture) : null})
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
    return NextResponse.redirect(`${appUrl}/auth/login?error=google_failed`)
  }
}
