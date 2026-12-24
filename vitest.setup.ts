import { readFileSync } from "node:fs"
import { resolve } from "node:path"

try {
  const envFile = readFileSync(resolve(process.cwd(), ".env.local"), "utf8")
  for (const line of envFile.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const separator = trimmed.indexOf("=")
    if (separator === -1) continue
    const key = trimmed.slice(0, separator)
    const value = trimmed.slice(separator + 1)
    if (!process.env[key]) process.env[key] = value
  }
} catch {
  // Tests that need a database will fail clearly if env is missing.
}
