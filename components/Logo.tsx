import Link from "next/link"

// Bella Institute logo component
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-primary"
        aria-hidden="true"
      >
        <path d="M16 2L4 9v14l12 7 12-7V9L16 2z" fill="currentColor" opacity="0.2" />
        <path d="M16 2L4 9v5l12-7 12 7V9L16 2z" fill="currentColor" />
        <circle cx="16" cy="16" r="5" fill="currentColor" />
      </svg>
      <span className="text-xl font-semibold text-foreground">Bella Institute</span>
    </Link>
  )
}
