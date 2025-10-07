import MapboxSDK from "@mapbox/mapbox-sdk"
import MapboxDirections from "@mapbox/mapbox-sdk/services/directions"
import MapboxGeocoding from "@mapbox/mapbox-sdk/services/geocoding"

// Initialize Mapbox SDK
const mapboxClient = MapboxSDK({ accessToken: process.env.MAPBOX_ACCESS_TOKEN! })
const geocodingClient = MapboxGeocoding(mapboxClient)
const directionsClient = MapboxDirections(mapboxClient)

export interface Coordinates {
  latitude: number
  longitude: number
}

export interface LocationData {
  address: string
  city: string
  state: string
  country: string
  postalCode?: string
  coordinates: Coordinates
}

export interface GeocodeResult {
  placeName: string
  coordinates: Coordinates
  relevance: number
  context: {
    place?: string
    region?: string
    country?: string
    postcode?: string
  }
}

export interface DistanceResult {
  distance: number // in kilometers
  duration: number // in minutes
  route?: any
}

/**
 * Geocode an address to get coordinates
 */
export async function geocodeAddress(address: string): Promise<GeocodeResult[]> {
  try {
    const response = await geocodingClient.forwardGeocode({
      query: address,
      limit: 5,
      types: ["place", "locality", "neighborhood", "address"]
    }).send()

    if (!response.body.features || response.body.features.length === 0) {
      return []
    }

    return response.body.features.map((feature: any) => ({
      placeName: feature.place_name,
      coordinates: {
        latitude: feature.center[1],
        longitude: feature.center[0]
      },
      relevance: feature.relevance,
      context: parseMapboxContext(feature.context || [])
    }))
  } catch (error) {
    console.error("Geocoding error:", error)
    throw new Error("Failed to geocode address")
  }
}

/**
 * Reverse geocode coordinates to get address
 */
export async function reverseGeocode(coordinates: Coordinates): Promise<GeocodeResult | null> {
  try {
    const response = await geocodingClient.reverseGeocode({
      query: [coordinates.longitude, coordinates.latitude],
      limit: 1,
      types: ["place", "locality", "neighborhood", "address"]
    }).send()

    if (!response.body.features || response.body.features.length === 0) {
      return null
    }

    const feature = response.body.features[0]
    return {
      placeName: feature.place_name,
      coordinates: {
        latitude: feature.center[1],
        longitude: feature.center[0]
      },
      relevance: feature.relevance,
      context: parseMapboxContext(feature.context || [])
    }
  } catch (error) {
    console.error("Reverse geocoding error:", error)
    throw new Error("Failed to reverse geocode coordinates")
  }
}

/**
 * Parse Mapbox context array to extract location components
 */
