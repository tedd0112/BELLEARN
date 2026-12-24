import type { Metadata } from "next"

interface SEOProps {
  title: string
  description: string
  image?: string
  url?: string
  type?: "website" | "article"
}

export function generateMetadata({ title, description, image, url }: SEOProps): Metadata {
  const siteName = "Bella Institute"
  const fullTitle = `${title} | ${siteName}`
  const defaultImage = "/og-image.png"

  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      url: url || "https://bellainstitute.com",
      siteName,
      images: [
        {
          url: image || defaultImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image || defaultImage],
    },
  }
}

export default function SEO({ title, description, image, url, type = "website" }: SEOProps) {
  const siteName = "Bella Institute"
  const fullTitle = `${title} | ${siteName}`
  const defaultImage = "/og-image.png"

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image || defaultImage} />
      <meta property="og:url" content={url || "https://bellainstitute.com"} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image || defaultImage} />
    </>
  )
}
