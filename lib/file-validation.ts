export function validatePDFFile(file: File): { valid: boolean; error?: string } {
  if (file.type !== "application/pdf") {
    return { valid: false, error: "File must be a PDF" }
  }

  const maxSize = 50 * 1024 * 1024
  if (file.size > maxSize) {
    return { valid: false, error: "File size must be less than 50MB" }
  }

  return { valid: true }
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  if (!file.type.startsWith("image/")) {
    return { valid: false, error: "File must be an image" }
  }

  const maxSize = 10 * 1024 * 1024
  if (file.size > maxSize) {
    return { valid: false, error: "Image size must be less than 10MB" }
  }

  return { valid: true }
}
