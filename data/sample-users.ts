import type { User, Purchase } from "@/lib/types"

// Sample user data for local development
export const sampleUsers: User[] = [
  {
    id: "user1",
    name: "John Student",
    email: "john@example.com",
    role: "student",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "admin1",
    name: "Admin User",
    email: "admin@bellainstitute.com",
    role: "admin",
    createdAt: "2024-01-01T00:00:00Z",
  },
]

// Sample purchases for demonstrating purchased courses
export const samplePurchases: Purchase[] = [
  {
    id: "p1",
    userId: "user1",
    courseId: "1",
    pricePaidCents: 2999,
    createdAt: "2024-03-01T00:00:00Z",
  },
  {
    id: "p2",
    userId: "user1",
    courseId: "4",
    pricePaidCents: 5999,
    createdAt: "2024-03-15T00:00:00Z",
  },
]
