"use client"

import { useEffect, useState } from "react"
import { Download } from "lucide-react"

interface PDFViewerProps {
  pdfUrl: string
  topicId?: string
  title?: string
  isPurchased?: boolean
  onPurchaseClick?: () => void
  allowDownload?: boolean
  className?: string
}

export default function PDFViewer({
  pdfUrl,
  topicId,
  title,
  isPurchased = false,
  onPurchaseClick,
  allowDownload = false,
  className = "",
}: PDFViewerProps) {
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadPDF = async () => {
      setIsLoading(true)
      setError(null)

      if (!isPurchased) {
        setViewerUrl(null)
        setIsLoading(false)
        return
      }

      try {
        const query = topicId
          ? `/api/downloads/sign?topicId=${encodeURIComponent(topicId)}`
          : `/api/downloads/sign?url=${encodeURIComponent(pdfUrl)}`
        const response = await fetch(query, { credentials: "include" })
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.error || "Failed to load PDF")
        }
        setViewerUrl(data.signedUrl || data.url)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load PDF. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    loadPDF()
  }, [pdfUrl, topicId, isPurchased])

  const handleDownload = async () => {
    if (!allowDownload || !isPurchased) return

    try {
      const response = await fetch("/api/downloads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ topicId }),
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Download failed")
      }

      const link = document.createElement("a")
      link.href = data.signedUrl || data.url
      link.download = title || "document.pdf"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error("Download failed:", err)
      alert("Failed to download PDF. Please try again.")
    }
  }

  if (isLoading) {
    return (
      <div className={`bg-gray-50 rounded-lg border border-gray-200 ${className}`}>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-sm text-muted-foreground">Loading PDF...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`bg-red-50 rounded-lg border border-red-200 ${className}`}>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!isPurchased) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
        <div className="flex items-center justify-center h-96">
          <div className="text-center max-w-md mx-auto p-8">
            <h3 className="text-xl font-semibold mb-2">This content is locked</h3>
            <p className="text-muted-foreground mb-6">Purchase this course to unlock the full PDF materials.</p>
            {onPurchaseClick && (
              <button
                onClick={onPurchaseClick}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
              >
                Purchase Course
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      <div className="flex items-center justify-between gap-4 p-4 border-b border-gray-200 bg-gray-50">
        <p className="text-sm font-medium">{title || "Course material"}</p>
        {allowDownload && (
          <button
            onClick={handleDownload}
            className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
            aria-label="Download PDF"
          >
            <Download className="h-5 w-5" />
          </button>
        )}
      </div>
      <iframe title={title || "Course PDF"} src={viewerUrl || undefined} className="w-full h-[700px] bg-gray-100" />
    </div>
  )
}
