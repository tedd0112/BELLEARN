import { readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { Pool } from "@neondatabase/serverless"

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  console.error("DATABASE_URL is required")
  process.exit(1)
}

const scriptsDir = dirname(fileURLToPath(import.meta.url))
const sqlFiles = readdirSync(scriptsDir)
  .filter((name) => name.endsWith(".sql"))
  .sort()

const pool = new Pool({ connectionString: databaseUrl })

try {
  for (const file of sqlFiles) {
    const schema = readFileSync(join(scriptsDir, file), "utf8")
    await pool.query(schema)
    console.log(`Applied ${file}`)
  }

  const tables = await pool.query(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename
  `)

  console.log("Migration complete. Tables:")
  for (const row of tables.rows) {
    console.log(`- ${row.tablename}`)
  }
} finally {
  await pool.end()
}
