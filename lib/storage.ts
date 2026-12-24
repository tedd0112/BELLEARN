import { createHmac, timingSafeEqual } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads")

function getStorageSecret() {
  return process.env.AUTH_SECRET || "bella-institute-dev-storage-secret"
}

export { validateImageFile, validatePDFFile } from "@/lib/file-validation"

export async function saveUploadedFile(file: File, folder: "pdfs" | "covers") {
  const bytes = Buffer.from(await file.arrayBuffer())
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-")
  const filename = `${Date.now()}-${safeName}`
  const directory = path.join(UPLOAD_DIR, folder)
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, filename), bytes)
  return `/api/files/${folder}/${filename}`
}

export function createSignedFileUrl(filePath: string, expiresInSeconds = 3600) {
  const expires = Math.floor(Date.now() / 1000) + expiresInSeconds
  const payload = `${filePath}:${expires}`
  const signature = createHmac("sha256", getStorageSecret()).update(payload).digest("hex")
  const params = new URLSearchParams({
    path: filePath,
    expires: String(expires),
    signature,
  })
  return `/api/downloads/file?${params.toString()}`
}

export function verifySignedFileUrl(filePath: string, expires: string, signature: string) {
  const expiry = Number(expires)
  if (!Number.isFinite(expiry) || expiry < Math.floor(Date.now() / 1000)) {
    return false
  }

  const expected = createHmac("sha256", getStorageSecret()).update(`${filePath}:${expires}`).digest("hex")
  const expectedBuffer = Buffer.from(expected)
  const actualBuffer = Buffer.from(signature)
  if (expectedBuffer.length !== actualBuffer.length) {
    return false
  }
  return timingSafeEqual(expectedBuffer, actualBuffer)
}

export function resolveStoredFilePath(filePath: string) {
  if (filePath.startsWith("/sample-pdfs/")) {
    return path.join(process.cwd(), "public", filePath.replace(/^\//, ""))
  }

  if (filePath.startsWith("/api/files/")) {
    const relative = filePath.replace("/api/files/", "")
    return path.join(UPLOAD_DIR, relative)
  }

  return null
}

export async function generateSignedUrl(url: string, expiresIn = 3600): Promise<string> {
  return createSignedFileUrl(url, expiresIn)
}
