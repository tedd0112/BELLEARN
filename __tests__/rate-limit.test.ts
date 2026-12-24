import { beforeEach, describe, expect, it } from "vitest"
import { rateLimit, resetRateLimitStore } from "@/lib/rate-limit"

describe("rateLimit", () => {
  beforeEach(() => {
    resetRateLimitStore()
  })

  it("allows requests under the limit", () => {
    expect(rateLimit("login:1", 2, 60_000).ok).toBe(true)
    expect(rateLimit("login:1", 2, 60_000).ok).toBe(true)
  })

  it("blocks requests over the limit", () => {
    rateLimit("login:2", 1, 60_000)
    expect(rateLimit("login:2", 1, 60_000).ok).toBe(false)
  })
})
