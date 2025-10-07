import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// PUT /api/bookings/[id] - Update booking status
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
    
    const bookingId = params.id
    const { status, notes } = await request.json()
    
    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      )
    }
    
    // Validate status
    const validStatuses = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      )
    }
    
    // Get booking with listing and seller info
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        listing: {
          include: { seller: true }
        }
      }
    })
    
    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }
    
    // Check permissions
    const isBookingOwner = booking.userId === user.id
    const isListingSeller = booking.listing.sellerId === user.id
    
    if (!isBookingOwner && !isListingSeller) {
      return NextResponse.json(
        { error: "You don't have permission to update this booking" },
        { status: 403 }
      )
    }
    
    // Business logic for status updates
    if (status === "CONFIRMED" && !isListingSeller) {
      return NextResponse.json(
        { error: "Only the seller can confirm bookings" },
        { status: 403 }
      )
    }
    
    if (status === "CANCELLED") {
      // Both buyer and seller can cancel
      // But add logic for cancellation policies if needed
    }
    
    if (status === "COMPLETED" && !isListingSeller) {
      return NextResponse.json(
        { error: "Only the seller can mark bookings as completed" },
        { status: 403 }
      )
    }
    
    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status,
        notes: notes || booking.notes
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
    
    return NextResponse.json(updatedBooking)
  } catch (error) {
    console.error("Error updating booking:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/bookings/[id] - Get specific booking
export async function GET(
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
    
    const bookingId = params.id
    
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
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
    
    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      )
    }
    
    // Check permissions
    const isBookingOwner = booking.userId === user.id
    const isListingSeller = booking.listing.sellerId === user.id
    
    if (!isBookingOwner && !isListingSeller) {
      return NextResponse.json(
        { error: "You don't have permission to view this booking" },
        { status: 403 }
      )
    }
    
    return NextResponse.json(booking)
  } catch (error) {
    console.error("Error fetching booking:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}