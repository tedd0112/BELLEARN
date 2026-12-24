import { describe, expect, it } from "vitest"
import { generatePaynowHash, parsePaynowMessage, verifyPaynowHash } from "@/lib/paynow"

describe("Paynow hashing", () => {
  it("matches the documented Paynow example hash", () => {
    const hash = generatePaynowHash(
      {
        id: "1201",
        reference: "TEST REF",
        amount: "99.99",
        additionalinfo: "A test ticket transaction",
        returnurl: "http://www.google.com/search?q=returnurl",
        resulturl: "http://www.google.com/search?q=resulturl",
        status: "Message",
      },
      "3e9fed89-60e1-4ce5-ab6e-6b1eb2d4f977",
    )

    expect(hash).toBe(
      "2A033FC38798D913D42ECB786B9B19645ADEDBDE788862032F1BD82CF3B92DEF84F316385D5B40DBB35F1A4FD7D5BFE73835174136463CDD48C9366B0749C689",
    )
  })

  it("parses and verifies an inbound Paynow message", () => {
    const integrationKey = "3e9fed89-60e1-4ce5-ab6e-6b1eb2d4f977"
    const values = {
      status: "Ok",
      browserurl: "https://www.paynow.co.zw/Payment/ConfirmPayment/1",
      pollurl: "https://www.paynow.co.zw/Interface/CheckPayment/1",
    }
    const hash = generatePaynowHash(values, integrationKey)
    const parsed = parsePaynowMessage(
      `status=Ok&browserurl=${encodeURIComponent(values.browserurl)}&pollurl=${encodeURIComponent(values.pollurl)}&hash=${hash}`,
    )

    expect(verifyPaynowHash(parsed, integrationKey)).toBe(true)
  })
})
