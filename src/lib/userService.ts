// Simple in-memory user storage for demo purposes
// In production, this would be replaced with a proper database

export interface RegisteredUser {
  id: string
  name: string
  email: string
  password: string
  role: string
  createdAt: Date
}

// Global user storage
let registeredUsers: RegisteredUser[] = []

export const userService = {
  // Get all users
  getAllUsers: () => registeredUsers,

  // Find user by email
  findByEmail: (email: string) => registeredUsers.find(user => user.email === email),

  // Find user by ID
  findById: (id: string) => registeredUsers.find(user => user.id === id),

  // Add new user
  addUser: (user: RegisteredUser) => {
    registeredUsers.push(user)
    return user
  },

  // Check if email exists
  emailExists: (email: string) => registeredUsers.some(user => user.email === email),

  // Get user count
  getUserCount: () => registeredUsers.length
}