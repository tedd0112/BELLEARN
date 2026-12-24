import { randomBytes } from "node:crypto"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { getAppUrl } from "@/lib/app-url"
import { appleConfigured } from "@/lib/apple-auth"

export async function GET() {
  const appUrl = getAppUrl()
  const clientId = process.env.APPLE_CLIENT_ID

  if (!appleConfigured() || !clientId) {
    return NextResponse.redirect(`${appUrl}/auth/login?error=apple_not_configured`)
  }

  const state = randomBytes(16).toString("hex")
  const secure = appUrl.startsWith("https://")
  const cookieStore = await cookies()
  cookieStore.set("bella_apple_state", state, {
    httpOnly: true,
    sameSite: secure ? "none" : "lax",
    secure,
    path: "/",
    maxAge: 600,
  })

  const url = new URL("https://appleid.apple.com/auth/authorize")
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("redirect_uri", `${appUrl}/api/auth/apple/callback`)
  url.searchParams.set("response_type", "code id_token")
  url.searchParams.set("response_mode", "form_post")
  url.searchParams.set("scope", "name email")
  url.searchParams.set("state", state)

  return NextResponse.redirect(url)
}
