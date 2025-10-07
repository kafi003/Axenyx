import { authOptions } from "@/lib/auth"
import { getAllListings, getFeaturedListings } from "@/lib/mock-listings"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// GET /api/listings - Fetch all listings with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Check if featured listings are requested
    const featured = searchParams.get("featured") === "true"
    
    // Get base listings
    let allListings = featured ? getFeaturedListings() : getAllListings()
    
    // Apply filters
    const make = searchParams.get("make")
    const model = searchParams.get("model")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")
    const minYear = searchParams.get("minYear")
    const maxYear = searchParams.get("maxYear")
    const fuelType = searchParams.get("fuelType")
    const city = searchParams.get("city")
    const state = searchParams.get("state")
    
    if (make) {
      allListings = allListings.filter(listing => 
        listing.make.toLowerCase().includes(make.toLowerCase())
      )
    }
    if (model) {
      allListings = allListings.filter(listing => 
        listing.model.toLowerCase().includes(model.toLowerCase())
      )
    }
    if (minPrice) {
      allListings = allListings.filter(listing => listing.price >= parseInt(minPrice))
    }
    if (maxPrice) {
      allListings = allListings.filter(listing => listing.price <= parseInt(maxPrice))
    }
    if (minYear) {
      allListings = allListings.filter(listing => listing.year >= parseInt(minYear))
    }
    if (maxYear) {
      allListings = allListings.filter(listing => listing.year <= parseInt(maxYear))
    }
    if (fuelType && fuelType !== "ALL") {
      allListings = allListings.filter(listing => listing.fuelType === fuelType)
    }
    if (city) {
      allListings = allListings.filter(listing => 
        listing.city.toLowerCase().includes(city.toLowerCase())
      )
    }
    if (state) {
      allListings = allListings.filter(listing => 
        listing.state.toLowerCase().includes(state.toLowerCase())
      )
    }
    
    // Pagination
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "12")
    const skip = (page - 1) * limit
    const total = allListings.length
    const listings = allListings.slice(skip, skip + limit)

    return NextResponse.json({
      listings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error("Error fetching listings:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST /api/listings - Create new listing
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
    
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ["title", "make", "model", "year", "price", "mileage", "fuelType", "transmission", "vin", "city", "state", "zipCode"]
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }
    
    // Create listing
    const listing = await prisma.listing.create({
      data: {
        ...body,
        sellerId: user.id,
        price: Math.round(body.price * 100), // Convert to cents
        originalPrice: body.originalPrice ? Math.round(body.originalPrice * 100) : null,
        features: body.features || []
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
    
    return NextResponse.json(listing, { status: 201 })
  } catch (error) {
    console.error("Error creating listing:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}