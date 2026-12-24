import { cookies } from "next/headers"
import { SignJWT, jwtVerify } from "jose"
import bcrypt from "bcryptjs"
import type { User } from "@/lib/types"
import { getSql } from "@/lib/db"
import { mapUser } from "@/lib/mappers"

export const SESSION_COOKIE = "bella_session"
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET
  if (!secret) {
    throw new Error("AUTH_SECRET is not set")
  }
  return new TextEncoder().encode(secret)
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash)
}

export async function createSessionToken(user: User) {
  return new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getAuthSecret())
}

export async function readSessionToken(token: string): Promise<User | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret())
    if (!payload.sub || !payload.email || !payload.role) {
      return null
    }

    return {
      id: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name ?? ""),
      role: payload.role === "admin" ? "admin" : "student",
      createdAt: "",
    }
  } catch {
    return null
  }
}

export async function setSessionCookie(user: User) {
  const token = await createSessionToken(user)
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })
}

export async function getSessionUser(): Promise<User | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null

  const sessionUser = await readSessionToken(token)
  if (!sessionUser) return null

  const sql = getSql()
  const rows = await sql`SELECT id, email, name, role, created_at FROM users WHERE id = ${sessionUser.id} LIMIT 1`
  if (!rows[0]) return null
  return mapUser(rows[0] as Record<string, unknown>)
}

export async function requireUser() {
  const user = await getSessionUser()
  if (!user) {
    const error = new Error("Unauthorized") as Error & { status: number }
    error.status = 401
    throw error
  }
  return user
}

export async function requireAdmin() {
  const user = await requireUser()
  if (user.role !== "admin") {
    const error = new Error("Forbidden") as Error & { status: number }
    error.status = 403
    throw error
  }
  return user
}

export function authErrorResponse(error: unknown) {
  const status = typeof error === "object" && error && "status" in error ? Number((error as { status: number }).status) : 500
  const message = error instanceof Error ? error.message : "Unexpected error"
  return { status, message }
}
