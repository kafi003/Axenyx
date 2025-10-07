import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/bookings - Create a test drive booking
export async function POST(request: NextRequest) {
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
    
    const { listingId, scheduledFor, notes } = await request.json()
    
    if (!listingId || !scheduledFor) {
      return NextResponse.json(
        { error: "Listing ID and scheduled time are required" },
        { status: 400 }
      )
    }
    
    // Validate listing exists and is available
    const listing = await prisma.listing.findUnique({
      where: { id: listingId },
      include: { seller: true }
    })
    
    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      )
    }
    
    if (listing.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Listing is not available for test drives" },
        { status: 400 }
      )
    }
    
    // Check if user is not the seller
    if (listing.sellerId === user.id) {
      return NextResponse.json(
        { error: "You cannot book a test drive for your own listing" },
        { status: 400 }
      )
    }
    
    // Validate scheduled time is in the future
    const scheduledDate = new Date(scheduledFor)
    if (scheduledDate <= new Date()) {
      return NextResponse.json(
        { error: "Scheduled time must be in the future" },
        { status: 400 }
      )
    }
    
    // Check for conflicting bookings
    const conflictingBooking = await prisma.booking.findFirst({
      where: {
        listingId,
        scheduledFor: scheduledDate,
        status: {
          in: ["PENDING", "CONFIRMED"]
        }
      }
    })
    
    if (conflictingBooking) {
      return NextResponse.json(
        { error: "This time slot is already booked" },
        { status: 409 }
      )
    }
    
    // Create booking
    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        listingId,
        scheduledFor: scheduledDate,
        notes,
        status: "PENDING"
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        listing: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            },
            images: {
              where: { isPrimary: true },
              take: 1
            }
          }
        }
      }
    })
    
    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    console.error("Error creating booking:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/bookings - Get user's bookings
export async function GET(request: NextRequest) {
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
    
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") // "buyer" or "seller"
    const status = searchParams.get("status")
    
    let whereCondition: any = {}
    
    if (type === "seller") {
      // Get bookings for user's listings
      whereCondition = {
        listing: {
          sellerId: user.id
        }
      }
    } else {
      // Get bookings made by user (default)
      whereCondition = {
        userId: user.id
      }
    }
    
    if (status) {
      whereCondition.status = status
    }
    
    const bookings = await prisma.booking.findMany({
      where: whereCondition,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        },
        listing: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true,
                image: true
              }
            },
            images: {
              where: { isPrimary: true },
              take: 1
            }
          }
        }
      },
      orderBy: { scheduledFor: "desc" }
    })
    
    return NextResponse.json(bookings)
  } catch (error) {
    console.error("Error fetching bookings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}