"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, Upload, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { validatePDFFile } from "@/lib/file-validation"
import type { Course, Topic } from "@/lib/types"

interface CourseFormProps {
  course?: Course
  topics?: Topic[]
  isEditing?: boolean
}

export function CourseForm({ course, topics = [], isEditing = false }: CourseFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // Form state
  const [title, setTitle] = useState(course?.title || "")
  const [description, setDescription] = useState(course?.description || "")
  const [longDescription, setLongDescription] = useState(course?.longDescription || "")
  const [category, setCategory] = useState<"IGCSE" | "CPD">(course?.category || "IGCSE")
  const [priceCents, setPriceCents] = useState(course?.priceCents ? course.priceCents / 100 : 0)
  const [instructorName, setInstructorName] = useState(course?.instructorName || "")
  const [instructorBio, setInstructorBio] = useState(course?.instructorBio || "")
  const [published, setPublished] = useState(course?.published || false)
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [courseTopics, setCourseTopics] = useState<Array<{ title: string; file: File | null; order: number }>>(
    topics.map((t) => ({ title: t.title, file: null, order: t.order })) || [{ title: "", file: null, order: 1 }],
  )

  const handleAddTopic = () => {
    setCourseTopics([...courseTopics, { title: "", file: null, order: courseTopics.length + 1 }])
  }

  const handleRemoveTopic = (index: number) => {
    setCourseTopics(courseTopics.filter((_, i) => i !== index))
  }

  const handleTopicChange = (index: number, field: "title" | "file", value: string | File) => {
    const updated = [...courseTopics]
    if (field === "title") {
      updated[index].title = value as string
    } else {
      updated[index].file = value as File
    }
    setCourseTopics(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      // Validate form
      if (!title.trim() || !description.trim()) {
        throw new Error("Title and description are required")
      }

      if (courseTopics.some((t) => !t.title.trim())) {
        throw new Error("All topics must have a title")
      }

      let coverUrl = course?.coverUrl
      if (coverImage) {
        const formData = new FormData()
        formData.append("file", coverImage)
        formData.append("kind", "cover")
        const uploadResponse = await fetch("/api/uploads", {
          method: "POST",
          credentials: "include",
          body: formData,
        })
        const uploadData = await uploadResponse.json()
        if (!uploadResponse.ok) {
          throw new Error(uploadData.error || "Failed to upload cover image")
        }
        coverUrl = uploadData.url
      }

      const uploadedTopics = await Promise.all(
        courseTopics.map(async (topic, index) => {
          if (topic.file) {
            const validation = validatePDFFile(topic.file)
            if (!validation.valid) {
              throw new Error(validation.error)
            }

            const formData = new FormData()
            formData.append("file", topic.file)
            formData.append("kind", "pdf")
            const uploadResponse = await fetch("/api/uploads", {
              method: "POST",
              credentials: "include",
              body: formData,
            })
            const uploadData = await uploadResponse.json()
            if (!uploadResponse.ok) {
              throw new Error(uploadData.error || "Failed to upload PDF")
            }

            return {
              title: topic.title,
              pdfUrl: uploadData.url,
              order: index + 1,
            }
          }

          const existing = topics[index]
          if (existing) {
            return {
              title: topic.title,
              pdfUrl: existing.pdfUrl,
              order: index + 1,
              slug: existing.slug,
            }
          }

          return null
        }),
      )

      const courseData = {
        title,
        description,
        longDescription,
        category,
        priceCents: Math.round(priceCents * 100),
        instructorName,
        instructorBio,
        published,
        coverUrl,
      }

      const courseResponse = await fetch(isEditing && course ? `/api/courses/${course.slug}` : "/api/courses", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(courseData),
      })
      const saved = await courseResponse.json()
      if (!courseResponse.ok) {
        throw new Error(saved.error || "Failed to save course")
      }

      const savedCourse = saved.course as Course
      for (const topic of uploadedTopics.filter(Boolean)) {
        if (!topic) continue
        if (isEditing && topic.slug) {
          await fetch(`/api/courses/${savedCourse.slug}/topics/${topic.slug}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(topic),
          })
        } else {
          await fetch(`/api/courses/${savedCourse.slug}/topics`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(topic),
          })
        }
      }

      router.push("/admin/courses")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save course")
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Course Title *
            </label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., IGCSE Mathematics Complete Revision"
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Short Description *
            </label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description for course cards"
              rows={2}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="longDescription" className="text-sm font-medium">
              Full Description
            </label>
            <Textarea
              id="longDescription"
              value={longDescription}
              onChange={(e) => setLongDescription(e.target.value)}
              placeholder="Detailed course description"
              rows={4}
              disabled={isLoading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="category" className="text-sm font-medium">
                Category *
              </label>
              <Select value={category} onValueChange={(v) => setCategory(v as "IGCSE" | "CPD")} disabled={isLoading}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IGCSE">IGCSE Revision</SelectItem>
                  <SelectItem value="CPD">Professional CPD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="price" className="text-sm font-medium">
                Price (USD) *
              </label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={priceCents}
                onChange={(e) => setPriceCents(Number.parseFloat(e.target.value))}
                placeholder="29.99"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="coverImage" className="text-sm font-medium">
              Cover Image
            </label>
            <Input
              id="coverImage"
              type="file"
              accept="image/*"
              onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
              disabled={isLoading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Instructor Information */}
      <Card>
        <CardHeader>
          <CardTitle>Instructor Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="instructorName" className="text-sm font-medium">
              Instructor Name
            </label>
            <Input
              id="instructorName"
              value={instructorName}
              onChange={(e) => setInstructorName(e.target.value)}
              placeholder="Dr. Jane Doe"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="instructorBio" className="text-sm font-medium">
              Instructor Bio
            </label>
            <Textarea
              id="instructorBio"
              value={instructorBio}
              onChange={(e) => setInstructorBio(e.target.value)}
              placeholder="Brief bio and credentials"
              rows={3}
              disabled={isLoading}
            />
          </div>
        </CardContent>
      </Card>

      {/* Course Topics */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Course Topics</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={handleAddTopic} disabled={isLoading}>
              <Upload className="h-4 w-4 mr-2" />
              Add Topic
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {courseTopics.map((topic, index) => (
            <div key={index} className="flex gap-4 items-start p-4 border border-border rounded-lg">
              <div className="flex-1 space-y-3">
                <Input
                  placeholder="Topic title"
                  value={topic.title}
                  onChange={(e) => handleTopicChange(index, "title", e.target.value)}
                  disabled={isLoading}
                />
                <Input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleTopicChange(index, "file", file)
                  }}
                  disabled={isLoading}
                />
                {topic.file && <p className="text-xs text-muted-foreground">Selected: {topic.file.name}</p>}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleRemoveTopic(index)}
                disabled={isLoading || courseTopics.length === 1}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Publishing Options */}
      <Card>
        <CardHeader>
          <CardTitle>Publishing</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Publish Course</p>
              <p className="text-sm text-muted-foreground">Make this course visible to students</p>
            </div>
            <Switch checked={published} onCheckedChange={setPublished} disabled={isLoading} />
          </div>
        </CardContent>
      </Card>

      {/* Submit Buttons */}
      <div className="flex gap-3">
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {isEditing ? "Saving..." : "Creating..."}
            </>
          ) : isEditing ? (
            "Save Changes"
          ) : (
            "Create Course"
          )}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
