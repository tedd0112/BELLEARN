"use client"

import { Button } from "@/components/ui/button"

export function AppleAuthButton({ disabled }: { disabled?: boolean }) {
  return (
    <Button
      variant="outline"
      className="w-full bg-transparent"
      type="button"
      disabled={disabled}
      onClick={() => {
        window.location.href = "/api/auth/apple"
      }}
    >
      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M16.37 12.64c.03 3.2 2.8 4.27 2.83 4.28-.02.08-.44 1.52-1.46 3.01-.88 1.29-1.79 2.57-3.23 2.6-1.41.03-1.87-.84-3.48-.84-1.62 0-2.12.81-3.46.87-1.39.05-2.45-1.4-3.34-2.68-1.82-2.63-3.21-7.43-1.34-10.67.93-1.61 2.59-2.63 4.39-2.66 1.37-.03 2.66.92 3.48.92s2.4-1.14 4.05-.97c.69.03 2.63.28 3.87 2.1-.1.06-2.31 1.35-2.31 4.04zM14.7 4.7c.74-.9 1.24-2.14 1.1-3.38-1.07.04-2.36.71-3.13 1.61-.69.8-1.29 2.08-1.13 3.3 1.19.09 2.41-.61 3.16-1.53z"
        />
      </svg>
      Apple
    </Button>
  )
}
