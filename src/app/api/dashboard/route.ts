import { authOptions } from '@/lib/auth'
import { getServerSession } from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Return mock data for now since database isn't connected
    const mockData = {
      listings: 3,
      views: 1250,
      favorites: 8,
      messages: 12,
      bookings: 5,
      revenue: 7500
    }

    return NextResponse.json(mockData)

    // TODO: Uncomment when database is set up
    /*
    const userId = session.user.id

    // Get user statistics
    const [listings, favorites, messages, bookings] = await Promise.all([
      prisma.listing.count({
        where: { userId }
      }),
      prisma.favorite.count({
        where: { userId }
      }),
      prisma.message.count({
        where: { 
          OR: [
            { senderId: userId },
            { receiverId: userId }
          ]
        }
      }),
      prisma.booking.count({
        where: { 
          OR: [
            { userId },
            { listing: { userId } }
          ]
        }
      })
    ])

    // Calculate total views for user's listings
    const userListings = await prisma.listing.findMany({
      where: { userId },
      select: { views: true }
    })
    
    const totalViews = userListings.reduce((sum: number, listing: { views: number }) => sum + listing.views, 0)

    // Calculate revenue (mock calculation for now)
    const revenue = listings * 2500 // Average commission per listing

    return NextResponse.json({
      listings,
      views: totalViews,
      favorites,
      messages,
      bookings,
      revenue
    })
    */

  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}