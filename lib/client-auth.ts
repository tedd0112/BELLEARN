import type { User } from "@/lib/types"

export async function login(email: string, password: string): Promise<{ user?: User; error?: string }> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  })
  const data = await response.json()
  if (!response.ok) {
    return { error: data.error || "Invalid credentials" }
  }
  return { user: data.user }
}

export async function register(
  name: string,
  email: string,
  password: string,
): Promise<{ user?: User; error?: string }> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name, email, password }),
  })
  const data = await response.json()
  if (!response.ok) {
    return { error: data.error || "Unable to create account" }
  }
  return { user: data.user }
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
}
