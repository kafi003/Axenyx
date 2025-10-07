import { getMapboxStaticImageUrl, validateCoordinates } from "@/lib/mapbox"
import { NextRequest, NextResponse } from "next/server"

// GET /api/location/static-map - Generate static map image URL
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get("lat")
    const lng = searchParams.get("lng")
    const width = parseInt(searchParams.get("width") || "400")
    const height = parseInt(searchParams.get("height") || "300")
    const zoom = parseInt(searchParams.get("zoom") || "12")
    const listingId = searchParams.get("listingId")
    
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
    
    if (width < 100 || width > 1280 || height < 100 || height > 1280) {
      return NextResponse.json(
        { error: "Width and height must be between 100 and 1280 pixels" },
        { status: 400 }
      )
    }
    
    if (zoom < 0 || zoom > 22) {
      return NextResponse.json(
        { error: "Zoom must be between 0 and 22" },
        { status: 400 }
      )
    }
    
    // Validate listing if provided
    let listing = null
    if (listingId) {
      const { prisma } = await import("@/lib/prisma")
      
      listing = await prisma.listing.findUnique({
        where: { id: listingId },
        select: {
          id: true,
          title: true,
          latitude: true,
          longitude: true,
          location: true
        }
      })
      
      if (!listing) {
        return NextResponse.json(
          { error: "Listing not found" },
          { status: 404 }
        )
      }
      
      // Use listing coordinates if available
      if (listing.latitude && listing.longitude) {
        coordinates.latitude = listing.latitude
        coordinates.longitude = listing.longitude
      }
    }
    
    const imageUrl = getMapboxStaticImageUrl(coordinates, width, height, zoom)
    
    return NextResponse.json({
      coordinates,
      imageUrl,
      width,
      height,
      zoom,
      ...(listing && { listing: {
        id: listing.id,
        title: listing.title,
        location: listing.location
      }})
    })
    
  } catch (error) {
    console.error("Static map error:", error)
    return NextResponse.json(
      { error: "Failed to generate static map" },
      { status: 500 }
    )
  }
}