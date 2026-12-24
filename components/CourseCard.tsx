import Link from "next/link"
import Image from "next/image"
import type { Course } from "@/lib/types"
import { Card, CardFooter, CardHeader } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"

interface CourseCardProps {
  course: Course
  showCategory?: boolean
}

export function CourseCard({ course, showCategory = true }: CourseCardProps) {
  const priceDisplay = (course.priceCents / 100).toFixed(2)

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-shadow hover:shadow-lg">
      <Link href={`/courses/${course.slug}`} className="block">
        <div className="relative w-full aspect-video bg-muted">
          {course.coverUrl ? (
            <Image
              src={course.coverUrl || "/placeholder.svg"}
              alt={course.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <span className="text-sm">No image</span>
            </div>
          )}
          {showCategory && (
            <Badge className="absolute top-3 right-3" variant={course.category === "IGCSE" ? "default" : "secondary"}>
              {course.category}
            </Badge>
          )}
        </div>
      </Link>

      <CardHeader className="flex-1">
        <Link href={`/courses/${course.slug}`}>
          <h3 className="font-semibold text-lg leading-tight hover:text-primary transition line-clamp-2">
            {course.title}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{course.description}</p>
      </CardHeader>

      <CardFooter className="flex items-center justify-between pt-4 border-t border-border">
        <div>
          <span className="text-2xl font-bold text-primary">${priceDisplay}</span>
          {course.instructorName && <p className="text-xs text-muted-foreground mt-1">by {course.instructorName}</p>}
        </div>
        <Link href={`/courses/${course.slug}`}>
          <Button size="sm">View Course</Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
