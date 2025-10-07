import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// GET /api/favorites - Get user's favorite listings
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    try {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      })
      
      if (!user) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        )
      }
      
      const favorites = await prisma.favorite.findMany({
        where: { userId: user.id },
      include: {
        listing: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                image: true
              }
            },
            images: {
              where: { isPrimary: true },
              take: 1
            },
            _count: {
              select: {
                favorites: true,
                bookings: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    })
    
    // Transform to return listing data with favorite info
    const favoriteListings = favorites.map((fav: any) => ({
      ...fav.listing,
      favoriteId: fav.id,
      favoritedAt: fav.createdAt
    }))
    
    return NextResponse.json(favoriteListings)
    } catch (dbError) {
      console.error("Database connection error:", dbError)
      // Return empty favorites if database is not available
      return NextResponse.json({
        success: true,
        favorites: []
      })
    }
  } catch (error) {
    console.error("Error fetching favorites:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/favorites - Add listing to favorites
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const { listingId } = await request.json()
    
    if (!listingId) {
      return NextResponse.json(
        { error: "Listing ID is required" },
        { status: 400 }
      )
    }

    try {
      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      })
      
      if (!user) {
        return NextResponse.json(
          { error: "User not found" },
          { status: 404 }
        )
      }
      
      // Validate listing exists
      const listing = await prisma.listing.findUnique({
        where: { id: listingId }
      })
      
      if (!listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      )
    }
    
    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId: user.id,
          listingId
        }
      }
    })
    
    if (existingFavorite) {
      return NextResponse.json(
        { error: "Listing is already in favorites" },
        { status: 409 }
      )
    }
    
    // Create favorite
    const favorite = await prisma.favorite.create({
      data: {
        userId: user.id,
        listingId
      },
      include: {
        listing: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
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
    
    return NextResponse.json(favorite, { status: 201 })
    } catch (dbError) {
      console.error("Database connection error:", dbError)
      return NextResponse.json(
        { error: "Database temporarily unavailable" },
        { status: 503 }
      )
    }
  } catch (error) {
    console.error("Error adding favorite:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}