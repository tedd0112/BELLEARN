import { readFile } from "node:fs/promises"
import { NextResponse } from "next/server"
import { resolveStoredFilePath, verifySignedFileUrl } from "@/lib/storage"
import { jsonError } from "@/lib/api"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const filePath = searchParams.get("path")
    const expires = searchParams.get("expires")
    const signature = searchParams.get("signature")

    if (!filePath || !expires || !signature) {
      return jsonError("Invalid download link", 400)
    }

    if (!verifySignedFileUrl(filePath, expires, signature)) {
      return jsonError("Download link is invalid or expired", 403)
    }

    const absolutePath = resolveStoredFilePath(filePath)
    if (!absolutePath) {
      return jsonError("File not found", 404)
    }

    const file = await readFile(absolutePath)
    const filename = filePath.split("/").pop() || "course-material.pdf"

    return new NextResponse(file, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "private, max-age=60",
      },
    })
  } catch (error) {
    console.error(error)
    return jsonError("Unable to download file", 500)
  }
}
