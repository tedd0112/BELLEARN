import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from "jose"

const APPLE_ISSUER = "https://appleid.apple.com"
const appleJwks = createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys"))

export function appleConfigured() {
  return Boolean(
    process.env.APPLE_CLIENT_ID &&
      process.env.APPLE_TEAM_ID &&
      process.env.APPLE_KEY_ID &&
      process.env.APPLE_PRIVATE_KEY,
  )
}

export function normalizeApplePrivateKey(value: string) {
  return value.replace(/\\n/g, "\n").trim()
}

export async function createAppleClientSecret() {
  const clientId = process.env.APPLE_CLIENT_ID
  const teamId = process.env.APPLE_TEAM_ID
  const keyId = process.env.APPLE_KEY_ID
  const privateKey = process.env.APPLE_PRIVATE_KEY

  if (!clientId || !teamId || !keyId || !privateKey) {
    throw new Error("Apple login is not configured")
  }

  const key = await importPKCS8(normalizeApplePrivateKey(privateKey), "ES256")
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: keyId })
    .setIssuer(teamId)
    .setIssuedAt()
    .setExpirationTime("180d")
    .setAudience(APPLE_ISSUER)
    .setSubject(clientId)
    .sign(key)
}

export async function verifyAppleIdToken(idToken: string) {
  const clientId = process.env.APPLE_CLIENT_ID
  if (!clientId) {
    throw new Error("Apple login is not configured")
  }

  const { payload } = await jwtVerify(idToken, appleJwks, {
    issuer: APPLE_ISSUER,
    audience: clientId,
  })

  return {
    appleId: String(payload.sub || ""),
    email: typeof payload.email === "string" ? payload.email.toLowerCase() : "",
  }
}
