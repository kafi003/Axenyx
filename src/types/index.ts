// Core types for Axenyx car marketplace

export interface User {
  id: string
  name: string
  email: string
  role: 'buyer' | 'seller' | 'admin'
  kycStatus: 'pending' | 'verified' | 'rejected'
  phone?: string
  location?: string
  createdAt: Date
}

export interface Profile {
  userId: string
  bio?: string
  dealershipName?: string
  rating: number
  address?: string
  avatar?: string
}

export interface CarListing {
  id: string
  sellerId: string
  title: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid'
  transmission: 'manual' | 'automatic' | 'cvt'
  description: string
  vin: string
  status: 'draft' | 'active' | 'pending' | 'sold'
  images: CarImage[]
  features: string[]
  location: string
  evRange?: number
  createdAt: Date
  updatedAt: Date
}

export interface CarImage {
  id: string
  listingId: string
  url: string
  altText: string
  order: number
}

export interface SearchFilters {
  make?: string
  model?: string
  yearFrom?: number
  yearTo?: number
  priceFrom?: number
  priceTo?: number
  mileageFrom?: number
  mileageTo?: number
  fuelType?: string[]
  transmission?: string
  location?: string
  radius?: number
  evRange?: number
}

export interface Transaction {
  id: string
  buyerId: string
  sellerId: string
  listingId: string
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'cancelled' | 'refunded'
  stripePaymentId?: string
  createdAt: Date
}

export interface Message {
  id: string
  fromUserId: string
  toUserId: string
  listingId: string
  text: string
  read: boolean
  createdAt: Date
}

export interface TestDriveBooking {
  id: string
  listingId: string
  buyerId: string
  timeSlot: Date
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes?: string
  createdAt: Date
}