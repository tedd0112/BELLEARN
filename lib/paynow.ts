import { createHash } from "node:crypto"

export function generatePaynowHash(values: Record<string, string>, integrationKey: string) {
  const concatenated = Object.values(values).join("") + integrationKey
  return createHash("sha512").update(concatenated, "utf8").digest("hex").toUpperCase()
}

export function parsePaynowMessage(body: string) {
  const values: Record<string, string> = {}
  for (const pair of body.split("&")) {
    if (!pair) continue
    const separator = pair.indexOf("=")
    const rawKey = separator === -1 ? pair : pair.slice(0, separator)
    const rawValue = separator === -1 ? "" : pair.slice(separator + 1)
    values[decodeURIComponent(rawKey.replace(/\+/g, " "))] = decodeURIComponent(rawValue.replace(/\+/g, " "))
  }
  return values
}

export function verifyPaynowHash(values: Record<string, string>, integrationKey: string) {
  const received = values.hash
  if (!received) return false
  const withoutHash: Record<string, string> = {}
  for (const [key, value] of Object.entries(values)) {
    if (key.toLowerCase() === "hash") continue
    withoutHash[key] = value
  }
  return generatePaynowHash(withoutHash, integrationKey) === received.toUpperCase()
}

export function paynowConfigured() {
  return Boolean(process.env.PAYNOW_INTEGRATION_ID && process.env.PAYNOW_INTEGRATION_KEY)
}

export async function initiatePaynowTransaction(input: {
  reference: string
  amount: string
  additionalInfo: string
  returnUrl: string
  resultUrl: string
  authEmail: string
  authName?: string
  authPhone?: string
}) {
  const integrationId = process.env.PAYNOW_INTEGRATION_ID
  const integrationKey = process.env.PAYNOW_INTEGRATION_KEY
  if (!integrationId || !integrationKey) {
    throw new Error("Paynow is not configured")
  }

  const fields: Record<string, string> = {
    id: integrationId,
    reference: input.reference,
    amount: input.amount,
    additionalinfo: input.additionalInfo,
    returnurl: input.returnUrl,
    resulturl: input.resultUrl,
    authemail: input.authEmail,
    status: "Message",
  }

  if (input.authName) fields.authname = input.authName
  if (input.authPhone) fields.authphone = input.authPhone

  fields.hash = generatePaynowHash(fields, integrationKey)

  const response = await fetch("https://www.paynow.co.zw/interface/initiatetransaction", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
  })

  const text = await response.text()
  const parsed = parsePaynowMessage(text)
  if (!verifyPaynowHash(parsed, integrationKey)) {
    throw new Error("Paynow returned an invalid hash")
  }
  if ((parsed.status || "").toLowerCase() !== "ok" || !parsed.browserurl) {
    throw new Error(parsed.error || "Unable to start Paynow checkout")
  }

  return {
    browserUrl: parsed.browserurl,
    pollUrl: parsed.pollurl,
  }
}

export async function initiateEcocashTransaction(input: {
  reference: string
  amount: string
  additionalInfo: string
  returnUrl: string
  resultUrl: string
  authEmail: string
  phone: string
}) {
  const integrationId = process.env.PAYNOW_INTEGRATION_ID
  const integrationKey = process.env.PAYNOW_INTEGRATION_KEY
  if (!integrationId || !integrationKey) {
    throw new Error("Paynow is not configured")
  }

  const fields: Record<string, string> = {
    id: integrationId,
    reference: input.reference,
    amount: input.amount,
    additionalinfo: input.additionalInfo,
    returnurl: input.returnUrl,
    resulturl: input.resultUrl,
    authemail: input.authEmail,
    phone: input.phone,
    method: "ecocash",
    status: "Message",
  }
  fields.hash = generatePaynowHash(fields, integrationKey)

  const response = await fetch("https://www.paynow.co.zw/interface/remotetransaction", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields),
  })

  const text = await response.text()
  const parsed = parsePaynowMessage(text)
  if (!verifyPaynowHash(parsed, integrationKey)) {
    throw new Error("Paynow returned an invalid hash")
  }
  if ((parsed.status || "").toLowerCase() !== "ok") {
    throw new Error(parsed.error || "Unable to start Ecocash payment")
  }

  return {
    pollUrl: parsed.pollurl,
    instructions: parsed.instructions || "Approve the Ecocash prompt on your phone.",
  }
}

export async function pollPaynowStatus(pollUrl: string) {
  const integrationKey = process.env.PAYNOW_INTEGRATION_KEY
  if (!integrationKey) {
    throw new Error("Paynow is not configured")
  }

  const response = await fetch(pollUrl, { method: "POST" })
  const parsed = parsePaynowMessage(await response.text())
  if (!verifyPaynowHash(parsed, integrationKey)) {
    throw new Error("Paynow poll returned an invalid hash")
  }
  return parsed
}
