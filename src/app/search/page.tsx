"use client"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Car, DollarSign, Filter, Fuel, Heart, MapPin, Search } from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

interface Listing {
  id: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: string
  bodyType: string
  city: string
  state: string
  images: Array<{ url: string, alt: string }>
  isFavorited?: boolean
}

export default function SearchPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  
  // Search state
  const [filters, setFilters] = useState({
    make: searchParams.get('make') || '',
    model: searchParams.get('model') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    location: searchParams.get('location') || '',
    fuelType: [] as string[],
    bodyType: [] as string[],
    minYear: searchParams.get('minYear') || '',
    maxYear: searchParams.get('maxYear') || '',
  })

  // Mock data for demonstration
  const mockListings: Listing[] = [
    {
      id: '1',
      make: 'Tesla',
      model: 'Model S',
      year: 2023,
      price: 89999,
      mileage: 12000,
      fuelType: 'ELECTRIC',
      bodyType: 'SEDAN',
      city: 'San Francisco',
      state: 'CA',
      images: [{ url: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800', alt: 'Tesla Model S' }]
    },
    {
      id: '2',
      make: 'BMW',
      model: 'X5',
      year: 2022,
      price: 67500,
      mileage: 25000,
      fuelType: 'GASOLINE',
      bodyType: 'SUV',
      city: 'Los Angeles',
      state: 'CA',
      images: [{ url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800', alt: 'BMW X5' }]
    },
    {
      id: '3',
      make: 'Mercedes-Benz',
      model: 'E-Class',
      year: 2021,
      price: 54900,
      mileage: 18000,
      fuelType: 'HYBRID',
      bodyType: 'SEDAN',
      city: 'Miami',
      state: 'FL',
      images: [{ url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=800', alt: 'Mercedes E-Class' }]
    },
    {
      id: '4',
      make: 'Audi',
      model: 'Q7',
      year: 2023,
      price: 78500,
      mileage: 8500,
      fuelType: 'GASOLINE',
      bodyType: 'SUV',
      city: 'New York',
      state: 'NY',
      images: [{ url: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800', alt: 'Audi Q7' }]
    },
    {
      id: '5',
      make: 'Porsche',
      model: '911',
      year: 2022,
      price: 125000,
      mileage: 5000,
      fuelType: 'GASOLINE',
      bodyType: 'COUPE',
      city: 'Chicago',
      state: 'IL',
      images: [{ url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800', alt: 'Porsche 911' }]
    },
    {
      id: '6',
      make: 'Lexus',
      model: 'RX',
      year: 2023,
      price: 58900,
      mileage: 15000,
      fuelType: 'HYBRID',
      bodyType: 'SUV',
      city: 'Seattle',
      state: 'WA',
      images: [{ url: 'https://images.unsplash.com/photo-1626668011687-8e4d574cd4b2?w=800', alt: 'Lexus RX' }]
    }
  ]

  // Fetch listings based on filters
  const fetchListings = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      if (filters.make) params.append('make', filters.make)
      if (filters.model) params.append('model', filters.model)
      if (filters.minPrice) params.append('minPrice', filters.minPrice)
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice)
      if (filters.location) params.append('city', filters.location)
      if (filters.minYear) params.append('minYear', filters.minYear)
      if (filters.maxYear) params.append('maxYear', filters.maxYear)
      if (filters.fuelType.length > 0) params.append('fuelType', filters.fuelType.join(','))
      
      const response = await fetch(`/api/listings?${params.toString()}`)
      const data = await response.json()
      
      if (data.success) {
        setListings(data.listings)
      } else {
        // Fallback to mock data for demo
        setListings(mockListings)
      }
    } catch (error) {
      console.error('Failed to fetch listings:', error)
      // Fallback to mock data for demo
      setListings(mockListings)
    } finally {
      setLoading(false)
    }
  }

  // Fetch user favorites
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

  useEffect(() => {
    fetchListings()
    fetchFavorites()
  }, [])

  const handleSearch = () => {
    fetchListings()
    
    // Update URL with search params
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value && (typeof value === 'string' ? value.trim() : value.length > 0)) {
        if (Array.isArray(value)) {
          params.append(key, value.join(','))
        } else {
          params.append(key, value)
        }
      }
    })
    
    router.push(`/search?${params.toString()}`, { scroll: false })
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

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleCheckboxFilter = (filterType: 'fuelType' | 'bodyType', value: string) => {
    setFilters(prev => {
      const currentValues = prev[filterType] as string[]
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value]
      
      return { ...prev, [filterType]: newValues }
    })
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Browse Cars</h1>
          <p className="text-gray-600">Find your perfect vehicle from our curated marketplace</p>
        </div>

        {/* Search Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
                            <select 
                value={filters.make} 
                onChange={(e) => handleFilterChange('make', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                title="Select car make"
                aria-label="Select car make"
              >
                <option value="">Any Make</option>
                <option value="Tesla">Tesla</option>
                <option value="BMW">BMW</option>
                <option value="Mercedes-Benz">Mercedes-Benz</option>
                <option value="Audi">Audi</option>
                <option value="Lexus">Lexus</option>
                <option value="Porsche">Porsche</option>
                <option value="Toyota">Toyota</option>
                <option value="Honda">Honda</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
              <input 
                type="text"
                value={filters.model}
                onChange={(e) => handleFilterChange('model', e.target.value)}
                placeholder="Any Model"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <div className="flex gap-2">
                <input 
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  placeholder="Min"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <input 
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  placeholder="Max"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input 
                  type="text" 
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  placeholder="Enter city or ZIP"
                  className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex items-end">
              <Button 
                onClick={handleSearch}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
              >
                <Search className="h-5 w-5 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-64">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Filters</h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Fuel Type</h4>
                  <div className="space-y-2">
                    {['ELECTRIC', 'HYBRID', 'GASOLINE', 'DIESEL'].map((type) => (
                      <label key={type} className="flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={filters.fuelType.includes(type)}
                          onChange={() => handleCheckboxFilter('fuelType', type)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                        />
                        <span className="ml-2 text-sm text-gray-600 capitalize">
                          {type.toLowerCase()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Body Type</h4>
                  <div className="space-y-2">
                    {['SEDAN', 'SUV', 'COUPE', 'CONVERTIBLE', 'HATCHBACK', 'TRUCK'].map((type) => (
                      <label key={type} className="flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={filters.bodyType.includes(type)}
                          onChange={() => handleCheckboxFilter('bodyType', type)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                        />
                        <span className="ml-2 text-sm text-gray-600 capitalize">
                          {type.toLowerCase()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Year Range</h4>
                  <div className="flex gap-2">
                    <input 
                      type="number"
                      value={filters.minYear}
                      onChange={(e) => handleFilterChange('minYear', e.target.value)}
                      placeholder="Min Year"
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input 
                      type="number"
                      value={filters.maxYear}
                      onChange={(e) => handleFilterChange('maxYear', e.target.value)}
                      placeholder="Max Year"
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Listings Grid */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600">
                {loading ? 'Loading...' : `${listings.length} cars found`}
              </p>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Sort
              </Button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm overflow-hidden animate-pulse">
                    <div className="h-48 bg-gray-200"></div>
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <div 
                    key={listing.id} 
                    className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => router.push(`/listings/${listing.id}`)}
                  >
                    <div className="relative">
                      <Image
                        src={listing.images[0]?.url || '/placeholder-car.jpg'}
                        alt={listing.images[0]?.alt || `${listing.year} ${listing.make} ${listing.model}`}
                        width={400}
                        height={250}
                        className="w-full h-48 object-cover"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          toggleFavorite(listing.id)
                        }}
                        className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                        title={favorites.has(listing.id) ? "Remove from favorites" : "Add to favorites"}
                        aria-label={favorites.has(listing.id) ? "Remove from favorites" : "Add to favorites"}
                      >
                        <Heart 
                          className={`h-5 w-5 ${
                            favorites.has(listing.id) 
                              ? 'text-red-500 fill-current' 
                              : 'text-gray-400'
                          }`} 
                        />
                      </button>
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-semibold text-lg text-gray-900 mb-2">
                        {listing.year} {listing.make} {listing.model}
                      </h3>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <DollarSign className="h-4 w-4 mr-1" />
                          ${listing.price.toLocaleString()}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Car className="h-4 w-4 mr-1" />
                          {listing.mileage.toLocaleString()} miles
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Fuel className="h-4 w-4 mr-1" />
                          {listing.fuelType.toLowerCase()}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-1" />
                          {listing.city}, {listing.state}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Link href={`/listings/${listing.id}`} className="flex-1">
                          <Button className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700">
                            View Details
                          </Button>
                        </Link>
                        <Button variant="outline" size="icon">
                          <Heart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!loading && listings.length === 0 && (
              <div className="text-center py-12">
                <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No cars found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search filters</p>
                <Button onClick={() => {
                  setFilters({
                    make: '',
                    model: '',
                    minPrice: '',
                    maxPrice: '',
                    location: '',
                    fuelType: [],
                    bodyType: [],
                    minYear: '',
                    maxYear: '',
                  })
                  fetchListings()
                }}>
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}