function parseMapboxContext(context: any[]): any {
  const result: any = {}
  
  context.forEach(item => {
    if (item.id.startsWith("place")) {
      result.place = item.text
    } else if (item.id.startsWith("region")) {
      result.region = item.text
    } else if (item.id.startsWith("country")) {
      result.country = item.text
    } else if (item.id.startsWith("postcode")) {
      result.postcode = item.text
    }
  })
  
  return result
}

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRadians(coord2.latitude - coord1.latitude)
  const dLon = toRadians(coord2.longitude - coord1.longitude)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.latitude)) * Math.cos(toRadians(coord2.latitude)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Get driving directions between two points
 */
export async function getDirections(
  origin: Coordinates,
  destination: Coordinates,
  profile: "driving" | "walking" | "cycling" = "driving"
): Promise<DistanceResult> {
  try {
    const response = await directionsClient.getDirections({
      profile: profile as 'driving' | 'walking' | 'cycling' | 'driving-traffic',
      waypoints: [
        { coordinates: [origin.longitude, origin.latitude] },
        { coordinates: [destination.longitude, destination.latitude] }
      ],
      geometries: "geojson",
      overview: "simplified"
    }).send()

    if (!response.body.routes || response.body.routes.length === 0) {
      throw new Error("No route found")
    }

    const route = response.body.routes[0]
    
    return {
      distance: Math.round(route.distance / 1000 * 100) / 100, // Convert to km and round
      duration: Math.round(route.duration / 60), // Convert to minutes
      route: route.geometry
    }
  } catch (error) {
    console.error("Directions error:", error)
    throw new Error("Failed to get directions")
  }
}

/**
 * Find listings within a radius of a location
 */
export async function findListingsNearLocation(
  center: Coordinates,
  radiusKm: number = 50,
  limit: number = 20
): Promise<any[]> {
  try {
    const { prisma } = await import("@/lib/prisma")
    
    // Use Prisma raw query for geographic search
    // This requires PostGIS extension for PostgreSQL
    const listings = await prisma.$queryRaw`
      SELECT 
        l.*,
        s.name as seller_name,
        s.image as seller_image,
        (6371 * acos(cos(radians(${center.latitude})) * cos(radians(l.latitude)) * 
         cos(radians(l.longitude) - radians(${center.longitude})) + 
         sin(radians(${center.latitude})) * sin(radians(l.latitude)))) AS distance
      FROM "Listing" l
      JOIN "User" s ON l."sellerId" = s.id
      WHERE 
        l.status = 'ACTIVE' AND
        l.latitude IS NOT NULL AND
        l.longitude IS NOT NULL AND
        (6371 * acos(cos(radians(${center.latitude})) * cos(radians(l.latitude)) * 
         cos(radians(l.longitude) - radians(${center.longitude})) + 
         sin(radians(${center.latitude})) * sin(radians(l.latitude)))) <= ${radiusKm}
      ORDER BY distance
      LIMIT ${limit}
    `
    
    return listings as any[]
  } catch (error) {
    console.error("Error finding nearby listings:", error)
    // Fallback to simple coordinate filtering if PostGIS is not available
    return findListingsNearLocationFallback(center, radiusKm, limit)
  }
}

/**
 * Fallback method for finding nearby listings without PostGIS
 */
async function findListingsNearLocationFallback(
  center: Coordinates,
  radiusKm: number,
  limit: number
): Promise<any[]> {
  const { prisma } = await import("@/lib/prisma")
  
  // Get all active listings with coordinates
  const allListings = await prisma.listing.findMany({
    where: {
      status: "ACTIVE",
      latitude: { not: null },
      longitude: { not: null }
    },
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
  })
  
  // Calculate distances and filter
  const listingsWithDistance = allListings
    .map((listing: any) => {
      const distance = calculateDistance(
        center,
        { latitude: listing.latitude!, longitude: listing.longitude! }
      )
      
      return {
        ...listing,
        distance: Math.round(distance * 100) / 100
      }
    })
    .filter((listing: any) => listing.distance <= radiusKm)
    .sort((a: any, b: any) => a.distance - b.distance)
    .slice(0, limit)
  
  return listingsWithDistance
}

/**
 * Get location suggestions for autocomplete
 */
export async function getLocationSuggestions(query: string, limit: number = 5): Promise<GeocodeResult[]> {
  if (!query || query.length < 2) {
    return []
  }
  
  try {
    const response = await geocodingClient.forwardGeocode({
      query,
      limit,
      types: ["place", "locality", "region"],
      countries: ["US", "CA"] // Limit to US and Canada
    }).send()
    
    if (!response.body.features || response.body.features.length === 0) {
      return []
    }
    
    return response.body.features.map((feature: any) => ({
      placeName: feature.place_name,
      coordinates: {
        latitude: feature.center[1],
        longitude: feature.center[0]
      },
      relevance: feature.relevance,
      context: parseMapboxContext(feature.context || [])
    }))
  } catch (error) {
    console.error("Location suggestions error:", error)
    return []
  }
}

/**
 * Validate coordinates
 */
export function validateCoordinates(coordinates: Coordinates): boolean {
  const { latitude, longitude } = coordinates
  
  return (
    latitude >= -90 && latitude <= 90 &&
    longitude >= -180 && longitude <= 180
  )
}

/**
 * Format location string from components
 */
export function formatLocation(components: {
  city?: string
  state?: string
  country?: string
}): string {
  const parts = []
  
  if (components.city) parts.push(components.city)
  if (components.state) parts.push(components.state)
  if (components.country && components.country !== "United States") {
    parts.push(components.country)
  }
  
  return parts.join(", ")
}

/**
 * Get map style URL for static maps
 */
export function getMapboxStaticImageUrl(
  coordinates: Coordinates,
  width: number = 400,
  height: number = 300,
  zoom: number = 12
): string {
  const { latitude, longitude } = coordinates
  const accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
  
  return `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s+ff0000(${longitude},${latitude})/${longitude},${latitude},${zoom}/${width}x${height}?access_token=${accessToken}`
}