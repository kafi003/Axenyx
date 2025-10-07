import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parse search parameters
    const query = searchParams.get('q') || ''
    const make = searchParams.get('make')
    const model = searchParams.get('model')
    const minYear = searchParams.get('minYear') ? parseInt(searchParams.get('minYear')!) : undefined
    const maxYear = searchParams.get('maxYear') ? parseInt(searchParams.get('maxYear')!) : undefined
    const minPrice = searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined
    const maxPrice = searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined
    const fuelType = searchParams.get('fuelType')
    const transmission = searchParams.get('transmission')
    const condition = searchParams.get('condition')
    const location = searchParams.get('location')
    const sortBy = searchParams.get('sortBy') || 'relevance'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')

    // Return mock data for now since database isn't connected
    const mockListings = [
      {
        id: '1',
        title: '2023 Tesla Model S',
        make: 'Tesla',
        model: 'Model S',
        year: 2023,
        price: 89900,
        mileage: 15000,
        fuelType: 'Electric',
        transmission: 'Automatic',
        condition: 'Excellent',
        location: 'San Francisco, CA',
        city: 'San Francisco',
        state: 'CA',
        images: [{
          id: 'img1',
          url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2071&auto=format&fit=crop',
          altText: 'Tesla Model S'
        }],
        user: {
          id: 'user1',
          name: 'John Seller',
          image: null,
          verified: true
        },
        _count: {
          favorites: 8,
          bookings: 3
        },
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        title: '2024 BMW iX',
        make: 'BMW',
        model: 'iX',
        year: 2024,
        price: 92500,
        mileage: 8500,
        fuelType: 'Electric',
        transmission: 'Automatic',
        condition: 'Like New',
        location: 'Los Angeles, CA',
        city: 'Los Angeles',
        state: 'CA',
        images: [{
          id: 'img2',
          url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=2070&auto=format&fit=crop',
          altText: 'BMW iX'
        }],
        user: {
          id: 'user2',
          name: 'Jane Dealer',
          image: null,
          verified: true
        },
        _count: {
          favorites: 12,
          bookings: 5
        },
        createdAt: new Date().toISOString()
      }
    ];

    const mockFilters = {
      makes: ['Tesla', 'BMW', 'Mercedes', 'Audi', 'Porsche'],
      fuelTypes: ['Electric', 'Hybrid', 'Gasoline'],
      transmissions: ['Automatic', 'Manual'],
      conditions: ['Excellent', 'Good', 'Fair', 'Like New'],
      priceRange: { min: 0, max: 500000 },
      yearRange: { min: 2000, max: new Date().getFullYear() }
    };

    // Apply basic filtering to mock data
    let filteredListings = mockListings;
    if (make) {
      filteredListings = filteredListings.filter(listing => listing.make.toLowerCase() === make.toLowerCase());
    }
    if (query) {
      filteredListings = filteredListings.filter(listing => 
        listing.title.toLowerCase().includes(query.toLowerCase()) ||
        listing.make.toLowerCase().includes(query.toLowerCase()) ||
        listing.model.toLowerCase().includes(query.toLowerCase())
      );
    }

    return NextResponse.json({
      listings: filteredListings,
      pagination: {
        page,
        limit,
        total: filteredListings.length,
        totalPages: Math.ceil(filteredListings.length / limit),
        hasNext: page < Math.ceil(filteredListings.length / limit),
        hasPrev: page > 1
      },
      filters: mockFilters
    })

    // TODO: Uncomment when database is set up
    /*
    
    // Build where clause
    const where: any = {
      status: 'ACTIVE',
      AND: []
    }
    
    // Text search
    if (query) {
      where.AND.push({
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
          { make: { contains: query, mode: 'insensitive' } },
          { model: { contains: query, mode: 'insensitive' } }
        ]
      })
    }
    
    // Filters
    if (make) where.AND.push({ make: { equals: make, mode: 'insensitive' } })
    if (model) where.AND.push({ model: { equals: model, mode: 'insensitive' } })
    if (minYear) where.AND.push({ year: { gte: minYear } })
    if (maxYear) where.AND.push({ year: { lte: maxYear } })
    if (minPrice) where.AND.push({ price: { gte: minPrice } })
    if (maxPrice) where.AND.push({ price: { lte: maxPrice } })
    if (fuelType) where.AND.push({ fuelType: { equals: fuelType, mode: 'insensitive' } })
    if (transmission) where.AND.push({ transmission: { equals: transmission, mode: 'insensitive' } })
    if (condition) where.AND.push({ condition: { equals: condition, mode: 'insensitive' } })
    if (location) {
      where.AND.push({
        OR: [
          { location: { contains: location, mode: 'insensitive' } },
          { city: { contains: location, mode: 'insensitive' } },
          { state: { contains: location, mode: 'insensitive' } }
        ]
      })
    }
    
    // Sorting
    let orderBy: any = {}
    switch (sortBy) {
      case 'price_asc':
        orderBy = { price: 'asc' }
        break
      case 'price_desc':
        orderBy = { price: 'desc' }
        break
      case 'year_desc':
        orderBy = { year: 'desc' }
        break
      case 'year_asc':
        orderBy = { year: 'asc' }
        break
      case 'mileage_asc':
        orderBy = { mileage: 'asc' }
        break
      case 'created_desc':
        orderBy = { createdAt: 'desc' }
        break
      default:
        orderBy = { createdAt: 'desc' }
    }
    
    // Execute queries
    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          images: {
            orderBy: { order: 'asc' },
            take: 1
          },
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              verified: true
            }
          },
          _count: {
            select: {
              favorites: true,
              bookings: true
            }
          }
        }
      }),
      prisma.listing.count({ where })
    ])
    
    // Get aggregations for filters
    const aggregations = await prisma.listing.groupBy({
      by: ['make', 'fuelType', 'transmission', 'condition'],
      where: { status: 'ACTIVE' },
      _count: true
    })
    
    // Process aggregations
    const makes = Array.from(new Set(aggregations.map((a: any) => a.make).filter(Boolean)))
    const fuelTypes = Array.from(new Set(aggregations.map((a: any) => a.fuelType).filter(Boolean)))
    const transmissions = Array.from(new Set(aggregations.map((a: any) => a.transmission).filter(Boolean)))
    const conditions = Array.from(new Set(aggregations.map((a: any) => a.condition).filter(Boolean)))
    
    // Get price range
    const priceRange = await prisma.listing.aggregate({
      where: { status: 'ACTIVE' },
      _min: { price: true },
      _max: { price: true }
    })
    
    // Get year range
    const yearRange = await prisma.listing.aggregate({
      where: { status: 'ACTIVE' },
      _min: { year: true },
      _max: { year: true }
    })
    
    return NextResponse.json({
      listings: listings.map((listing: any) => ({
        ...listing,
        images: listing.images.map((img: any) => ({
          ...img,
          url: img.url.startsWith('http') ? img.url : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}${img.url}`
        }))
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      },
      filters: {
        makes: makes.sort(),
        fuelTypes: fuelTypes.sort(),
        transmissions: transmissions.sort(),
        conditions: conditions.sort(),
        priceRange: {
          min: priceRange._min.price || 0,
          max: priceRange._max.price || 500000
        },
        yearRange: {
          min: yearRange._min.year || 2000,
          max: yearRange._max.year || new Date().getFullYear()
        }
      }
    })
    */
    
  } catch (error) {
    console.error('Search API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}