import { authOptions } from "@/lib/auth"
import { getListingById } from "@/lib/mock-listings"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// GET /api/listings/[id] - Get single listing
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: listingId } = await params
    
    // Get user session to check if listing is favorited
    const session = await getServerSession(authOptions)

    // First try to get from mock database
    const mockListing = getListingById(listingId)
    if (mockListing) {
      // Add user-specific data like favorites
      const listingWithUserData = {
        ...mockListing,
        isFavorited: false // TODO: Check user's favorites when database is connected
      }
      return NextResponse.json(listingWithUserData)
    }

    // Fallback mock data if ID not found
    const fallbackListing = {
      id: listingId,
      title: '2023 Tesla Model S Plaid',
      make: 'Tesla',
      model: 'Model S',
      year: 2023,
      price: 89999,
      mileage: 12000,
      fuelType: 'Electric',
      transmission: 'Automatic',
      drivetrain: 'AWD',
      bodyType: 'Sedan',
      exteriorColor: 'Pearl White Multi-Coat',
      interiorColor: 'Black Premium Interior',
      city: 'San Francisco',
      state: 'CA',
      description: `This exceptional 2023 Tesla Model S Plaid represents the pinnacle of electric vehicle performance and luxury. With only 12,000 carefully driven miles, this vehicle has been meticulously maintained and is in pristine condition.

The Model S Plaid features Tesla's most advanced powertrain, delivering incredible acceleration and a seamless driving experience. The interior showcases premium materials throughout, including heated and ventilated seats, a panoramic glass roof, and Tesla's cutting-edge infotainment system.

This vehicle comes with Full Self-Driving capability, Autopilot, and all the latest Tesla features. Recent service completed with all software updates current. Clean title, no accidents, and comprehensive service records available.

Perfect for the discerning buyer who appreciates both luxury and performance. Serious inquiries only.`,
      features: [
        'Full Self-Driving Capability',
        'Autopilot',
        'Premium Interior Package',
        'Enhanced Audio System',
        'Panoramic Glass Roof',
        'Heated Front & Rear Seats',
        'Ventilated Front Seats',
        'Wireless Phone Charging',
        'Premium Connectivity',
        'Over-the-Air Updates'
      ],
      images: [
        { url: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200', alt: 'Tesla Model S front exterior' },
        { url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1200', alt: 'Tesla Model S side view' },
        { url: 'https://images.unsplash.com/photo-1593941707874-ef25b8b4e92c?w=1200', alt: 'Tesla Model S interior dashboard' },
        { url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=1200', alt: 'Tesla Model S rear view' },
        { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200', alt: 'Tesla Model S interior seats' }
      ],
      seller: {
        id: 'seller1',
        name: 'Michael Rodriguez',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        rating: 4.8,
        totalReviews: 23,
        joinedDate: new Date('2021-03-15'),
        responseTime: 'Within 1 hour',
        verified: true
      },
      vehicleHistory: {
        accidents: false,
        owners: 1,
        serviceRecords: true,
        personalUse: true
      },
      specifications: {
        engine: 'Tri-Motor Electric',
        horsepower: '1,020 hp',
        torque: '1,050 lb-ft',
        acceleration: '0-60 mph in 1.99s',
        topSpeed: '200 mph',
        fuelEconomy: 'N/A',
        range: '396 miles'
      },
      createdAt: new Date('2024-01-15'),
      views: 1247,
      isFavorited: session?.user ? Math.random() > 0.5 : false // Random for demo
    }

    return NextResponse.json({
      success: true,
      listing: mockListing
    })
  } catch (error) {
    console.error("Error fetching listing:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// PUT /api/listings/[id] - Update listing
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }
    
    // Check if listing exists and user owns it
    const existingListing = await prisma.listing.findUnique({
      where: { id: params.id }
    })
    
    if (!existingListing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      )
    }
    
    if (existingListing.sellerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Permission denied" },
        { status: 403 }
      )
    }
    
    const body = await request.json()
    
    // Update listing
    const listing = await prisma.listing.update({
      where: { id: params.id },
      data: {
        ...body,
        price: body.price ? Math.round(body.price * 100) : undefined, // Convert to cents
        originalPrice: body.originalPrice ? Math.round(body.originalPrice * 100) : undefined,
        updatedAt: new Date()
      },
      include: {
        images: true,
        seller: {
          select: {
            id: true,
            name: true,
            image: true,
            profile: true
          }
        }
      }
    })
    
    return NextResponse.json(listing)
  } catch (error) {
    console.error("Error updating listing:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// DELETE /api/listings/[id] - Delete listing
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }
    
    // Check if listing exists and user owns it
    const existingListing = await prisma.listing.findUnique({
      where: { id: params.id }
    })
    
    if (!existingListing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      )
    }
    
    if (existingListing.sellerId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Permission denied" },
        { status: 403 }
      )
    }
    
    // Delete listing (cascade will handle related records)
    await prisma.listing.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ message: "Listing deleted successfully" })
  } catch (error) {
    console.error("Error deleting listing:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}