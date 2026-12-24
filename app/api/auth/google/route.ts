import { randomBytes } from "node:crypto"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getAppUrl } from "@/lib/app-url"

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const appUrl = getAppUrl()

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${appUrl}/auth/login?error=google_not_configured`)
  }

  const state = randomBytes(16).toString("hex")
  const cookieStore = await cookies()
  cookieStore.set("bella_google_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  })

  const redirectUri = `${appUrl}/api/auth/google/callback`
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("redirect_uri", redirectUri)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", "openid email profile")
  url.searchParams.set("state", state)
  url.searchParams.set("prompt", "select_account")

  return NextResponse.redirect(url)
}
