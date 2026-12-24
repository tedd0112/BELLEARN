import { Pool } from "@neondatabase/serverless"
import bcrypt from "bcryptjs"

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  console.error("DATABASE_URL is required")
  process.exit(1)
}

const pool = new Pool({ connectionString: databaseUrl })
const passwordHash = await bcrypt.hash("BellaLearn123!", 10)

const courses = [
  {
    slug: "igcse-mathematics-revision",
    title: "IGCSE Mathematics Complete Revision",
    description:
      "Comprehensive revision materials covering all IGCSE Mathematics topics with practice questions and detailed solutions.",
    longDescription:
      "Master IGCSE Mathematics with our complete revision course. This comprehensive package includes detailed notes, worked examples, and practice questions covering all syllabus topics including algebra, geometry, trigonometry, statistics, and calculus. Perfect for exam preparation and building confidence.",
    priceCents: 2999,
    category: "IGCSE",
    coverUrl: "/mathematics-textbook-study-materials.jpg",
    featured: true,
    instructorName: "Dr. Sarah Johnson",
    instructorBio: "PhD in Mathematics Education with 15 years of IGCSE teaching experience",
    topics: [
      { slug: "algebra-basics", title: "Algebra Fundamentals", pdf: "algebra.pdf", preview: true },
      { slug: "geometry", title: "Geometry & Shapes", pdf: "geometry.pdf", preview: false },
      { slug: "trigonometry", title: "Trigonometry", pdf: "trigonometry.pdf", preview: false },
      { slug: "statistics", title: "Statistics & Probability", pdf: "statistics.pdf", preview: false },
    ],
  },
  {
    slug: "igcse-biology-revision",
    title: "IGCSE Biology Revision Guide",
    description:
      "In-depth biology revision covering cell biology, genetics, ecology, and human systems with diagrams and exam-style questions.",
    longDescription:
      "Complete IGCSE Biology revision materials designed to help you excel in your exams. Includes detailed notes on all topics, annotated diagrams, key term glossaries, and practice questions with mark schemes. Covers cells, genetics, evolution, ecology, and human biology systems.",
    priceCents: 2999,
    category: "IGCSE",
    coverUrl: "/biology-science-textbook-cells.jpg",
    featured: true,
    instructorName: "Prof. Michael Chen",
    instructorBio: "Former IGCSE examiner with 20 years teaching experience",
    topics: [
      { slug: "cell-biology", title: "Cell Biology", pdf: "cells.pdf", preview: true },
      { slug: "genetics", title: "Genetics & DNA", pdf: "genetics.pdf", preview: false },
      { slug: "ecology", title: "Ecology & Ecosystems", pdf: "ecology.pdf", preview: false },
    ],
  },
  {
    slug: "customer-service-excellence-cpd",
    title: "Customer Service Excellence CPD",
    description:
      "Professional development course teaching advanced customer service skills, communication techniques, and conflict resolution.",
    longDescription:
      "Elevate your customer service skills with this comprehensive CPD course. Learn effective communication strategies, handle difficult situations with confidence, understand customer psychology, and develop problem-solving techniques. Includes case studies, practical exercises, and certification upon completion.",
    priceCents: 4999,
    category: "CPD",
    coverUrl: "/customer-service-professional-business.jpg",
    featured: false,
    instructorName: "Jane Williams",
    instructorBio: "Customer Experience Director with 25 years in hospitality and retail",
    topics: [
      { slug: "communication-skills", title: "Effective Communication", pdf: "communication.pdf", preview: true },
      { slug: "conflict-resolution", title: "Conflict Resolution", pdf: "conflict.pdf", preview: false },
      { slug: "customer-psychology", title: "Understanding Customers", pdf: "psychology.pdf", preview: false },
    ],
  },
  {
    slug: "leadership-management-cpd",
    title: "Leadership & Management CPD",
    description:
      "Essential leadership skills for managers including team building, decision making, strategic thinking, and performance management.",
    longDescription:
      "Transform your leadership capabilities with this practical CPD course. Covers essential management principles, team motivation, strategic planning, conflict resolution, and performance management. Includes real-world case studies, leadership assessment tools, and actionable frameworks you can implement immediately.",
    priceCents: 5999,
    category: "CPD",
    coverUrl: "/leadership-business-team-management.jpg",
    featured: true,
    instructorName: "Robert Taylor",
    instructorBio: "Executive Leadership Coach and former Fortune 500 CEO",
    topics: [
      { slug: "leadership-principles", title: "Leadership Principles", pdf: "leadership.pdf", preview: true },
      { slug: "team-building", title: "Team Building", pdf: "team-building.pdf", preview: false },
      { slug: "strategic-thinking", title: "Strategic Thinking", pdf: "strategy.pdf", preview: false },
    ],
  },
  {
    slug: "igcse-chemistry-revision",
    title: "IGCSE Chemistry Revision Pack",
    description:
      "Complete chemistry revision covering atomic structure, bonding, reactions, and organic chemistry with equations and experiments.",
    longDescription:
      "Master IGCSE Chemistry with our comprehensive revision pack. Detailed explanations of atomic structure, chemical bonding, reactions, organic chemistry, and practical experiments. Includes equations reference sheet, periodic table guide, and exam-style questions with detailed answers.",
    priceCents: 2999,
    category: "IGCSE",
    coverUrl: "/chemistry-periodic-table-science.jpg",
    featured: false,
    instructorName: "Dr. Emma Roberts",
    instructorBio: "Chemistry teacher and curriculum developer for 18 years",
    topics: [
      { slug: "atomic-structure", title: "Atomic Structure", pdf: "atoms.pdf", preview: true },
      { slug: "chemical-bonding", title: "Chemical Bonding", pdf: "bonding.pdf", preview: false },
      { slug: "organic-chemistry", title: "Organic Chemistry", pdf: "organic.pdf", preview: false },
    ],
  },
]

