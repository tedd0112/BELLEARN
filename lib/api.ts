import { NextResponse } from "next/server"
import { authErrorResponse } from "@/lib/auth"

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export function handleRouteError(error: unknown) {
  const { status, message } = authErrorResponse(error)
  if (status === 401 || status === 403) {
    return jsonError(message, status)
  }

  console.error(error)
  return jsonError("Internal server error", 500)
}
