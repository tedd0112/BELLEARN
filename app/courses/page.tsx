"use client"

import { useState, useMemo, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Search, SlidersHorizontal } from "lucide-react"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { CourseCard } from "@/components/CourseCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import type { Course } from "@/lib/types"

function CoursesContent() {
  const searchParams = useSearchParams()
  const categoryParam = searchParams?.get("category")
  const searchParam = searchParams?.get("search")

  const [searchQuery, setSearchQuery] = useState(searchParam || "")
  const [categoryFilter, setCategoryFilter] = useState<string>(categoryParam || "all")
  const [sortBy, setSortBy] = useState<string>("featured")
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const response = await fetch("/api/courses")
        const data = await response.json()
        setCourses(data.courses ?? [])
      } catch {
        setCourses([])
      } finally {
        setLoading(false)
      }
    }

    loadCourses()
  }, [])

  const filteredAndSortedCourses = useMemo(() => {
    let filtered = courses

    // Apply category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((c) => c.category === categoryFilter)
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (c) => c.title.toLowerCase().includes(query) || c.description.toLowerCase().includes(query),
      )
    }

    // Apply sorting
    const sorted = [...filtered]
    switch (sortBy) {
      case "price-low":
        sorted.sort((a, b) => a.priceCents - b.priceCents)
        break
      case "price-high":
        sorted.sort((a, b) => b.priceCents - a.priceCents)
        break
      case "title":
        sorted.sort((a, b) => a.title.localeCompare(b.title))
        break
      case "featured":
      default:
        sorted.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    }

    return sorted
  }, [courses, categoryFilter, searchQuery, sortBy])

  const handleClearFilters = () => {
    setSearchQuery("")
    setCategoryFilter("all")
    setSortBy("featured")
  }

  const hasActiveFilters = searchQuery.trim() !== "" || categoryFilter !== "all"

  return (
    <>
      <Header />
      <main id="main-content" className="min-h-screen">
        {/* Page Header */}
        <section className="bg-primary/5 py-12 lg:py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">Course Catalog</h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Explore our collection of expert-curated courses designed to help you achieve your learning goals.
            </p>
          </div>
        </section>

        {/* Filters Section */}
        <section className="bg-background border-b border-border py-6">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
              {/* Search */}
              <div className="relative flex-1 w-full lg:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  aria-label="Search courses"
                />
              </div>

              {/* Category Filter */}
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full lg:w-[180px]" aria-label="Filter by category">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="IGCSE">IGCSE Revision</SelectItem>
                  <SelectItem value="CPD">Professional CPD</SelectItem>
                </SelectContent>
              </Select>

              {/* Sort By */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full lg:w-[180px]" aria-label="Sort courses by">
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="title">Title (A-Z)</SelectItem>
                  <SelectItem value="price-low">Price (Low to High)</SelectItem>
                  <SelectItem value="price-high">Price (High to Low)</SelectItem>
                </SelectContent>
              </Select>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button variant="ghost" onClick={handleClearFilters} className="w-full lg:w-auto">
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </section>

        {/* Results Section */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                Showing {filteredAndSortedCourses.length} {filteredAndSortedCourses.length === 1 ? "course" : "courses"}
              </p>
              {hasActiveFilters && (
                <div className="flex items-center gap-2 flex-wrap">
                  {searchQuery && (
                    <Badge variant="secondary" className="gap-1">
                      Search: {searchQuery}
                    </Badge>
                  )}
                  {categoryFilter !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {categoryFilter}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {loading ? (
              <div className="text-center py-16 text-muted-foreground">Loading courses...</div>
            ) : filteredAndSortedCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAndSortedCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-lg text-muted-foreground mb-4">No courses found matching your criteria.</p>
                <Button onClick={handleClearFilters} variant="outline">
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}

export default function CoursesPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="min-h-screen flex items-center justify-center">
            <p>Loading courses...</p>
          </main>
          <Footer />
        </>
      }
    >
      <CoursesContent />
    </Suspense>
  )
}
