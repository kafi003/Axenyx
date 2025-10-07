"use client"

import { Button } from "@/components/ui/button"
import { ListingCardSkeleton } from "@/components/ui/loading"
import { Battery, Car, Fuel, Heart, MapPin } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface FeaturedListing {
  id: string
  title: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: string
  city: string
  state: string
  images: Array<{ url: string, alt: string }>
  evRange?: number
  specifications?: {
    range?: string
  }
}

export function FeaturedListings() {
  const { data: session } = useSession()
  const router = useRouter()
  const [listings, setListings] = useState<FeaturedListing[]>([])
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFeaturedListings()
    if (session?.user) {
      fetchFavorites()
    }
  }, [session])

  const fetchFeaturedListings = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/listings?featured=true&limit=6')
      const data = await response.json()
      
      if (response.ok && data.listings) {
        // Transform the data to match our component interface
        const transformedListings = data.listings.map((listing: any) => ({
          id: listing.id,
          title: listing.title,
          make: listing.make,
          model: listing.model,
          year: listing.year,
          price: listing.price,
          mileage: listing.mileage,
          fuelType: listing.fuelType,
          city: listing.city,
          state: listing.state,
          images: listing.images,
          evRange: listing.specifications?.range ? parseInt(listing.specifications.range) : undefined
        }))
        setListings(transformedListings)
      }
    } catch (error) {
      console.error('Failed to fetch featured listings:', error)
      // Fallback handled by empty listings array
    } finally {
      setLoading(false)
    }
  }

  const fetchFavorites = async () => {
    if (!session?.user) return
    
    try {
      const response = await fetch('/api/favorites')
      const data = await response.json()
      
      if (data.success) {
        setFavorites(new Set(data.favorites.map((f: any) => f.listingId)))
      }
    } catch (error) {
      console.error('Failed to fetch favorites:', error)
    }
  }

  const toggleFavorite = async (listingId: string) => {
    if (!session?.user) {
      router.push('/auth/signin')
      return
    }

    try {
      const isFavorited = favorites.has(listingId)
      const method = isFavorited ? 'DELETE' : 'POST'
      
      const response = await fetch(`/api/favorites/${listingId}`, {
        method,
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        const newFavorites = new Set(favorites)
        if (isFavorited) {
          newFavorites.delete(listingId)
        } else {
          newFavorites.add(listingId)
        }
        setFavorites(newFavorites)
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
    }
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Featured Vehicles
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Handpicked premium cars from trusted sellers
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <ListingCardSkeleton count={6} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {listings.map((car) => (
              <div 
                key={car.id} 
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden card-hover cursor-pointer group"
                onClick={() => router.push(`/listings/${car.id}`)}
              >
                <div className="relative">
                  <Image
                    src={car.images[0]?.url || "/placeholder-car.jpg"}
                    alt={car.images[0]?.alt || `${car.year} ${car.make} ${car.model}`}
                    width={400}
                    height={250}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleFavorite(car.id)
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm hover:bg-white rounded-full transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-110"
                    title={favorites.has(car.id) ? "Remove from favorites" : "Add to favorites"}
                  >
                    <Heart className={`h-4 w-4 transition-colors ${
                      favorites.has(car.id) 
                        ? 'text-red-500 fill-current' 
                        : 'text-gray-600 hover:text-red-500'
                    }`} />
                  </button>
                  <div className={`absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-medium ${
                    car.fuelType === "Electric" 
                      ? "bg-green-500 text-white" 
                      : car.fuelType === "Hybrid"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-800 text-white"
                  }`}>
                    {car.fuelType === "Electric" ? "⚡ Electric" : 
                     car.fuelType === "Hybrid" ? "🔋 Hybrid" :
                     "⛽ Gas"}
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {car.year} {car.make} {car.model}
                  </h3>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-1" />
                      {car.city}, {car.state}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Car className="h-4 w-4 mr-1" />
                      {car.mileage.toLocaleString()} miles
                    </div>
                    {car.fuelType === "ELECTRIC" && car.evRange && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Battery className="h-4 w-4 mr-1" />
                        {car.evRange} mi range
                      </div>
                    )}
                    {car.fuelType !== "ELECTRIC" && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Fuel className="h-4 w-4 mr-1" />
                        {car.fuelType.toLowerCase()}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                      ${car.price.toLocaleString()}
                    </div>
                    <Button 
                      size="sm"
                      className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-medium px-4 py-2 rounded-lg transform transition-all duration-200 hover:scale-105 shadow-md hover:shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation()
                        router.push(`/listings/${car.id}`)
                      }}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-center">
          <Link href="/search">
            <Button size="lg" variant="outline" className="px-8 hover:bg-gray-50">
              View All Vehicles
              <Car className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}