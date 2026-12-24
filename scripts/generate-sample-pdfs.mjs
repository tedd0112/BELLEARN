import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const files = [
  ["algebra.pdf", "Algebra Fundamentals"],
  ["geometry.pdf", "Geometry and Shapes"],
  ["trigonometry.pdf", "Trigonometry"],
  ["statistics.pdf", "Statistics and Probability"],
  ["cells.pdf", "Cell Biology"],
  ["genetics.pdf", "Genetics and DNA"],
  ["ecology.pdf", "Ecology and Ecosystems"],
  ["communication.pdf", "Effective Communication"],
  ["conflict.pdf", "Conflict Resolution"],
  ["psychology.pdf", "Understanding Customers"],
  ["leadership.pdf", "Leadership Principles"],
  ["team-building.pdf", "Team Building"],
  ["strategy.pdf", "Strategic Thinking"],
  ["atoms.pdf", "Atomic Structure"],
  ["bonding.pdf", "Chemical Bonding"],
  ["organic.pdf", "Organic Chemistry"],
]

function escapePdf(text) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
}

function buildPdf(title) {
  const lines = [
    "BT /F1 22 Tf 72 720 Td (" + escapePdf(title) + ") Tj ET",
    "BT /F1 12 Tf 72 690 Td (Bella Institute course material) Tj ET",
    "BT /F1 12 Tf 72 670 Td (This sample PDF is served by the backend storage layer.) Tj ET",
  ]
  const stream = lines.join("\n")
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ]

  let pdf = "%PDF-1.4\n"
  const offsets = [0]
  for (const object of objects) {
    offsets.push(pdf.length)
    pdf += object + "\n"
  }
  const xrefStart = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += "0000000000 65535 f \n"
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  return pdf
}

const outDir = join(process.cwd(), "public", "sample-pdfs")
mkdirSync(outDir, { recursive: true })

for (const [filename, title] of files) {
  writeFileSync(join(outDir, filename), buildPdf(title))
}

console.log(`Wrote ${files.length} sample PDFs to public/sample-pdfs`)