try {
  await pool.query("BEGIN")

  const student = await pool.query(
    `INSERT INTO users (email, name, password_hash, role)
     VALUES ($1, $2, $3, 'student')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
     RETURNING id`,
    ["john@example.com", "John Student", passwordHash],
  )

  const admin = await pool.query(
    `INSERT INTO users (email, name, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'admin'
     RETURNING id`,
    ["admin@bellainstitute.com", "Admin User", passwordHash],
  )

  const studentId = student.rows[0].id
  const adminId = admin.rows[0].id

  await pool.query(
    `INSERT INTO user_settings (user_id) VALUES ($1), ($2)
     ON CONFLICT (user_id) DO NOTHING`,
    [studentId, adminId],
  )

  const courseIds = {}

  for (const course of courses) {
    const inserted = await pool.query(
      `INSERT INTO courses (
         slug, title, description, long_description, category, price_cents, cover_url,
         instructor_name, instructor_bio, is_published, is_featured
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         long_description = EXCLUDED.long_description,
         category = EXCLUDED.category,
         price_cents = EXCLUDED.price_cents,
         cover_url = EXCLUDED.cover_url,
         instructor_name = EXCLUDED.instructor_name,
         instructor_bio = EXCLUDED.instructor_bio,
         is_published = true,
         is_featured = EXCLUDED.is_featured
       RETURNING id`,
      [
        course.slug,
        course.title,
        course.description,
        course.longDescription,
        course.category,
        course.priceCents,
        course.coverUrl,
        course.instructorName,
        course.instructorBio,
        course.featured,
      ],
    )

    const courseId = inserted.rows[0].id
    courseIds[course.slug] = courseId

    for (const [index, topic] of course.topics.entries()) {
      await pool.query(
        `INSERT INTO topics (course_id, slug, title, description, pdf_url, order_index, is_preview, duration_minutes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (course_id, slug) DO UPDATE SET
           title = EXCLUDED.title,
           pdf_url = EXCLUDED.pdf_url,
           order_index = EXCLUDED.order_index,
           is_preview = EXCLUDED.is_preview,
           duration_minutes = EXCLUDED.duration_minutes`,
        [
          courseId,
          topic.slug,
          topic.title,
          `${topic.title} study notes for ${course.title}.`,
          `/sample-pdfs/${topic.pdf}`,
          index + 1,
          topic.preview,
          20,
        ],
      )
    }
  }

  await pool.query(
    `INSERT INTO purchases (user_id, course_id, amount_cents, status)
     VALUES ($1, $2, 2999, 'completed'), ($1, $3, 5999, 'completed')
     ON CONFLICT (user_id, course_id) DO UPDATE SET status = 'completed'`,
    [studentId, courseIds["igcse-mathematics-revision"], courseIds["leadership-management-cpd"]],
  )

  await pool.query("COMMIT")
  console.log("Seed complete")
  console.log("Student: john@example.com / BellaLearn123!")
  console.log("Admin: admin@bellainstitute.com / BellaLearn123!")
} catch (error) {
  await pool.query("ROLLBACK")
  console.error(error)
  process.exit(1)
} finally {
  await pool.end()
}
