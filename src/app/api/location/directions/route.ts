import { calculateDistance, getDirections, validateCoordinates } from "@/lib/mapbox"
import { NextRequest, NextResponse } from "next/server"

// GET /api/location/directions - Get directions between two points
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const originLat = searchParams.get("origin_lat")
    const originLng = searchParams.get("origin_lng")
    const destLat = searchParams.get("dest_lat")
    const destLng = searchParams.get("dest_lng")
    const profile = searchParams.get("profile") as "driving" | "walking" | "cycling" || "driving"
    
    if (!originLat || !originLng || !destLat || !destLng) {
      return NextResponse.json(
        { error: "Origin and destination coordinates are required" },
        { status: 400 }
      )
    }
    
    const origin = {
      latitude: parseFloat(originLat),
      longitude: parseFloat(originLng)
    }
    
    const destination = {
      latitude: parseFloat(destLat),
      longitude: parseFloat(destLng)
    }
    
    if (isNaN(origin.latitude) || isNaN(origin.longitude) || 
        isNaN(destination.latitude) || isNaN(destination.longitude)) {
      return NextResponse.json(
        { error: "Invalid coordinates" },
        { status: 400 }
      )
    }
    
    if (!validateCoordinates(origin) || !validateCoordinates(destination)) {
      return NextResponse.json(
        { error: "Coordinates out of valid range" },
        { status: 400 }
      )
    }
    
    if (!["driving", "walking", "cycling"].includes(profile)) {
      return NextResponse.json(
        { error: "Invalid profile. Must be driving, walking, or cycling" },
        { status: 400 }
      )
    }
    
    try {
      const directions = await getDirections(origin, destination, profile)
      
      // Also calculate straight-line distance for comparison
      const straightLineDistance = calculateDistance(origin, destination)
      
      return NextResponse.json({
        origin,
        destination,
        profile,
        directions,
        straightLineDistance: Math.round(straightLineDistance * 100) / 100
      })
      
    } catch (directionError) {
      // If directions fail, fall back to straight-line distance
      const straightLineDistance = calculateDistance(origin, destination)
      
      return NextResponse.json({
        origin,
        destination,
        profile,
        directions: {
          distance: straightLineDistance,
          duration: Math.round((straightLineDistance * 60) / 50), // Estimate at 50 km/h average
          route: null
        },
        straightLineDistance: Math.round(straightLineDistance * 100) / 100,
        note: "Directions service unavailable, showing straight-line distance"
      })
    }
    
  } catch (error) {
    console.error("Directions error:", error)
    return NextResponse.json(
      { error: "Failed to get directions" },
      { status: 500 }
    )
  }
}