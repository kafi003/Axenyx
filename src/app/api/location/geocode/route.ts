import { geocodeAddress, getLocationSuggestions, reverseGeocode } from "@/lib/mapbox"
import { NextRequest, NextResponse } from "next/server"

// POST /api/location/geocode - Convert address to coordinates
export async function POST(request: NextRequest) {
  try {
    const { address } = await request.json()
    
    if (!address) {
      return NextResponse.json(
        { error: "Address is required" },
        { status: 400 }
      )
    }
    
    const results = await geocodeAddress(address)
    
    return NextResponse.json({
      query: address,
      results
    })
    
  } catch (error) {
    console.error("Geocoding error:", error)
    return NextResponse.json(
      { error: "Failed to geocode address" },
      { status: 500 }
    )
  }
}

// GET /api/location/geocode - Get location suggestions or reverse geocode
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q")
    const lat = searchParams.get("lat")
    const lng = searchParams.get("lng")
    const limit = parseInt(searchParams.get("limit") || "5")
    
    // Reverse geocoding
    if (lat && lng) {
      const latitude = parseFloat(lat)
      const longitude = parseFloat(lng)
      
      if (isNaN(latitude) || isNaN(longitude)) {
        return NextResponse.json(
          { error: "Invalid coordinates" },
          { status: 400 }
        )
      }
      
      const result = await reverseGeocode({ latitude, longitude })
      
      return NextResponse.json({
        coordinates: { latitude, longitude },
        result
      })
    }
    
    // Location suggestions
    if (query) {
      const suggestions = await getLocationSuggestions(query, limit)
      
      return NextResponse.json({
        query,
        suggestions
      })
    }
    
    return NextResponse.json(
      { error: "Either query or coordinates (lat, lng) are required" },
      { status: 400 }
    )
    
  } catch (error) {
    console.error("Location API error:", error)
    return NextResponse.json(
      { error: "Location service failed" },
      { status: 500 }
    )
  }
}