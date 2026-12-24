import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth"
import { saveUploadedFile, validateImageFile, validatePDFFile } from "@/lib/storage"
import { handleRouteError, jsonError } from "@/lib/api"

export async function POST(request: Request) {
  try {
    await requireAdmin()
    const formData = await request.formData()
    const file = formData.get("file")
    const kind = String(formData.get("kind") || "pdf")

    if (!(file instanceof File)) {
      return jsonError("File is required", 400)
    }

    if (kind === "cover") {
      const validation = validateImageFile(file)
      if (!validation.valid) {
        return jsonError(validation.error || "Invalid image", 400)
      }
      const url = await saveUploadedFile(file, "covers")
      return NextResponse.json({ url })
    }

    const validation = validatePDFFile(file)
    if (!validation.valid) {
      return jsonError(validation.error || "Invalid PDF", 400)
    }

    const url = await saveUploadedFile(file, "pdfs")
    return NextResponse.json({ url, filePath: url })
  } catch (error) {
    return handleRouteError(error)
  }
}
