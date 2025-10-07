'use client'

import { Button } from '@/components/ui/button'
import {
    BarChart3,
    Calendar,
    Car,
    DollarSign,
    Eye,
    Heart,
    MessageCircle,
    Plus
} from 'lucide-react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface DashboardStats {
  listings: number
  views: number
  favorites: number
  messages: number
  bookings: number
  revenue: number
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const [stats, setStats] = useState<DashboardStats>({
    listings: 0,
    views: 0,
    favorites: 0,
    messages: 0,
    bookings: 0,
    revenue: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (session?.user) {
      fetchDashboardData()
    }
  }, [session, status])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const statCards = [
    {
      title: 'Active Listings',
      value: stats.listings,
      icon: Car,
      color: 'bg-blue-500',
      href: '/dashboard/listings'
    },
    {
      title: 'Total Views',
      value: stats.views.toLocaleString(),
      icon: Eye,
      color: 'bg-green-500',
      href: '/dashboard/analytics'
    },
    {
      title: 'Favorites',
      value: stats.favorites,
      icon: Heart,
      color: 'bg-red-500',
      href: '/dashboard/favorites'
    },
    {
      title: 'Messages',
      value: stats.messages,
      icon: MessageCircle,
      color: 'bg-purple-500',
      href: '/messages'
    },
    {
      title: 'Bookings',
      value: stats.bookings,
      icon: Calendar,
      color: 'bg-orange-500',
      href: '/bookings'
    },
    {
      title: 'Revenue',
      value: `$${stats.revenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-emerald-500',
      href: '/dashboard/earnings'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {session.user.name || session.user.email}</p>
            </div>
            <div className="flex space-x-4">
              <Button asChild className="bg-blue-600 hover:bg-blue-700">
                <Link href="/sell">
                  <Plus className="h-4 w-4 mr-2" />
                  List a Vehicle
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <Link key={index} href={stat.href}>
              <div className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center">
                  <div className={`${stat.color} p-3 rounded-lg text-white mr-4`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/sell">
                <Plus className="h-6 w-6 mb-2" />
                New Listing
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/dashboard/listings">
                <Car className="h-6 w-6 mb-2" />
                Manage Listings
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/messages">
                <MessageCircle className="h-6 w-6 mb-2" />
                Messages
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-20 flex-col">
              <Link href="/dashboard/analytics">
                <BarChart3 className="h-6 w-6 mb-2" />
                Analytics
              </Link>
            </Button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Listings</h2>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="w-16 h-12 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">2023 Tesla Model S</p>
                    <p className="text-sm text-gray-600">Posted 2 days ago</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">$89,900</p>
                    <p className="text-sm text-green-600">Active</p>
                  </div>
                </div>
              ))}
            </div>
            <Button asChild variant="ghost" className="w-full mt-4">
              <Link href="/dashboard/listings">View All Listings</Link>
            </Button>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Messages</h2>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">John Doe</p>
                    <p className="text-sm text-gray-600">Interested in your Tesla Model S...</p>
                  </div>
                  <div className="text-sm text-gray-500">2h ago</div>
                </div>
              ))}
            </div>
            <Button asChild variant="ghost" className="w-full mt-4">
              <Link href="/messages">View All Messages</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}