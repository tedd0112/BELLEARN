import Image from "next/image"
import type { Course } from "@/lib/types"
import { Separator } from "./ui/separator"

interface CheckoutSummaryProps {
  course: Course
}

export function CheckoutSummary({ course }: CheckoutSummaryProps) {
  const priceDisplay = (course.priceCents / 100).toFixed(2)
  const taxAmount = (course.priceCents * 0.1).toFixed(0)
  const totalCents = course.priceCents + Number.parseInt(taxAmount)
  const totalDisplay = (totalCents / 100).toFixed(2)

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        {course.coverUrl && (
          <div className="relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0 bg-muted">
            <Image src={course.coverUrl || "/placeholder.svg"} alt={course.title} fill className="object-cover" />
          </div>
        )}
        <div className="flex-1">
          <h3 className="font-semibold mb-1">{course.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold">${priceDisplay}</p>
        </div>
      </div>

      <Separator />

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span>${priceDisplay}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Tax</span>
          <span>${(Number.parseInt(taxAmount) / 100).toFixed(2)}</span>
        </div>
        <Separator />
        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span className="text-primary">${totalDisplay}</span>
        </div>
      </div>
    </div>
  )
}
