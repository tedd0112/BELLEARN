import { NextResponse, type NextRequest } from "next/server"
import { jwtVerify } from "jose"

const SESSION_COOKIE = "bella_session"

async function readRole(token: string | undefined) {
  if (!token || !process.env.AUTH_SECRET) return null
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET))
    return {
      authenticated: true,
      role: payload.role === "admin" ? "admin" : "student",
    }
  } catch {
    return null
  }
}

export async function proxy(request: NextRequest) {
  const session = await readRole(request.cookies.get(SESSION_COOKIE)?.value)
  const { pathname } = request.nextUrl

  if (pathname.startsWith("/dashboard") && !session) {
    const loginUrl = new URL("/auth/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (pathname.startsWith("/admin")) {
    if (!session) {
      const loginUrl = new URL("/auth/login", request.url)
      loginUrl.searchParams.set("redirect", pathname)
      return NextResponse.redirect(loginUrl)
    }

    if (session.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
}
