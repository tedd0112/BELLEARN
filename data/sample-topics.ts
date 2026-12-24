import type { Topic } from "@/lib/types"

// Sample topic data for local development
export const sampleTopics: Topic[] = [
  // IGCSE Mathematics topics
  {
    id: "t1",
    courseId: "1",
    slug: "algebra-basics",
    title: "Algebra Fundamentals",
    pdfUrl: "/sample-pdfs/algebra.pdf",
    order: 1,
    previewAllowed: true,
  },
  {
    id: "t2",
    courseId: "1",
    slug: "geometry",
    title: "Geometry & Shapes",
    pdfUrl: "/sample-pdfs/geometry.pdf",
    order: 2,
  },
  {
    id: "t3",
    courseId: "1",
    slug: "trigonometry",
    title: "Trigonometry",
    pdfUrl: "/sample-pdfs/trigonometry.pdf",
    order: 3,
  },
  {
    id: "t4",
    courseId: "1",
    slug: "statistics",
    title: "Statistics & Probability",
    pdfUrl: "/sample-pdfs/statistics.pdf",
    order: 4,
  },

  // IGCSE Biology topics
  {
    id: "t5",
    courseId: "2",
    slug: "cell-biology",
    title: "Cell Biology",
    pdfUrl: "/sample-pdfs/cells.pdf",
    order: 1,
    previewAllowed: true,
  },
  { id: "t6", courseId: "2", slug: "genetics", title: "Genetics & DNA", pdfUrl: "/sample-pdfs/genetics.pdf", order: 2 },
  {
    id: "t7",
    courseId: "2",
    slug: "ecology",
    title: "Ecology & Ecosystems",
    pdfUrl: "/sample-pdfs/ecology.pdf",
    order: 3,
  },

  // Customer Service CPD topics
  {
    id: "t8",
    courseId: "3",
    slug: "communication-skills",
    title: "Effective Communication",
    pdfUrl: "/sample-pdfs/communication.pdf",
    order: 1,
    previewAllowed: true,
  },
  {
    id: "t9",
    courseId: "3",
    slug: "conflict-resolution",
    title: "Conflict Resolution",
    pdfUrl: "/sample-pdfs/conflict.pdf",
    order: 2,
  },
  {
    id: "t10",
    courseId: "3",
    slug: "customer-psychology",
    title: "Understanding Customers",
    pdfUrl: "/sample-pdfs/psychology.pdf",
    order: 3,
  },

  // Leadership CPD topics
  {
    id: "t11",
    courseId: "4",
    slug: "leadership-principles",
    title: "Leadership Principles",
    pdfUrl: "/sample-pdfs/leadership.pdf",
    order: 1,
    previewAllowed: true,
  },
  {
    id: "t12",
    courseId: "4",
    slug: "team-building",
    title: "Team Building",
    pdfUrl: "/sample-pdfs/team-building.pdf",
    order: 2,
  },
  {
    id: "t13",
    courseId: "4",
    slug: "strategic-thinking",
    title: "Strategic Thinking",
    pdfUrl: "/sample-pdfs/strategy.pdf",
    order: 3,
  },

  // IGCSE Chemistry topics
  {
    id: "t14",
    courseId: "5",
    slug: "atomic-structure",
    title: "Atomic Structure",
    pdfUrl: "/sample-pdfs/atoms.pdf",
    order: 1,
    previewAllowed: true,
  },
  {
    id: "t15",
    courseId: "5",
    slug: "chemical-bonding",
    title: "Chemical Bonding",
    pdfUrl: "/sample-pdfs/bonding.pdf",
    order: 2,
  },
  {
    id: "t16",
    courseId: "5",
    slug: "organic-chemistry",
    title: "Organic Chemistry",
    pdfUrl: "/sample-pdfs/organic.pdf",
    order: 3,
  },
]
