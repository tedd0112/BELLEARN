# Bella Institute Backend Implementation Guide

**For: Backend Developer using Cursor AI**  
**Frontend: Complete and ready in this repository**  
**Goal: Build a production-ready backend API and database that powers the Bella Institute learning platform**

---

## Table of Contents

1. [Overview & Architecture](#overview--architecture)
2. [Technology Stack Recommendations](#technology-stack-recommendations)
3. [Database Schema](#database-schema)
4. [Authentication & Authorization](#authentication--authorization)
5. [API Endpoints Specification](#api-endpoints-specification)
6. [Payment Integration (Stripe)](#payment-integration-stripe)
7. [File Storage & Uploads](#file-storage--uploads)
8. [Email Service](#email-service)
9. [Security & Best Practices](#security--best-practices)
10. [Environment Variables](#environment-variables)
11. [Testing Requirements](#testing-requirements)
12. [Deployment Checklist](#deployment-checklist)
13. [Frontend Integration Points](#frontend-integration-points)

---

## Overview & Architecture

### What the Frontend Expects

The frontend is a Next.js 15 application using the App Router with:
- **Client-side state management**: Mock data currently, needs real API calls
- **Authentication**: Mock auth system ready to be replaced with real JWT/session-based auth
- **Payment flow**: Stripe integration scaffolded, needs backend session creation and webhook handling
- **File handling**: PDF upload and download with signed URLs
- **Admin panel**: Full CRUD operations for courses, topics, and users

### Backend Responsibilities

1. **Database**: PostgreSQL with Supabase (already integrated) or any PostgreSQL provider
2. **API Layer**: RESTful API or GraphQL (RESTful recommended for simplicity)
3. **Authentication**: Supabase Auth (recommended) or custom JWT-based auth
4. **Payments**: Stripe checkout session creation and webhook handling
5. **File Storage**: Supabase Storage (recommended) or AWS S3 for PDF uploads
6. **Email**: Transactional emails for purchases, password resets, course access
7. **Admin Access Control**: Role-based authorization (admin vs. regular user)

---

## Technology Stack Recommendations

### Recommended Stack (Supabase-first approach)

**Why Supabase?** Already integrated in the frontend, provides auth, database, storage, and row-level security out of the box.

\`\`\`
Database: PostgreSQL via Supabase
Authentication: Supabase Auth (with JWT tokens)
Storage: Supabase Storage (for PDFs)
API: Next.js API Routes + Server Actions (already in frontend)
Payments: Stripe (webhooks → Supabase)
Email: Resend or SendGrid
Hosting: Vercel (frontend + API routes) + Supabase
\`\`\`

### Alternative Stack (Custom backend)

\`\`\`
Database: PostgreSQL (Neon, Railway, or self-hosted)
Authentication: NextAuth.js or custom JWT with bcrypt
Storage: AWS S3 or Cloudflare R2
API: Next.js API Routes or separate Node.js/Express server
Payments: Stripe
Email: Resend, SendGrid, or AWS SES
Hosting: Vercel + your database provider
\`\`\`

**Recommendation**: Use Supabase for faster development. It's already integrated.

---

## Database Schema

### Core Tables

#### 1. `users` table

\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  role VARCHAR(50) DEFAULT 'user', -- 'user' or 'admin'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- RLS Policies (Supabase)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Admins can view all users
CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
\`\`\`

#### 2. `courses` table

\`\`\`sql
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug VARCHAR(255) UNIQUE NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL, -- 'IGCSE' or 'CPD'
  price_cents INTEGER NOT NULL, -- Price in cents (e.g., 2999 = $29.99)
  cover_url TEXT,
  instructor_name VARCHAR(255),
  instructor_bio TEXT,
  duration_hours INTEGER, -- Estimated completion time
  difficulty VARCHAR(50), -- 'beginner', 'intermediate', 'advanced'
  is_published BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_courses_slug ON courses(slug);
CREATE INDEX idx_courses_category ON courses(category);
CREATE INDEX idx_courses_is_published ON courses(is_published);
CREATE INDEX idx_courses_is_featured ON courses(is_featured);

-- RLS Policies
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Everyone can view published courses
CREATE POLICY "Anyone can view published courses" ON courses
  FOR SELECT USING (is_published = true);

-- Admins can view all courses
CREATE POLICY "Admins can view all courses" ON courses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Admins can insert/update/delete courses
CREATE POLICY "Admins can manage courses" ON courses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
\`\`\`

#### 3. `topics` table

\`\`\`sql
CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  slug VARCHAR(255) NOT NULL,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  pdf_url TEXT NOT NULL, -- URL to PDF in storage
  order_index INTEGER NOT NULL, -- For ordering topics within a course
  duration_minutes INTEGER, -- Estimated reading time
  is_preview BOOLEAN DEFAULT false, -- If true, free preview available
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(course_id, slug)
);

-- Indexes
CREATE INDEX idx_topics_course_id ON topics(course_id);
CREATE INDEX idx_topics_order ON topics(course_id, order_index);

-- RLS Policies
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;

-- Everyone can view topics of published courses
CREATE POLICY "Anyone can view topics of published courses" ON topics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM courses WHERE id = topics.course_id AND is_published = true
    )
  );

-- Admins can manage topics
CREATE POLICY "Admins can manage topics" ON topics
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
\`\`\`

#### 4. `purchases` table

\`\`\`sql
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  stripe_payment_intent_id VARCHAR(255) UNIQUE,
  stripe_session_id VARCHAR(255),
  amount_cents INTEGER NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, course_id) -- One purchase per user per course
);

-- Indexes
CREATE INDEX idx_purchases_user_id ON purchases(user_id);
CREATE INDEX idx_purchases_course_id ON purchases(course_id);
CREATE INDEX idx_purchases_status ON purchases(status);
CREATE INDEX idx_purchases_stripe_payment_intent ON purchases(stripe_payment_intent_id);

-- RLS Policies
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Users can view their own purchases
CREATE POLICY "Users can view own purchases" ON purchases
  FOR SELECT USING (auth.uid() = user_id);

-- Admins can view all purchases
CREATE POLICY "Admins can view all purchases" ON purchases
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only backend can insert/update purchases (via service role)
-- No public insert policy
\`\`\`

#### 5. `user_progress` table

\`\`\`sql
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  completed BOOLEAN DEFAULT false,
  last_accessed_at TIMESTAMP WITH TIME ZONE,
  completion_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);

-- Indexes
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_progress_topic_id ON user_progress(topic_id);

-- RLS Policies
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;

-- Users can view and update their own progress
CREATE POLICY "Users can manage own progress" ON user_progress
  FOR ALL USING (auth.uid() = user_id);

-- Admins can view all progress
CREATE POLICY "Admins can view all progress" ON user_progress
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
\`\`\`

#### 6. `downloads` table

\`\`\`sql
CREATE TABLE downloads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_downloads_user_id ON downloads(user_id);
CREATE INDEX idx_downloads_topic_id ON downloads(topic_id);
CREATE INDEX idx_downloads_downloaded_at ON downloads(downloaded_at DESC);

-- RLS Policies
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;

-- Users can view their own downloads
CREATE POLICY "Users can view own downloads" ON downloads
  FOR SELECT USING (auth.uid() = user_id);

-- Users can log their own downloads
CREATE POLICY "Users can log downloads" ON downloads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can view all downloads
CREATE POLICY "Admins can view all downloads" ON downloads
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );
\`\`\`

#### 7. `notifications` table (optional, for future features)

\`\`\`sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50), -- 'purchase', 'course_update', 'system'
  read BOOLEAN DEFAULT false,
  link TEXT, -- Optional link for notification
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_read ON notifications(user_id, read);

-- RLS Policies
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Users can mark their notifications as read
CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);
\`\`\`

### Database Functions & Triggers

#### Auto-update `updated_at` timestamp

\`\`\`sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_topics_updated_at BEFORE UPDATE ON topics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchases_updated_at BEFORE UPDATE ON purchases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_progress_updated_at BEFORE UPDATE ON user_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
\`\`\`

#### Helper function: Check if user has purchased course

\`\`\`sql
CREATE OR REPLACE FUNCTION user_has_purchased_course(
  p_user_id UUID,
  p_course_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM purchases
    WHERE user_id = p_user_id
      AND course_id = p_course_id
      AND status = 'completed'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
\`\`\`

#### View: Course with topic count and purchase count

\`\`\`sql
CREATE VIEW courses_with_stats AS
SELECT
  c.*,
  COUNT(DISTINCT t.id) as topic_count,
  COUNT(DISTINCT p.id) as purchase_count
FROM courses c
LEFT JOIN topics t ON t.course_id = c.id
LEFT JOIN purchases p ON p.course_id = c.id AND p.status = 'completed'
GROUP BY c.id;
\`\`\`

---

## Authentication & Authorization

### Recommended: Supabase Auth

**Why?** Already integrated in the frontend, handles JWT tokens, email verification, password reset, and social login out of the box.

#### Setup Steps

1. **Enable Email Auth in Supabase Dashboard**
   - Go to Authentication → Providers → Email
   - Enable email/password authentication
   - Configure email templates (welcome, reset password, confirm email)

2. **Create User Profile Trigger**

When a user signs up via Supabase Auth, automatically create a profile in the `users` table:

\`\`\`sql
-- Create a trigger that creates a user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    'user'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
\`\`\`

3. **Admin Role Assignment**

Manually assign admin role to specific users:

\`\`\`sql
-- Make a user an admin
UPDATE users SET role = 'admin' WHERE email = 'admin@bellainstitute.com';
\`\`\`

#### Frontend Integration Points

Replace these files with real Supabase Auth:

**`lib/mock-auth.ts` → Delete this file**

**Update `hooks/use-user.ts`:**

\`\`\`typescript
'use client'

import { useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import type { User } from '@/lib/types'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        setUser(profile)
      }
      
      setLoading(false)
    }

    getUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => setUser(data))
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return { user, loading, logout }
}
\`\`\`

**Update auth pages:**

- `app/auth/login/page.tsx` → Replace mock login with `supabase.auth.signInWithPassword()`
- `app/auth/register/page.tsx` → Replace mock register with `supabase.auth.signUp()`

#### Middleware for Protected Routes

Create `middleware.ts` in the root:

\`\`\`typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: any) {
          response.cookies.set({
            name,
            value: '',
            ...options,
          })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

  // Protected routes
  if (request.nextUrl.pathname.startsWith('/dashboard') && !session) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  // Admin routes
  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!session) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }

    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single()

    if (user?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*']
}
\`\`\`

---

## API Endpoints Specification

### All Required Endpoints

Use Next.js API Routes (already scaffolded in frontend). Replace mock implementations with real database calls.

#### 1. Authentication Endpoints

**Handled by Supabase Auth** - No custom endpoints needed unless you want custom logic.

Optional custom endpoints:

- `POST /api/auth/check-admin` - Verify if current user is admin
- `POST /api/auth/update-profile` - Update user profile

#### 2. Course Endpoints

**`GET /api/courses`** - List all published courses

\`\`\`typescript
// app/api/courses/route.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const search = searchParams.get('search')
  const sortBy = searchParams.get('sortBy') || 'created_at'

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookies().get(name)?.value
        },
      },
    }
  )

  let query = supabase
    .from('courses')
    .select('*, topics(count)')
    .eq('is_published', true)

  if (category) {
    query = query.eq('category', category)
  }

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`)
  }

  query = query.order(sortBy, { ascending: false })

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ courses: data })
}
\`\`\`

**`GET /api/courses/[slug]`** - Get single course with topics

**`POST /api/courses`** - Create new course (admin only)

**`PATCH /api/courses/[slug]`** - Update course (admin only)

**`DELETE /api/courses/[slug]`** - Delete course (admin only)

#### 3. Topic Endpoints

**`GET /api/courses/[slug]/topics`** - List topics for a course

**`GET /api/courses/[slug]/topics/[topicSlug]`** - Get single topic with access check

\`\`\`typescript
// app/api/courses/[slug]/topics/[topicSlug]/route.ts
export async function GET(
  request: Request,
  { params }: { params: { slug: string; topicSlug: string } }
) {
  const supabase = createServerClient(...)
  const { data: { session } } = await supabase.auth.getSession()

  // Get topic
  const { data: topic } = await supabase
    .from('topics')
    .select('*, course:courses(*)')
    .eq('slug', params.topicSlug)
    .single()

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 })
  }

  // Check if user has purchased the course
  let hasAccess = topic.is_preview // Preview topics are free

  if (session?.user) {
    const { data: purchase } = await supabase
      .from('purchases')
      .select('id')
      .eq('user_id', session.user.id)
      .eq('course_id', topic.course_id)
      .eq('status', 'completed')
      .single()

    hasAccess = hasAccess || !!purchase
  }

  return NextResponse.json({
    topic,
    hasAccess,
    preview: topic.is_preview
  })
}
\`\`\`

**`POST /api/courses/[slug]/topics`** - Create new topic (admin only)

**`PATCH /api/courses/[slug]/topics/[topicSlug]`** - Update topic (admin only)

**`DELETE /api/courses/[slug]/topics/[topicSlug]`** - Delete topic (admin only)

#### 4. Purchase Endpoints

**`GET /api/purchases`** - Get user's purchases

**`POST /api/purchases/check-access`** - Check if user has access to a course

\`\`\`typescript
// app/api/purchases/check-access/route.ts
export async function POST(request: Request) {
  const { courseId } = await request.json()
  const supabase = createServerClient(...)
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ hasAccess: false })
  }

  const { data: purchase } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', session.user.id)
    .eq('course_id', courseId)
    .eq('status', 'completed')
    .single()

  return NextResponse.json({ hasAccess: !!purchase })
}
\`\`\`

#### 5. Payment Endpoints

**`POST /api/payments/create-session`** - Create Stripe checkout session

\`\`\`typescript
// app/api/payments/create-session/route.ts
import Stripe from 'stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
})

export async function POST(request: Request) {
  try {
    const { courseId } = await request.json()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookies().get(name)?.value
          },
        },
      }
    )

    const { data: { session: authSession } } = await supabase.auth.getSession()

    if (!authSession) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get course details
    const { data: course } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single()

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 })
    }

    // Check if already purchased
    const { data: existingPurchase } = await supabase
      .from('purchases')
      .select('id')
      .eq('user_id', authSession.user.id)
      .eq('course_id', courseId)
      .eq('status', 'completed')
      .single()

    if (existingPurchase) {
      return NextResponse.json({ error: 'Already purchased' }, { status: 400 })
    }

    // Create pending purchase record
    const { data: purchase } = await supabase
      .from('purchases')
      .insert({
        user_id: authSession.user.id,
        course_id: courseId,
        amount_cents: course.price_cents,
        status: 'pending'
      })
      .select()
      .single()

    // Create Stripe checkout session
    const stripeSession = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description.substring(0, 200),
              images: course.cover_url ? [course.cover_url] : [],
            },
            unit_amount: course.price_cents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        purchase_id: purchase.id,
        user_id: authSession.user.id,
        course_id: courseId,
      },
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cancel`,
    })

    // Update purchase with session ID
    await supabase
      .from('purchases')
      .update({ stripe_session_id: stripeSession.id })
      .eq('id', purchase.id)

    return NextResponse.json({ sessionId: stripeSession.id, url: stripeSession.url })
  } catch (error: any) {
    console.error('Payment session error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
\`\`\`

**`POST /api/webhooks/stripe`** - Handle Stripe webhooks

\`\`\`typescript
// app/api/webhooks/stripe/route.ts
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
})

// Use service role key for admin operations
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Service role for bypassing RLS
)

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object as Stripe.Checkout.Session

      // Update purchase status
      const { error } = await supabase
        .from('purchases')
        .update({
          status: 'completed',
          stripe_payment_intent_id: session.payment_intent as string,
        })
        .eq('stripe_session_id', session.id)

      if (error) {
        console.error('Error updating purchase:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      // TODO: Send confirmation email to user
      // TODO: Create notification for user

      break

    case 'payment_intent.payment_failed':
      const failedIntent = event.data.object as Stripe.PaymentIntent

      await supabase
        .from('purchases')
        .update({ status: 'failed' })
        .eq('stripe_payment_intent_id', failedIntent.id)

      break

    default:
      console.log(`Unhandled event type ${event.type}`)
  }

  return NextResponse.json({ received: true })
}
\`\`\`

**Important**: Configure webhook endpoint in Stripe Dashboard:
- URL: `https://yourdomain.com/api/webhooks/stripe`
- Events to listen: `checkout.session.completed`, `payment_intent.payment_failed`

#### 6. Upload & Storage Endpoints

**`POST /api/uploads/sign`** - Generate signed upload URL for admin

\`\`\`typescript
// app/api/uploads/sign/route.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { filename, contentType } = await request.json()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookies().get(name)?.value
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is admin
  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (user?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Generate unique filename
  const uniqueFilename = `${Date.now()}-${filename}`
  const filePath = `course-materials/${uniqueFilename}`

  // Create signed upload URL (valid for 60 seconds)
  const { data, error } = await supabase.storage
    .from('pdfs')
    .createSignedUploadUrl(filePath)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    uploadUrl: data.signedUrl,
    filePath: filePath,
    publicUrl: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pdfs/${filePath}`
  })
}
\`\`\`

**`POST /api/downloads/sign`** - Generate signed download URL with access check

\`\`\`typescript
// app/api/downloads/sign/route.ts
export async function POST(request: Request) {
  const { topicId } = await request.json()

  const supabase = createServerClient(...)
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get topic and course
  const { data: topic } = await supabase
    .from('topics')
    .select('*, course:courses(id)')
    .eq('id', topicId)
    .single()

  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 })
  }

  // Check if user has purchased the course
  const { data: purchase } = await supabase
    .from('purchases')
    .select('id')
    .eq('user_id', session.user.id)
    .eq('course_id', topic.course.id)
    .eq('status', 'completed')
    .single()

  if (!purchase && !topic.is_preview) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }

  // Generate signed URL (valid for 1 hour)
  const { data, error } = await supabase.storage
    .from('pdfs')
    .createSignedUrl(topic.pdf_url, 3600)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Log download
  await supabase
    .from('downloads')
    .insert({
      user_id: session.user.id,
      topic_id: topicId
    })

  return NextResponse.json({ url: data.signedUrl })
}
\`\`\`

#### 7. User Progress Endpoints

**`GET /api/progress`** - Get user's progress across all courses

**`POST /api/progress/topic`** - Mark topic as complete/incomplete

\`\`\`typescript
// app/api/progress/topic/route.ts
export async function POST(request: Request) {
  const { topicId, completed } = await request.json()

  const supabase = createServerClient(...)
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data, error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: session.user.id,
      topic_id: topicId,
      completed,
      last_accessed_at: new Date().toISOString(),
      completion_date: completed ? new Date().toISOString() : null
    })
    .select()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ progress: data })
}
\`\`\`

#### 8. Admin Analytics Endpoints

**`GET /api/admin/stats`** - Dashboard statistics

\`\`\`typescript
// app/api/admin/stats/route.ts
export async function GET() {
  const supabase = createServerClient(...)
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check admin role
  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (user?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Fetch stats
  const [
    { count: totalUsers },
    { count: totalCourses },
    { count: totalPurchases },
    { data: recentPurchases }
  ] = await Promise.all([
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('courses').select('*', { count: 'exact', head: true }),
    supabase.from('purchases').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
    supabase.from('purchases')
      .select('*, user:users(name, email), course:courses(title)')
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(10)
  ])

  // Calculate revenue
  const { data: purchases } = await supabase
    .from('purchases')
    .select('amount_cents')
    .eq('status', 'completed')

  const totalRevenue = purchases?.reduce((sum, p) => sum + p.amount_cents, 0) || 0

  return NextResponse.json({
    totalUsers,
    totalCourses,
    totalPurchases,
    totalRevenue,
    recentPurchases
  })
}
\`\`\`

---

## Payment Integration (Stripe)

### Setup Steps

1. **Install Stripe**

Already in package.json. Verify version:

\`\`\`json
{
  "dependencies": {
    "stripe": "^17.5.0"
  }
}
\`\`\`

2. **Stripe Account Setup**

- Create Stripe account at stripe.com
- Get API keys from Dashboard → Developers → API Keys
- Add keys to environment variables (see Environment Variables section)

3. **Configure Webhook**

- Go to Stripe Dashboard → Developers → Webhooks
- Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
- Select events: `checkout.session.completed`, `payment_intent.payment_failed`
- Copy webhook signing secret to environment variables

4. **Test with Stripe CLI (local development)**

\`\`\`bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Use test card: 4242 4242 4242 4242
\`\`\`

### Payment Flow

1. User clicks "Buy Course" → Frontend calls `/api/payments/create-session`
2. Backend creates Stripe Checkout Session and pending purchase record
3. User redirected to Stripe Checkout page
4. User completes payment
5. Stripe sends webhook to `/api/webhooks/stripe`
6. Backend updates purchase status to `completed`
7. User redirected to success page with access to course

### Local Payment Alternative (Zimbabwe - Paynow/Ecocash)

If you need to support local payments, add a provider:

\`\`\`typescript
// lib/payment-providers.ts
export async function createPaynowSession(course: Course, user: User) {
  // Integrate with Paynow API
  // https://developers.paynow.co.zw/
  
  const payment = {
    resultUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/paynow`,
    returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/success`,
    reference: `BELLA-${Date.now()}`,
    amount: course.price_cents / 100, // Convert to dollars
    additionalInfo: course.title,
    authemail: user.email
  }

  // TODO: Implement Paynow SDK integration
  // Return payment URL for redirect
}
\`\`\`

---

## File Storage & Uploads

### Supabase Storage Setup

1. **Create Storage Bucket**

\`\`\`sql
-- In Supabase SQL Editor
INSERT INTO storage.buckets (id, name, public)
VALUES ('pdfs', 'pdfs', false); -- Private bucket
\`\`\`

2. **Configure Storage Policies**

\`\`\`sql
-- Allow authenticated users to read files they have access to
CREATE POLICY "Users can view PDFs they purchased"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'pdfs' AND
  EXISTS (
    SELECT 1 FROM topics t
    JOIN purchases p ON p.course_id = t.course_id
    WHERE t.pdf_url = name
      AND p.user_id = auth.uid()
      AND p.status = 'completed'
  )
);

-- Allow admins to upload files
CREATE POLICY "Admins can upload PDFs"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'pdfs' AND
  EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Allow admins to delete files
CREATE POLICY "Admins can delete PDFs"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'pdfs' AND
  EXISTS (
    SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
  )
);
\`\`\`

3. **File Upload Flow (Admin)**

Frontend calls `/api/uploads/sign` → Backend generates signed upload URL → Frontend uploads file directly to Supabase Storage → Frontend saves file path to database when creating/updating topic.

4. **File Download Flow (User)**

User clicks download → Frontend calls `/api/downloads/sign` with access check → Backend generates signed download URL (expires in 1 hour) → User downloads file.

### Alternative: AWS S3

If you prefer S3:

\`\`\`typescript
// lib/s3.ts
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
})

export async function generateUploadUrl(filename: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: `course-materials/${filename}`,
    ContentType: 'application/pdf'
  })

  return await getSignedUrl(s3, command, { expiresIn: 3600 })
}

export async function generateDownloadUrl(filePath: string) {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_S3_BUCKET!,
    Key: filePath
  })

  return await getSignedUrl(s3, command, { expiresIn: 3600 })
}
\`\`\`

---

## Email Service

### Recommended: Resend

**Why?** Simple API, generous free tier, great deliverability.

1. **Install Resend**

\`\`\`bash
npm install resend
\`\`\`

2. **Create Email Templates**

\`\`\`typescript
// lib/emails.ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function sendPurchaseConfirmation(
  to: string,
  userName: string,
  courseName: string,
  courseUrl: string
) {
  await resend.emails.send({
    from: 'Bella Institute <noreply@bellainstitute.com>',
    to,
    subject: `Your course is ready: ${courseName}`,
    html: `
      <h1>Welcome to ${courseName}!</h1>
      <p>Hi ${userName},</p>
      <p>Thank you for your purchase. Your course is now available.</p>
      <a href="${courseUrl}">Start Learning →</a>
      <p>If you have any questions, reply to this email.</p>
      <p>Best regards,<br/>Bella Institute Team</p>
    `
  })
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  await resend.emails.send({
    from: 'Bella Institute <noreply@bellainstitute.com>',
    to,
    subject: 'Reset your password',
    html: `
      <h1>Reset your password</h1>
      <p>Click the link below to reset your password:</p>
      <a href="${resetUrl}">Reset Password →</a>
      <p>This link expires in 1 hour.</p>
      <p>If you didn't request this, ignore this email.</p>
    `
  })
}

export async function sendWelcomeEmail(to: string, userName: string) {
  await resend.emails.send({
    from: 'Bella Institute <hello@bellainstitute.com>',
    to,
    subject: 'Welcome to Bella Institute',
    html: `
      <h1>Welcome to Bella Institute!</h1>
      <p>Hi ${userName},</p>
      <p>Thank you for joining us. We're excited to have you.</p>
      <p>Explore our courses and start learning today.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/courses">Browse Courses →</a>
    `
  })
}
\`\`\`

3. **Trigger Emails**

Call these functions in your webhook handler and auth flows:

- After successful payment: `sendPurchaseConfirmation()`
- After user registration: `sendWelcomeEmail()`
- Password reset: `sendPasswordResetEmail()`

---

## Security & Best Practices

### 1. Environment Variables

**Never commit secrets to Git.** Use Vercel's environment variables or `.env.local` (gitignored).

### 2. Row Level Security (RLS)

**Always enable RLS on all tables.** This is your primary defense against unauthorized access.

\`\`\`sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
\`\`\`

### 3. Input Validation

Validate all user inputs on the backend:

\`\`\`typescript
import { z } from 'zod'

const courseSchema = z.object({
  title: z.string().min(3).max(500),
  description: z.string().min(10),
  price_cents: z.number().min(0).max(1000000),
  category: z.enum(['IGCSE', 'CPD'])
})

// In your API route
const validated = courseSchema.parse(requestBody)
\`\`\`

### 4. Rate Limiting

Add rate limiting to prevent abuse:

\`\`\`typescript
// lib/rate-limit.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '10 s'),
})

export async function checkRateLimit(identifier: string) {
  const { success } = await ratelimit.limit(identifier)
  return success
}
\`\`\`

### 5. CORS Configuration

If you build a separate backend API, configure CORS:

\`\`\`typescript
// Allow only your frontend domain
const allowedOrigins = [
  process.env.NEXT_PUBLIC_APP_URL,
  'http://localhost:3000'
]
\`\`\`

### 6. Sanitize File Uploads

\`\`\`typescript
// Validate file type
const allowedTypes = ['application/pdf']
const maxSize = 50 * 1024 * 1024 // 50MB

if (!allowedTypes.includes(file.type)) {
  throw new Error('Only PDF files are allowed')
}

if (file.size > maxSize) {
  throw new Error('File too large')
}
\`\`\`

### 7. Secure API Keys

- Use service role key only in server-side code (API routes, webhooks)
- Never expose service role key to client
- Use anon key on client (has RLS restrictions)

---

## Environment Variables

Create `.env.local` (for local development) and add to Vercel:

\`\`\`bash
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_JWT_SECRET=your-jwt-secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email (Resend)
RESEND_API_KEY=re_...

# Storage (if using AWS S3)
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=bella-institute-pdfs

# Database (if not using Supabase)
DATABASE_URL=postgresql://...
\`\`\`

**Add to Vercel:**

\`\`\`bash
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add STRIPE_SECRET_KEY
vercel env add STRIPE_WEBHOOK_SECRET
vercel env add RESEND_API_KEY
\`\`\`

---

## Testing Requirements

### 1. Unit Tests for API Routes

\`\`\`typescript
// __tests__/api/courses.test.ts
import { GET } from '@/app/api/courses/route'

describe('GET /api/courses', () => {
  it('returns published courses', async () => {
    const request = new Request('http://localhost:3000/api/courses')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.courses).toBeDefined()
    expect(Array.isArray(data.courses)).toBe(true)
  })

  it('filters by category', async () => {
    const request = new Request('http://localhost:3000/api/courses?category=IGCSE')
    const response = await GET(request)
    const data = await response.json()

    expect(data.courses.every((c: any) => c.category === 'IGCSE')).toBe(true)
  })
})
\`\`\`

### 2. Integration Tests for Payment Flow

\`\`\`typescript
// __tests__/integration/payment.test.ts
import { createMocks } from 'node-mocks-http'
import Stripe from 'stripe'

describe('Payment Flow', () => {
  it('creates checkout session for valid course', async () => {
    // Mock authenticated request
    const { req, res } = createMocks({
      method: 'POST',
      body: { courseId: 'valid-course-id' }
    })

    // TODO: Add auth mock
    // TODO: Call API route
    // TODO: Assert Stripe session created
  })
})
\`\`\`

### 3. Database Tests

Test RLS policies:

\`\`\`typescript
// __tests__/database/rls.test.ts
describe('Row Level Security', () => {
  it('prevents users from viewing other users purchases', async () => {
    // TODO: Create test users
    // TODO: Attempt cross-user data access
    // TODO: Assert access denied
  })

  it('allows admins to view all data', async () => {
    // TODO: Create admin user
    // TODO: Access all tables
    // TODO: Assert success
  })
})
\`\`\`

### 4. End-to-End Tests (Playwright)

\`\`\`typescript
// e2e/purchase-flow.spec.ts
import { test, expect } from '@playwright/test'

test('complete purchase flow', async ({ page }) => {
  // 1. Login
  await page.goto('/auth/login')
  await page.fill('[name="email"]', 'test@example.com')
  await page.fill('[name="password"]', 'password123')
  await page.click('button[type="submit"]')

  // 2. Browse courses
  await page.goto('/courses')
  await page.click('text=IGCSE Mathematics')

  // 3. Checkout
  await page.click('text=Buy Course')
  await expect(page).toHaveURL(/checkout/)

  // 4. Mock Stripe payment (use Stripe test mode)
  // TODO: Complete Stripe checkout with test card
})
\`\`\`

---

## Deployment Checklist

### Pre-deployment

- [ ] All environment variables added to Vercel
- [ ] Database migrations run on production Supabase
- [ ] Storage bucket created and policies configured
- [ ] Stripe webhook configured with production URL
- [ ] Email service (Resend) verified and production keys added
- [ ] RLS policies tested and verified
- [ ] Admin user created in production database
- [ ] CORS configured if using separate backend
- [ ] Rate limiting enabled (optional but recommended)

### Stripe Production Setup

- [ ] Switch from test keys to live keys
- [ ] Update webhook URL to production domain
- [ ] Test with real payment (small amount)
- [ ] Set up email notifications for failed payments

### Database Backup

\`\`\`bash
# Backup Supabase database (via CLI)
supabase db dump -f backup.sql

# Or use Supabase dashboard → Database → Backups
\`\`\`

### Monitoring

Set up monitoring for:
- Failed payments (Stripe Dashboard)
- API errors (Vercel logs)
- Database performance (Supabase dashboard)
- Email deliverability (Resend dashboard)

---

## Frontend Integration Points

### Files to Update in Frontend

1. **`lib/mock-auth.ts`** → Delete entirely, replace with real Supabase Auth
2. **`lib/mock-data.ts`** → Delete entirely, fetch from real API
3. **`hooks/use-user.ts`** → Update to use Supabase session (example provided above)
4. **`hooks/use-purchases.ts`** → Fetch from `/api/purchases`

\`\`\`typescript
// hooks/use-purchases.ts (updated)
'use client'

import { useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import type { Purchase } from '@/lib/types'

export function usePurchases() {
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    const fetchPurchases = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        setLoading(false)
        return
      }

      const { data } = await supabase
        .from('purchases')
        .select('*, course:courses(*)')
        .eq('user_id', session.user.id)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })

      setPurchases(data || [])
      setLoading(false)
    }

    fetchPurchases()
  }, [])

  const hasPurchased = (courseId: string) => {
    return purchases.some(p => p.course_id === courseId)
  }

  return { purchases, loading, hasPurchased }
}
\`\`\`

5. **All page components** → Replace mock data fetching with real API calls or Supabase queries

Example - Course catalog:

\`\`\`typescript
// app/courses/page.tsx (updated)
async function getCourses() {
  const supabase = createServerClient(...)
  
  const { data } = await supabase
    .from('courses')
    .select('*, topics(count)')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  return data || []
}

export default async function CoursesPage() {
  const courses = await getCourses()
  
  return (
    <div>
      {courses.map(course => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  )
}
\`\`\`

---

## Quick Start Commands

### 1. Run Database Migrations

\`\`\`bash
# Create tables
psql $DATABASE_URL -f scripts/01-create-tables.sql

# Or in Supabase SQL Editor, copy-paste the SQL from Database Schema section
\`\`\`

### 2. Seed Sample Data

\`\`\`bash
# Use the sample data files or create a seed script
psql $DATABASE_URL -f scripts/02-seed-data.sql
\`\`\`

### 3. Create Admin User

\`\`\`bash
# After first user registers, promote to admin
psql $DATABASE_URL -c "UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';"
\`\`\`

### 4. Test Stripe Locally

\`\`\`bash
# Forward webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# In another terminal
npm run dev
\`\`\`

---

## Summary

This backend guide provides everything you need to build a production-ready backend for Bella Institute:

1. **Database**: Complete PostgreSQL schema with RLS policies
2. **API**: All required endpoints with implementation examples
3. **Auth**: Supabase Auth integration or custom JWT approach
4. **Payments**: Stripe checkout and webhook handling
5. **Storage**: Supabase Storage or S3 for PDF uploads/downloads
6. **Email**: Transactional emails with Resend
7. **Security**: RLS, rate limiting, input validation, file sanitization
8. **Testing**: Unit, integration, and E2E test examples
9. **Deployment**: Checklist and production setup guide

**Next Steps for Cursor:**

1. Set up database (run migrations)
2. Implement API routes (start with courses, then purchases, then payments)
3. Configure Supabase Auth (replace mock auth)
4. Set up Stripe (create session + webhook)
5. Configure storage (Supabase Storage bucket + policies)
6. Add email service (Resend integration)
7. Update frontend to use real APIs
8. Test thoroughly
9. Deploy to production

The frontend is complete and ready. Once you build this backend, the entire platform will be fully functional.

---

**Questions? Issues?**

- Supabase Docs: https://supabase.com/docs
- Stripe API Docs: https://stripe.com/docs/api
- Next.js API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers

Good luck building! 🚀
