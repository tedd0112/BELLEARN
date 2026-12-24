# Bella Institute Learning Platform

A modern, accessible learning platform built with Next.js for selling and delivering PDF-based educational courses.

## Features

- 📚 Course catalog with IGCSE Revision and Professional CPD courses
- 🔐 User authentication and authorization
- 💳 Stripe payment integration for course purchases
- 📖 In-browser PDF viewer for course materials
- 👤 User dashboard with purchased courses and progress tracking
- 🛠️ Admin panel for course and content management
- 📱 Fully responsive design
- ♿ WCAG 2.1 AA accessibility compliant
- 🎨 Clean, professional academic aesthetic

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui
- **Authentication**: Mock auth (ready for Supabase Auth)
- **Payments**: Stripe Checkout
- **Storage**: Mock storage (ready for Supabase Storage or AWS S3)
- **PDF Rendering**: react-pdf

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm (or npm)
- Stripe account (for payments)
- Supabase account (optional, for database and auth)

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd bella-institute
\`\`\`

2. Install dependencies:
\`\`\`bash
pnpm install
\`\`\`

3. Copy environment variables:
\`\`\`bash
cp .env.example .env.local
\`\`\`

4. Fill in your environment variables in `.env.local`

5. Run the development server:
\`\`\`bash
pnpm dev
\`\`\`

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Mock Data

The application includes comprehensive mock data for local development:

- **Courses**: 5 sample courses (IGCSE Math, Biology, Chemistry, Customer Service CPD, Leadership CPD)
- **Topics**: Sample topics for each course
- **Users**: Test users with different roles
- **Purchases**: Pre-configured purchases for testing

### Test Accounts

- **Student**: john@example.com
- **Admin**: admin@bellainstitute.com

## Project Structure

\`\`\`
bella-institute/
├── app/                    # Next.js app router pages
│   ├── (public)/          # Public pages (home, courses, auth)
│   ├── dashboard/         # User dashboard
│   ├── admin/             # Admin panel
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn UI components
│   ├── Header.tsx        # Navigation header
│   ├── Footer.tsx        # Site footer
│   └── ...
├── lib/                   # Utilities and helpers
│   ├── types.ts          # TypeScript interfaces
│   ├── mock-auth.ts      # Mock authentication
│   ├── mock-data.ts      # Mock data access layer
│   └── storage.ts        # Storage utilities
├── data/                  # Sample data for development
│   ├── sample-courses.ts
│   ├── sample-topics.ts
│   └── sample-users.ts
└── hooks/                 # Custom React hooks
    ├── use-user.ts
    └── use-purchases.ts
\`\`\`

## Integrating Real Backend Services

### Supabase Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)

2. Run the database migrations in \`/scripts/supabase-schema.sql\`

3. Enable Supabase Auth in your project settings

4. Update \`.env.local\` with your Supabase credentials

5. Replace mock auth calls in:
   - \`lib/mock-auth.ts\` → Use \`@supabase/auth-helpers-nextjs\`
   - \`lib/mock-data.ts\` → Use Supabase client queries

### Stripe Setup

1. Get your API keys from [stripe.com/dashboard](https://dashboard.stripe.com)

2. Add keys to \`.env.local\`

3. Update \`app/api/payments/create-session/route.ts\` with your product configuration

4. Set up webhook endpoint at \`/api/webhooks/stripe\`

### Storage Setup (Supabase Storage)

1. Create a storage bucket in Supabase named \`course-pdfs\`

2. Set up Row Level Security (RLS) policies

3. Update \`lib/storage.ts\` to use Supabase Storage SDK

### Storage Setup (AWS S3)

1. Create an S3 bucket and configure CORS

2. Add AWS credentials to \`.env.local\`

3. Update \`lib/storage.ts\` to use AWS SDK v3

## TODO: Replace Mock Implementation

Search for \`TODO\` comments in the codebase to find areas that need real implementations:

- [ ] Replace mock auth with Supabase Auth or custom auth
- [ ] Replace mock data access with real database queries
- [ ] Implement real PDF upload to Supabase Storage or S3
- [ ] Set up Stripe webhook handlers
- [ ] Configure email notifications
- [ ] Add analytics tracking
- [ ] Implement search functionality with full-text search
- [ ] Add course reviews and ratings

## Deployment

### Deploy to Vercel

1. Push code to GitHub

2. Import project in [Vercel Dashboard](https://vercel.com/new)

3. Add environment variables in project settings

4. Deploy!

## Accessibility

This application follows WCAG 2.1 AA guidelines:

- Semantic HTML structure
- Keyboard navigation support
- ARIA labels and roles
- Focus indicators
- Skip to content link
- Sufficient color contrast
- Responsive text sizing

## License

MIT

## Support

For issues or questions, please open an issue on GitHub or contact support@bellainstitute.com
