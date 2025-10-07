import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { decodeVINWithCache } from "@/lib/vin-decoder"
import { getServerSession } from "next-auth"
import { NextRequest, NextResponse } from "next/server"

// POST /api/vin/populate-listing - Auto-populate listing from VIN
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
    
    const { vin, listingId } = await request.json()
    
    if (!vin) {
      return NextResponse.json(
        { error: "VIN is required" },
        { status: 400 }
      )
    }

    try {
      // Decode VIN
      const vinData = await decodeVINWithCache(vin)
      
      // Prepare listing data
      const listingData = {
        vin: vinData.vin,
        make: vinData.make,
        model: vinData.model,
        year: vinData.year,
        bodyType: vinData.bodyType || "Sedan",
        fuelType: vinData.fuelType || "Gasoline",
        transmission: vinData.transmission || "Automatic",
        // Set default values for required fields
        title: `${vinData.year} ${vinData.make} ${vinData.model}`,
        price: 0, // User will need to set this
        mileage: 0, // User will need to set this
        condition: "Used" as const,
        location: "", // User will need to set this
        city: "",
        state: "",
        country: "United States",
        description: `${vinData.year} ${vinData.make} ${vinData.model}`,
        isElectric: vinData.fuelType === "Electric" || vinData.fuelType === "Hybrid",
        status: "DRAFT" as const,
        sellerId: user.id
      }
      
      // If listingId provided, update existing listing
      if (listingId) {
        const existingListing = await prisma.listing.findUnique({
          where: { id: listingId }
        })
        
        if (!existingListing) {
          return NextResponse.json(
            { error: "Listing not found" },
            { status: 404 }
          )
        }
        
        if (existingListing.sellerId !== user.id) {
          return NextResponse.json(
            { error: "You don't have permission to update this listing" },
            { status: 403 }
          )
        }
        
        // Update existing listing with VIN data (preserve user-entered data)
        const updatedListing = await prisma.listing.update({
          where: { id: listingId },
          data: {
            vin: vinData.vin,
            make: vinData.make,
            model: vinData.model,
            year: vinData.year,
            bodyType: vinData.bodyType || existingListing.bodyType,
            fuelType: vinData.fuelType || existingListing.fuelType,
            transmission: vinData.transmission || existingListing.transmission,
            isElectric: vinData.fuelType === "Electric" || vinData.fuelType === "Hybrid",
            // Update title if it hasn't been customized
            title: existingListing.title.includes("New Listing") ? 
              `${vinData.year} ${vinData.make} ${vinData.model}` : 
              existingListing.title
          }
        })
        
        return NextResponse.json({
          success: true,
          action: "updated",
          listing: updatedListing,
          vinData,
          message: "Listing updated with VIN data"
        })
      } else {
        // Create new listing
        const newListing = await prisma.listing.create({
          data: listingData
        })
        
        return NextResponse.json({
          success: true,
          action: "created",
          listing: newListing,
          vinData,
          message: "New listing created with VIN data"
        })
      }
      
    } catch (vinError) {
      return NextResponse.json(
        { 
          success: false,
          error: vinError instanceof Error ? vinError.message : "Failed to decode VIN" 
        },
        { status: 400 }
      )
    }
    
  } catch (error) {
    console.error("VIN populate listing error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// GET /api/vin/populate-listing - Get suggested data for VIN
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const vin = searchParams.get("vin")
    
    if (!vin) {
      return NextResponse.json(
        { error: "VIN parameter is required" },
        { status: 400 }
      )
    }

    try {
      const vinData = await decodeVINWithCache(vin)
      
      // Suggest listing data without creating
      const suggestedData = {
        vin: vinData.vin,
        make: vinData.make,
        model: vinData.model,
        year: vinData.year,
        bodyType: vinData.bodyType,
        fuelType: vinData.fuelType,
        transmission: vinData.transmission,
        isElectric: vinData.fuelType === "Electric" || vinData.fuelType === "Hybrid",
        suggestedTitle: `${vinData.year} ${vinData.make} ${vinData.model}`,
        suggestedDescription: `${vinData.year} ${vinData.make} ${vinData.model}`,
        vinSource: vinData.source,
        vinErrors: vinData.errors
      }
      
      return NextResponse.json({
        success: true,
        suggested: suggestedData,
        message: "VIN decoded successfully"
      })
      
    } catch (vinError) {
      return NextResponse.json(
        { 
          success: false,
          error: vinError instanceof Error ? vinError.message : "Failed to decode VIN" 
        },
        { status: 400 }
      )
    }
    
  } catch (error) {
    console.error("VIN suggestion API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}