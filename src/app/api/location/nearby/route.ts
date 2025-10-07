import { findListingsNearLocation, validateCoordinates } from "@/lib/mapbox"
import { NextRequest, NextResponse } from "next/server"

// GET /api/location/nearby - Find listings near a location
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get("lat")
    const lng = searchParams.get("lng")
    const radius = parseFloat(searchParams.get("radius") || "50")
    const limit = parseInt(searchParams.get("limit") || "20")
    
    if (!lat || !lng) {
      return NextResponse.json(
        { error: "Latitude and longitude are required" },
        { status: 400 }
      )
    }
    
    const latitude = parseFloat(lat)
    const longitude = parseFloat(lng)
    
    if (isNaN(latitude) || isNaN(longitude)) {
      return NextResponse.json(
        { error: "Invalid coordinates" },
        { status: 400 }
      )
    }
    
    const coordinates = { latitude, longitude }
    
    if (!validateCoordinates(coordinates)) {
      return NextResponse.json(
        { error: "Coordinates out of valid range" },
        { status: 400 }
      )
    }
    
    if (radius < 1 || radius > 500) {
      return NextResponse.json(
        { error: "Radius must be between 1 and 500 km" },
        { status: 400 }
      )
    }
    
    if (limit < 1 || limit > 100) {
      return NextResponse.json(
        { error: "Limit must be between 1 and 100" },
        { status: 400 }
      )
    }
    
    const listings = await findListingsNearLocation(coordinates, radius, limit)
    
    return NextResponse.json({
      center: coordinates,
      radius,
      count: listings.length,
      listings
    })
    
  } catch (error) {
    console.error("Nearby listings error:", error)
    return NextResponse.json(
      { error: "Failed to find nearby listings" },
      { status: 500 }
    )
  }
}