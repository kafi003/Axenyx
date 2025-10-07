import { NextRequest, NextResponse } from "next/server"

interface SearchFilters {
  make?: string[]
  model?: string[]
  yearMin?: number
  yearMax?: number
  priceMin?: number
  priceMax?: number
  mileageMax?: number
  fuelType?: string[]
  transmission?: string[]
  bodyType?: string[]
  condition?: string[]
  isElectric?: boolean
  location?: string
}

// POST /api/search - Advanced search for listings
export async function POST(request: NextRequest) {
  try {
    const {
      query = "",
      filters = {},
      page = 1,
      limit = 20,
      sortBy = "createdAt",
      sortOrder = "desc"
    } = await request.json()

    const { prisma } = await import("@/lib/prisma")

    // Build where clause based on filters
    const whereClause: any = {
      status: "ACTIVE"
    }

    // Text search across multiple fields
    if (query) {
      whereClause.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { make: { contains: query, mode: "insensitive" } },
        { model: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } }
      ]
    }

    // Apply filters
    if (filters.make?.length) {
      whereClause.make = { in: filters.make }
    }

    if (filters.model?.length) {
      whereClause.model = { in: filters.model }
    }

    if (filters.yearMin || filters.yearMax) {
      whereClause.year = {}
      if (filters.yearMin) whereClause.year.gte = filters.yearMin
      if (filters.yearMax) whereClause.year.lte = filters.yearMax
    }

    if (filters.priceMin || filters.priceMax) {
      whereClause.price = {}
      if (filters.priceMin) whereClause.price.gte = filters.priceMin
      if (filters.priceMax) whereClause.price.lte = filters.priceMax
    }

    if (filters.mileageMax) {
      whereClause.mileage = { lte: filters.mileageMax }
    }

    if (filters.fuelType?.length) {
      whereClause.fuelType = { in: filters.fuelType }
    }

    if (filters.transmission?.length) {
      whereClause.transmission = { in: filters.transmission }
    }

    if (filters.bodyType?.length) {
      whereClause.bodyType = { in: filters.bodyType }
    }

    if (filters.condition?.length) {
      whereClause.condition = { in: filters.condition }
    }

    if (filters.isElectric !== undefined) {
      whereClause.isElectric = filters.isElectric
    }

    if (filters.location) {
      whereClause.OR = [
        ...(whereClause.OR || []),
        { city: { contains: filters.location, mode: "insensitive" } },
        { state: { contains: filters.location, mode: "insensitive" } },
        { location: { contains: filters.location, mode: "insensitive" } }
      ]
    }

    // Build order by clause
    const orderBy: any = {}
    switch (sortBy) {
      case "price":
        orderBy.price = sortOrder
        break
      case "year":
        orderBy.year = sortOrder
        break
      case "mileage":
        orderBy.mileage = sortOrder
        break
      case "createdAt":
      default:
        orderBy.createdAt = sortOrder
        break
    }

    // Calculate pagination
    const skip = (page - 1) * limit

    // Execute search
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where: whereClause,
        include: {
          seller: {
            select: {
              id: true,
              name: true,
              image: true,
              profile: {
                select: {
                  rating: true
                }
              }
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
        },
        orderBy,
        skip,
        take: limit
      }),
      prisma.listing.count({ where: whereClause })
    ])

    // Get aggregations for faceted search
    const facets = await Promise.all([
      // Makes
      prisma.listing.groupBy({
        by: ["make"],
        where: { ...whereClause, make: undefined },
        _count: { make: true },
        orderBy: { _count: { make: "desc" } },
        take: 20
      }),
      // Models
      prisma.listing.groupBy({
        by: ["model"],
        where: { ...whereClause, model: undefined },
        _count: { model: true },
        orderBy: { _count: { model: "desc" } },
        take: 20
      }),
      // Fuel types
      prisma.listing.groupBy({
        by: ["fuelType"],
        where: { ...whereClause, fuelType: undefined },
        _count: { fuelType: true },
        orderBy: { _count: { fuelType: "desc" } }
      }),
      // Body types
      prisma.listing.groupBy({
        by: ["bodyType"],
        where: { ...whereClause, bodyType: undefined },
        _count: { bodyType: true },
        orderBy: { _count: { bodyType: "desc" } }
      })
    ])

    return NextResponse.json({
      listings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      facets: {
        makes: facets[0].map((f: any) => ({ value: f.make, count: f._count.make })),
        models: facets[1].map((f: any) => ({ value: f.model, count: f._count.model })),
        fuelTypes: facets[2].map((f: any) => ({ value: f.fuelType, count: f._count.fuelType })),
        bodyTypes: facets[3].map((f: any) => ({ value: f.bodyType, count: f._count.bodyType }))
      },
      query,
      filters
    })

  } catch (error) {
    console.error("Error in search:", error)
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    )
  }
}

// GET /api/search - Get search suggestions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get("q") || ""
    const type = searchParams.get("type") || "all"

    if (!query || query.length < 2) {
      return NextResponse.json({ suggestions: [] })
    }

    const { prisma } = await import("@/lib/prisma")

    const suggestions: any = {
      makes: [],
      models: [],
      locations: []
    }

    if (type === "all" || type === "makes") {
      const makes = await prisma.listing.findMany({
        where: {
          make: { contains: query, mode: "insensitive" },
          status: "ACTIVE"
        },
        select: { make: true },
        distinct: ["make"],
        take: 5
      })
      suggestions.makes = makes.map((m: any) => m.make)
    }

    if (type === "all" || type === "models") {
      const models = await prisma.listing.findMany({
        where: {
          OR: [
            { model: { contains: query, mode: "insensitive" } },
            { make: { contains: query, mode: "insensitive" } }
          ],
          status: "ACTIVE"
        },
        select: { make: true, model: true },
        distinct: ["make", "model"],
        take: 5
      })
      suggestions.models = models.map((m: any) => `${m.make} ${m.model}`)
    }

    if (type === "all" || type === "locations") {
      const locations = await prisma.listing.findMany({
        where: {
          OR: [
            { city: { contains: query, mode: "insensitive" } },
            { state: { contains: query, mode: "insensitive" } }
          ],
          status: "ACTIVE"
        },
        select: { city: true, state: true },
        distinct: ["city", "state"],
        take: 5
      })
      suggestions.locations = locations.map((l: any) => `${l.city}, ${l.state}`)
    }

    return NextResponse.json({ suggestions })

  } catch (error) {
    console.error("Error getting search suggestions:", error)
    return NextResponse.json(
      { error: "Failed to get suggestions" },
      { status: 500 }
    )
  }
}