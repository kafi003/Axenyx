import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/reviews - Create a review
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
    
    const { listingId, sellerId, rating, comment } = await request.json()
    
    if (!listingId || !sellerId || !rating) {
      return NextResponse.json(
        { error: "Listing ID, seller ID, and rating are required" },
        { status: 400 }
      )
    }
    
    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5" },
        { status: 400 }
      )
    }
    
    // Validate listing exists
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
    
    // Validate seller
    if (listing.sellerId !== sellerId) {
      return NextResponse.json(
        { error: "Seller ID does not match listing seller" },
        { status: 400 }
      )
    }
    
    // Check if user is not the seller
    if (listing.sellerId === user.id) {
      return NextResponse.json(
        { error: "You cannot review your own listing" },
        { status: 400 }
      )
    }
    
    // Check if user has already reviewed this listing
    const existingReview = await prisma.review.findUnique({
      where: {
        reviewerId_listingId: {
          reviewerId: user.id,
          listingId
        }
      }
    })
    
    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this listing" },
        { status: 409 }
      )
    }
    
    // Create review
    const review = await prisma.review.create({
      data: {
        reviewerId: user.id,
        sellerId,
        listingId,
        rating,
        comment
      },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        seller: {
          select: {
            id: true,
            name: true,
            image: true
          }
        },
        listing: {
          select: {
            id: true,
            title: true,
            make: true,
            model: true,
            year: true
          }
        }
      }
    })
    
    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    console.error("Error creating review:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/reviews - Get reviews
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sellerId = searchParams.get("sellerId")
    const listingId = searchParams.get("listingId")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    
    let whereCondition: any = {}
    
    if (sellerId) {
      whereCondition.sellerId = sellerId
    }
    
    if (listingId) {
      whereCondition.listingId = listingId
    }
    
    const skip = (page - 1) * limit
    
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: whereCondition,
        include: {
          reviewer: {
            select: {
              id: true,
              name: true,
              image: true
            }
          },
          listing: {
            select: {
              id: true,
              title: true,
              make: true,
              model: true,
              year: true,
              images: {
                where: { isPrimary: true },
                take: 1
              }
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit
      }),
      prisma.review.count({ where: whereCondition })
    ])
    
    // Calculate average rating if getting seller reviews
    let averageRating = null
    if (sellerId) {
      const ratingStats = await prisma.review.aggregate({
        where: { sellerId },
        _avg: { rating: true }
      })
      averageRating = ratingStats._avg.rating
    }
    
    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      averageRating
    })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}