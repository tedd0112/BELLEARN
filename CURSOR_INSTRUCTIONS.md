# Instructions for Cursor AI

**Project**: Bella Institute Learning Platform Backend  
**Frontend**: Complete and available in this repository  
**Your Task**: Build the backend API and database layer

---

## Getting Started

1. **Read `BACKEND_GUIDE.md` first** - It contains all specifications

2. **Current State**: 
   - Frontend is 100% complete and uses mock data
   - All UI components, pages, and flows are working
   - Mock auth, mock data, and mock payments are in place
   - Your job: Replace mocks with real backend

3. **Technology Stack (Already Integrated)**:
   - Database: Supabase (PostgreSQL)
   - Auth: Supabase Auth
   - Storage: Supabase Storage
   - Payments: Stripe (keys in environment)
   - API: Next.js API Routes (app/api/*)

---

## Step-by-Step Implementation

### Phase 1: Database Setup

**Task**: Create all tables in Supabase

1. Open Supabase SQL Editor
2. Copy SQL from `BACKEND_GUIDE.md` → "Database Schema" section
3. Run the following in order:
   - Create tables (`users`, `courses`, `topics`, `purchases`, `user_progress`, `downloads`, `notifications`)
   - Create indexes
   - Enable RLS on all tables
   - Create RLS policies
   - Create triggers (auto-update timestamps)
   - Create helper functions

**Verification**: 
\`\`\`bash
# Query to check all tables exist
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
\`\`\`

**Expected Result**: Should see 7 tables listed

---

### Phase 2: Authentication (Replace Mock Auth)

**Task**: Replace `lib/mock-auth.ts` with real Supabase Auth

**Files to Update**:

1. **Delete**: `lib/mock-auth.ts`

2. **Update**: `hooks/use-user.ts`
   - Replace mock auth with Supabase session
   - Example code is in BACKEND_GUIDE.md → "Authentication & Authorization"

3. **Update**: `app/auth/login/page.tsx`
   - Replace mock login with:
   \`\`\`typescript
   const { data, error } = await supabase.auth.signInWithPassword({
     email,
     password
   })
   \`\`\`

4. **Update**: `app/auth/register/page.tsx`
   - Replace mock register with:
   \`\`\`typescript
   const { data, error } = await supabase.auth.signUp({
     email,
     password,
     options: {
       emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || window.location.origin
     }
   })
   \`\`\`

5. **Create**: `middleware.ts` in root
   - Copy middleware code from BACKEND_GUIDE.md
   - Protects `/dashboard/*` and `/admin/*` routes

6. **Create Auth Trigger** (in Supabase SQL Editor):
   \`\`\`sql
   -- Copy from BACKEND_GUIDE.md → "Create User Profile Trigger"
   \`\`\`

**Verification**:
- Register a new user → Should create entry in `users` table
- Login → Should receive JWT token
- Visit `/dashboard` without login → Should redirect to `/auth/login`
- Create admin: `UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';`

---

### Phase 3: API Routes (Replace Mock Data)

**Task**: Implement real API endpoints

**Priority Order**:

#### 3.1 Courses API

1. **`app/api/courses/route.ts`**
   - `GET /api/courses` - List published courses
   - `POST /api/courses` - Create course (admin only)
   - Copy implementation from BACKEND_GUIDE.md

2. **`app/api/courses/[slug]/route.ts`**
   - `GET /api/courses/:slug` - Get single course
   - `PATCH /api/courses/:slug` - Update course (admin)
   - `DELETE /api/courses/:slug` - Delete course (admin)

3. **Update Frontend**:
   - `app/courses/page.tsx` - Fetch from Supabase instead of mock data
   - `app/courses/[slug]/page.tsx` - Fetch from Supabase

**Verification**:
\`\`\`bash
# Test API
curl http://localhost:3000/api/courses
\`\`\`

#### 3.2 Topics API

1. **`app/api/courses/[slug]/topics/route.ts`**
   - `GET` - List topics for course
   - `POST` - Create topic (admin)

2. **`app/api/courses/[slug]/topics/[topicSlug]/route.ts`**
   - `GET` - Get topic with access check (IMPORTANT)
   - Copy implementation from BACKEND_GUIDE.md
   - Must check if user has purchased course

**Verification**:
- Access preview topic without login → Should work
- Access paid topic without purchase → Should return `hasAccess: false`

#### 3.3 Purchases API

1. **`app/api/purchases/route.ts`**
   - `GET` - List user's purchases
   
2. **`app/api/purchases/check-access/route.ts`**
   - `POST` - Check if user has access to course
   - Used by frontend to show/hide content

**Verification**:
\`\`\`bash
curl -H "Authorization: Bearer YOUR_JWT" http://localhost:3000/api/purchases
\`\`\`

---

### Phase 4: Payment Integration (Critical)

**Task**: Implement Stripe checkout and webhooks

#### 4.1 Create Checkout Session

1. **`app/api/payments/create-session/route.ts`**
   - Copy full implementation from BACKEND_GUIDE.md
   - Creates Stripe checkout session
   - Creates pending purchase record in database
   - Returns session URL for redirect

**Key Points**:
- Use `STRIPE_SECRET_KEY` from environment
- Create pending purchase BEFORE Stripe session
- Store `stripe_session_id` in purchases table
- Add metadata: `purchase_id`, `user_id`, `course_id`

#### 4.2 Webhook Handler (MOST IMPORTANT)

1. **`app/api/webhooks/stripe/route.ts`**
   - Copy full implementation from BACKEND_GUIDE.md
   - Listens for `checkout.session.completed`
   - Updates purchase status to `completed`
   - Use **service role key** (bypasses RLS)

**Critical Setup**:
\`\`\`typescript
// Use service role, not anon key!
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Important!
)
\`\`\`

2. **Configure Stripe Webhook**:
   - Go to Stripe Dashboard → Developers → Webhooks
   - Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
   - Select events: `checkout.session.completed`, `payment_intent.payment_failed`
   - Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

3. **Local Testing**:
   \`\`\`bash
   # Terminal 1: Start dev server
   npm run dev

   # Terminal 2: Forward Stripe webhooks
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   \`\`\`

**Verification**:
- Complete test purchase with card `4242 4242 4242 4242`
- Check `purchases` table → status should be `completed`
- Check Stripe Dashboard → Payment should appear
- User should have access to course

---

### Phase 5: File Storage (PDF Uploads)

**Task**: Configure Supabase Storage for PDF uploads

#### 5.1 Create Storage Bucket

In Supabase Dashboard → Storage:
1. Create new bucket: `pdfs`
2. Set to **Private** (not public)

Or via SQL:
\`\`\`sql
INSERT INTO storage.buckets (id, name, public)
VALUES ('pdfs', 'pdfs', false);
\`\`\`

#### 5.2 Storage Policies

Copy from BACKEND_GUIDE.md → "File Storage & Uploads" → "Configure Storage Policies"

Must create:
- Policy for users to view purchased PDFs
- Policy for admins to upload PDFs
- Policy for admins to delete PDFs

#### 5.3 Upload API

1. **`app/api/uploads/sign/route.ts`**
   - Generate signed upload URL
   - Admin only
   - Returns `uploadUrl` and `filePath`

2. **Update Admin Course Form**:
   - `components/Admin/CourseForm.tsx`
   - On file select → Call `/api/uploads/sign`
   - Upload to signed URL
   - Save `filePath` to database

#### 5.4 Download API

1. **`app/api/downloads/sign/route.ts`**
   - Generate signed download URL (1 hour expiry)
   - Check if user purchased course
   - Log download in `downloads` table
   - Copy implementation from BACKEND_GUIDE.md

2. **Update Topic Page**:
   - `app/courses/[slug]/topics/[topicSlug]/page.tsx`
   - Download button → Call `/api/downloads/sign`
   - Redirect to signed URL

**Verification**:
- Upload PDF as admin → Should appear in Storage bucket
- Download PDF as user → Should check purchase and generate signed URL
- Download without purchase → Should return 403 Forbidden

---

### Phase 6: User Progress & Analytics

**Task**: Track user progress and admin analytics

#### 6.1 Progress API

1. **`app/api/progress/route.ts`**
   - `GET` - Get user's progress

2. **`app/api/progress/topic/route.ts`**
   - `POST` - Mark topic complete/incomplete
   - Upsert to `user_progress` table

3. **Update Topic Page**:
   - Add "Mark as Complete" checkbox
   - Call progress API on change
   - Show completion badge

#### 6.2 Admin Analytics

1. **`app/api/admin/stats/route.ts`**
   - Return: total users, courses, purchases, revenue
   - Recent purchases list
   - Copy implementation from BACKEND_GUIDE.md

2. **Update Admin Dashboard**:
   - `app/admin/page.tsx`
   - Fetch from `/api/admin/stats`
   - Display stats in cards

**Verification**:
- Complete a topic → Should create entry in `user_progress`
- Admin dashboard → Should show accurate stats

---

### Phase 7: Email Notifications (Optional but Recommended)

**Task**: Send transactional emails

1. **Sign up for Resend**: https://resend.com
2. **Add API key** to environment: `RESEND_API_KEY`
3. **Create** `lib/emails.ts` (copy from BACKEND_GUIDE.md)
4. **Call email functions**:
   - In webhook handler after successful payment → `sendPurchaseConfirmation()`
   - In auth trigger after signup → `sendWelcomeEmail()`
   - In password reset flow → `sendPasswordResetEmail()`

---

### Phase 8: Testing & Deployment

#### 8.1 Testing Checklist

- [ ] Register new user → Creates profile in database
- [ ] Login → Returns JWT token and user data
- [ ] Browse courses → Shows all published courses
- [ ] View course detail → Shows course + topics
- [ ] Purchase course (test card) → Creates purchase record
- [ ] Webhook fires → Updates purchase to completed
- [ ] Access purchased course → Can view all topics
- [ ] Download PDF → Generates signed URL
- [ ] Mark topic complete → Updates progress
- [ ] Admin: Create course → Saves to database
- [ ] Admin: Upload PDF → Saves to storage
- [ ] Admin: View analytics → Shows correct stats

#### 8.2 Security Verification

- [ ] RLS enabled on all tables
- [ ] Non-admin cannot access `/admin` routes
- [ ] Non-purchaser cannot access paid content
- [ ] Signed URLs expire after 1 hour
- [ ] Webhook signature verified
- [ ] All API keys in environment variables (not code)

#### 8.3 Deployment

1. **Push to GitHub**
2. **Deploy to Vercel**:
   \`\`\`bash
   vercel --prod
   \`\`\`
3. **Add environment variables** in Vercel Dashboard
4. **Update Stripe webhook** URL to production domain
5. **Test production** with real small payment

---

## Common Issues & Solutions

### Issue: RLS blocking legitimate queries

**Solution**: Use service role key in server-side code that needs to bypass RLS:
\`\`\`typescript
// For admin operations or webhooks
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Bypasses RLS
)
\`\`\`

### Issue: Stripe webhook not firing locally

**Solution**: Use Stripe CLI:
\`\`\`bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
\`\`\`

### Issue: File upload fails with CORS error

**Solution**: Supabase Storage has CORS enabled by default. Ensure you're using signed upload URL from `/api/uploads/sign`.

### Issue: "Invalid JWT" error

**Solution**: 
- Check that `SUPABASE_JWT_SECRET` is set correctly
- Ensure client is using `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Verify token hasn't expired (refresh session)

### Issue: Purchase not updating after payment

**Solution**:
- Check webhook is configured in Stripe Dashboard
- Verify `STRIPE_WEBHOOK_SECRET` is correct
- Check Vercel logs for webhook errors
- Use service role key in webhook handler

---

## Environment Variables Checklist

Ensure all of these are set in Vercel and `.env.local`:

\`\`\`bash
# Required
NEXT_PUBLIC_APP_URL=https://yourdomain.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...
STRIPE_WEBHOOK_SECRET=...

# Optional
RESEND_API_KEY=...
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
\`\`\`

---

## Files You Need to Delete (Once Backend is Done)

These mock files should be removed:
- `lib/mock-auth.ts`
- `lib/mock-data.ts`
- `data/sample-courses.ts` (can keep for reference)
- `data/sample-topics.ts` (can keep for reference)
- `data/sample-users.ts` (can keep for reference)

---

## Success Criteria

Your backend is complete when:

1. ✅ User can register, login, and logout
2. ✅ User can browse courses without login
3. ✅ User can purchase course with Stripe
4. ✅ Webhook updates purchase status automatically
5. ✅ User can access purchased course content
6. ✅ User can download PDFs from purchased courses
7. ✅ User cannot access unpurchased content
8. ✅ Admin can create/edit/delete courses
9. ✅ Admin can upload PDFs to courses
10. ✅ Admin can view analytics dashboard
11. ✅ All data persists in database (no mock data)
12. ✅ All routes are protected appropriately
13. ✅ RLS policies prevent unauthorized access

---

## Final Notes

- The frontend is **production-ready** and fully designed
- Your backend should be **secure, scalable, and maintainable**
- Follow the **exact API contracts** specified in BACKEND_GUIDE.md
- Test **thoroughly** before deploying to production
- The Supabase stack is **recommended** because it's already integrated
- If stuck, refer to **BACKEND_GUIDE.md** for detailed implementations

**Estimated Time**: 8-12 hours for complete backend implementation

Good luck! 🚀
