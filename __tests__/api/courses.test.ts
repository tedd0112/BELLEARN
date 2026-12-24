import { describe, expect, it } from "vitest"
import { GET } from "@/app/api/courses/route"

describe("GET /api/courses", () => {
  it("returns published courses", async () => {
    const request = new Request("http://localhost:3000/api/courses")
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(Array.isArray(data.courses)).toBe(true)
    expect(data.courses.length).toBeGreaterThan(0)
  })

  it("filters by category", async () => {
    const request = new Request("http://localhost:3000/api/courses?category=IGCSE")
    const response = await GET(request)
    const data = await response.json()

    expect(data.courses.every((course: { category: string }) => course.category === "IGCSE")).toBe(true)
  })
})
