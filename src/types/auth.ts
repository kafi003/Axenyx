// Define UserRole enum locally since Prisma client might not be generated
export enum UserRole {
  BUYER = 'BUYER',
  SELLER = 'SELLER',
  DEALER = 'DEALER',
  ADMIN = 'ADMIN'
}

// Define base User interface
export interface BaseUser {
  id: string
  email: string
  name?: string | null
  image?: string | null
  role: UserRole
  verified: boolean
  createdAt: Date
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: UserRole
      verified: boolean
      createdAt: Date
    }
  }

  interface User {
    id: string
    email: string
    name?: string | null
    image?: string | null
    role: UserRole
    verified: boolean
    createdAt: Date
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: UserRole
    verified: boolean
  }
}

export interface AuthUser extends BaseUser {
  listings: number
  favorites: number
  messages: number
  reviews: number
}

export interface UserProfile {
  id: string
  email: string
  name?: string | null
  image?: string | null
  role: UserRole
  verified: boolean
  phone?: string | null
  location?: string | null
  bio?: string | null
  createdAt: Date
  updatedAt: Date
  _count: {
    listings: number
    favorites: number
    sentMessages: number
    receivedMessages: number
    givenReviews: number
    receivedReviews: number
    bookings: number
  }
}