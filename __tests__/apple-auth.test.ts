import { describe, expect, it } from "vitest"
import { normalizeApplePrivateKey } from "@/lib/apple-auth"

describe("normalizeApplePrivateKey", () => {
  it("restores escaped newlines from environment variables", () => {
    const key = "-----BEGIN PRIVATE KEY-----\\nABC123\\n-----END PRIVATE KEY-----"
    expect(normalizeApplePrivateKey(key)).toBe("-----BEGIN PRIVATE KEY-----\nABC123\n-----END PRIVATE KEY-----")
  })
})
