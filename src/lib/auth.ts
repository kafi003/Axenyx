import { UserRole } from "@/types/auth"
import bcrypt from 'bcryptjs'
import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GitHubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"
import { userService } from './userService'

export const authOptions: NextAuthOptions = {
  // Temporarily disable Prisma adapter until database is set up
  // adapter: PrismaAdapter(prisma),
  providers: [
    // Mock Credentials Provider for Development Demo
    CredentialsProvider({
      id: "demo",
      name: "Demo Login",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "demo@axenyx.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // Mock users for demo
        const demoUsers = [
          {
            id: "1",
            email: "demo@axenyx.com",
            name: "Demo User",
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
            role: UserRole.BUYER,
            verified: true,
            createdAt: new Date('2024-01-01')
          },
          {
            id: "2", 
            email: "seller@axenyx.com",
            name: "Demo Seller",
            image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
            role: UserRole.SELLER,
            verified: true,
            createdAt: new Date('2024-01-01')
          },
          {
            id: "3",
            email: "admin@axenyx.com", 
            name: "Admin User",
            image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150",
            role: UserRole.ADMIN,
            verified: true,
            createdAt: new Date('2024-01-01')
          }
        ]
        
        if (credentials?.email && credentials?.password) {
          // First check demo users
          const demoUser = demoUsers.find(u => u.email === credentials.email)
          if (demoUser && credentials.password === "demo123") {
            return demoUser
          }

          // Then check registered users
          const registeredUser = userService.findByEmail(credentials.email)
          if (registeredUser) {
            const isValidPassword = await bcrypt.compare(credentials.password, registeredUser.password)
            if (isValidPassword) {
              return {
                id: registeredUser.id,
                email: registeredUser.email,
                name: registeredUser.name,
                image: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150`, // Default avatar
                role: registeredUser.role as UserRole,
                verified: true,
                createdAt: registeredUser.createdAt
              }
            }
          }
        }
        return null
      }
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      })
    ] : []),
    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET ? [
      GitHubProvider({
        clientId: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
      })
    ] : []),
  ],
  callbacks: {
    session: async ({ session, token }) => {
      if (session?.user && token?.sub) {
        (session.user as any).id = token.sub;
        (session.user as any).role = token.role || UserRole.BUYER;
        (session.user as any).verified = token.verified || false;
        (session.user as any).createdAt = new Date();
      }
      return session
    },
    jwt: async ({ user, token }) => {
      if (user) {
        token.uid = user.id;
        token.role = UserRole.BUYER; // Default role
        token.verified = false; // Default verification status
      }
      return token
    },
  },
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
}