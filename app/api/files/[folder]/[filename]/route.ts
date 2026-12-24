import { readFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import { jsonError } from "@/lib/api"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ folder: string; filename: string }> },
) {
  const user = await getSessionUser()
  if (!user || user.role !== "admin") {
    return jsonError("Forbidden", 403)
  }

  const { folder, filename } = await params
  if (!["pdfs", "covers"].includes(folder) || filename.includes("..")) {
    return jsonError("Not found", 404)
  }

  try {
    const filePath = path.join(process.cwd(), "storage", "uploads", folder, filename)
    const file = await readFile(filePath)
    const contentType = folder === "covers" ? "image/jpeg" : "application/pdf"
    return new NextResponse(file, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=60",
      },
    })
  } catch {
    return jsonError("File not found", 404)
  }
}
