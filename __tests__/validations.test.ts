import { describe, expect, it } from "vitest"
import { loginSchema, registerSchema } from "@/lib/validations"

describe("auth validation", () => {
  it("accepts a valid login payload", () => {
    expect(loginSchema.parse({ email: "john@example.com", password: "secret" }).email).toBe("john@example.com")
  })

  it("rejects a short registration password", () => {
    expect(() =>
      registerSchema.parse({ name: "Jane Doe", email: "jane@example.com", password: "short" }),
    ).toThrow()
  })
})
