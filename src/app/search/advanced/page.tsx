'use client'

import { Footer } from '@/components/footer'
import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { debounce } from 'lodash'
import {
    Calendar,
    Filter,
    Grid3X3,
    Heart,
    List,
    MapPin,
    Search,
    User
} from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

interface Listing {
  id: string
  title: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: string
  transmission: string
  condition: string
  location: string
  city: string
  state: string
  images: Array<{
    id: string
    url: string
    altText: string
  }>
  user: {
    id: string
    name: string
    image?: string
    verified: boolean
  }
  _count: {
    favorites: number
    bookings: number
  }
  createdAt: string
}

interface SearchFilters {
  makes: string[]
  fuelTypes: string[]
  transmissions: string[]
  conditions: string[]
  priceRange: { min: number; max: number }
  yearRange: { min: number; max: number }
}

export default function AdvancedSearchPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [listings, setListings] = useState<Listing[]>([])
  const [filters, setFilters] = useState<SearchFilters | null>(null)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  
  // Search state
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [selectedMake, setSelectedMake] = useState(searchParams.get('make') || '')
  const [selectedModel, setSelectedModel] = useState(searchParams.get('model') || '')
  const [priceRange, setPriceRange] = useState({
    min: parseInt(searchParams.get('minPrice') || '0'),
    max: parseInt(searchParams.get('maxPrice') || '500000')
  })
  const [yearRange, setYearRange] = useState({
    min: parseInt(searchParams.get('minYear') || '2000'),
    max: parseInt(searchParams.get('maxYear') || new Date().getFullYear().toString())
  })
  const [selectedFuelType, setSelectedFuelType] = useState(searchParams.get('fuelType') || '')
  const [selectedTransmission, setSelectedTransmission] = useState(searchParams.get('transmission') || '')
  const [selectedCondition, setSelectedCondition] = useState(searchParams.get('condition') || '')
  const [location, setLocation] = useState(searchParams.get('location') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'relevance')
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'))
  
  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  })

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (params: URLSearchParams) => {
      setLoading(true)
      try {
        const response = await fetch(`/api/search/advanced?${params.toString()}`)
        if (response.ok) {
          const data = await response.json()
          setListings(data.listings)
          setPagination(data.pagination)
          if (!filters) {
            setFilters(data.filters)
          }
        }
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setLoading(false)
      }
    }, 300),
    [filters]
  )

  // Build search parameters
  const buildSearchParams = useCallback(() => {
    const params = new URLSearchParams()
    
    if (searchQuery) params.set('q', searchQuery)
    if (selectedMake) params.set('make', selectedMake)
    if (selectedModel) params.set('model', selectedModel)
    if (priceRange.min > 0) params.set('minPrice', priceRange.min.toString())
    if (priceRange.max < 500000) params.set('maxPrice', priceRange.max.toString())
    if (yearRange.min > 2000) params.set('minYear', yearRange.min.toString())
    if (yearRange.max < new Date().getFullYear()) params.set('maxYear', yearRange.max.toString())
    if (selectedFuelType) params.set('fuelType', selectedFuelType)
    if (selectedTransmission) params.set('transmission', selectedTransmission)
    if (selectedCondition) params.set('condition', selectedCondition)
    if (location) params.set('location', location)
    if (sortBy !== 'relevance') params.set('sortBy', sortBy)
    params.set('page', currentPage.toString())
    
    return params
  }, [
    searchQuery, selectedMake, selectedModel, priceRange, yearRange,
    selectedFuelType, selectedTransmission, selectedCondition, location,
    sortBy, currentPage
  ])

  // Trigger search when parameters change
  useEffect(() => {
    const params = buildSearchParams()
    debouncedSearch(params)
    
    // Update URL without triggering navigation
    const newUrl = `${window.location.pathname}?${params.toString()}`
    window.history.replaceState({}, '', newUrl)
  }, [buildSearchParams, debouncedSearch])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedMake('')
    setSelectedModel('')
    setPriceRange({ min: 0, max: 500000 })
    setYearRange({ min: 2000, max: new Date().getFullYear() })
    setSelectedFuelType('')
    setSelectedTransmission('')
    setSelectedCondition('')
    setLocation('')
    setSortBy('relevance')
    setCurrentPage(1)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Search Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search cars..."
                className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div>
              <select 
                id="make-search-select"
                aria-label="Select vehicle make"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={selectedMake}
                onChange={(e) => setSelectedMake(e.target.value)}
              >
                <option value="">Any Make</option>
                {filters?.makes.map(make => (
                  <option key={make} value={make}>{make}</option>
                ))}
              </select>
            </div>
            
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Enter city or ZIP"
                className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            
            <div className="flex items-end space-x-2">
              <Button 
                onClick={() => setShowFilters(!showFilters)}
                variant="outline" 
                className="flex-1"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear All
                </Button>
              </div>
              
              {/* Price Range */}
              <div className="space-y-4 mb-6">
                <h4 className="font-medium text-gray-700">Price Range</h4>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    className="p-2 border border-gray-300 rounded text-sm"
                    value={priceRange.min || ''}
                    onChange={(e) => setPriceRange(prev => ({ ...prev, min: parseInt(e.target.value) || 0 }))}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    className="p-2 border border-gray-300 rounded text-sm"
                    value={priceRange.max || ''}
                    onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseInt(e.target.value) || 500000 }))}
                  />
                </div>
              </div>

              {/* Year Range */}
              <div className="space-y-4 mb-6">
                <h4 className="font-medium text-gray-700">Year Range</h4>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Min Year"
                    className="p-2 border border-gray-300 rounded text-sm"
                    value={yearRange.min || ''}
                    onChange={(e) => setYearRange(prev => ({ ...prev, min: parseInt(e.target.value) || 2000 }))}
                  />
                  <input
                    type="number"
                    placeholder="Max Year"
                    className="p-2 border border-gray-300 rounded text-sm"
                    value={yearRange.max || ''}
                    onChange={(e) => setYearRange(prev => ({ ...prev, max: parseInt(e.target.value) || new Date().getFullYear() }))}
                  />
                </div>
              </div>
              
              {/* Fuel Type */}
              <div className="space-y-4 mb-6">
                <h4 className="font-medium text-gray-700">Fuel Type</h4>
                <div className="space-y-2">
                  {filters?.fuelTypes.map(type => (
                    <label key={type} className="flex items-center">
                      <input 
                        type="radio" 
                        name="fuelType"
                        className="rounded border-gray-300"
                        checked={selectedFuelType === type}
                        onChange={() => setSelectedFuelType(selectedFuelType === type ? '' : type)}
                      />
                      <span className="ml-2 text-sm text-gray-600">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Transmission */}
              <div className="space-y-4 mb-6">
                <h4 className="font-medium text-gray-700">Transmission</h4>
                <div className="space-y-2">
                  {filters?.transmissions.map(trans => (
                    <label key={trans} className="flex items-center">
                      <input 
                        type="radio" 
                        name="transmission"
                        className="rounded border-gray-300"
                        checked={selectedTransmission === trans}
                        onChange={() => setSelectedTransmission(selectedTransmission === trans ? '' : trans)}
                      />
                      <span className="ml-2 text-sm text-gray-600">{trans}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Condition */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-700">Condition</h4>
                <div className="space-y-2">
                  {filters?.conditions.map(cond => (
                    <label key={cond} className="flex items-center">
                      <input 
                        type="radio" 
                        name="condition"
                        className="rounded border-gray-300"
                        checked={selectedCondition === cond}
                        onChange={() => setSelectedCondition(selectedCondition === cond ? '' : cond)}
                      />
                      <span className="ml-2 text-sm text-gray-600">{cond}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {loading ? 'Searching...' : `${pagination.total.toLocaleString()} cars found`}
                </h2>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                
                <select 
                  aria-label="Sort search results"
                  className="p-2 border border-gray-300 rounded-lg text-sm"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="relevance">Sort by: Relevance</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="year_desc">Year: Newest First</option>
                  <option value="year_asc">Year: Oldest First</option>
                  <option value="mileage_asc">Mileage: Low to High</option>
                  <option value="created_desc">Recently Listed</option>
                </select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="h-48 bg-gray-200 animate-pulse"></div>
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Results Grid */}
            {!loading && (
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" 
                : "space-y-4"
              }>
                {listings.map((listing) => (
                  <Link key={listing.id} href={`/listings/${listing.id}`}>
                    <div className={`bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow ${
                      viewMode === 'list' ? 'flex' : ''
                    }`}>
                      <div className={`relative ${viewMode === 'list' ? 'w-64 h-48' : 'h-48'}`}>
                        {listing.images[0] ? (
                          <img 
                            src={listing.images[0].url} 
                            alt={listing.images[0].altText}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400">No Image</span>
                          </div>
                        )}
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                        >
                          <Heart className="h-4 w-4" />
                        </Button>
                        {listing.user.verified && (
                          <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs">
                            Verified Seller
                          </div>
                        )}
                      </div>
                      
                      <div className="p-4 flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1">{listing.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {listing.year} • {listing.mileage.toLocaleString()} miles • {listing.fuelType}
                        </p>
                        <p className="font-bold text-xl text-gray-900 mb-2">
                          ${listing.price.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600 mb-2">{listing.location}</p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span className="flex items-center">
                              <Heart className="h-3 w-3 mr-1" />
                              {listing._count.favorites}
                            </span>
                            <span className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {listing._count.bookings}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {listing.user.image ? (
                              <img 
                                src={listing.user.image} 
                                alt={listing.user.name || 'Seller'} 
                                className="w-6 h-6 rounded-full"
                              />
                            ) : (
                              <User className="w-6 h-6 text-gray-400" />
                            )}
                            <span className="text-sm text-gray-600">
                              {listing.user.name || 'Private Seller'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* No Results */}
            {!loading && listings.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Search className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No cars found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your search criteria</p>
                <Button onClick={clearFilters}>Clear all filters</Button>
              </div>
            )}

            {/* Pagination */}
            {!loading && listings.length > 0 && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    disabled={!pagination.hasPrev}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  
                  {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                    const page = Math.max(1, currentPage - 2) + i
                    if (page > pagination.totalPages) return null
                    
                    return (
                      <Button
                        key={page}
                        variant={page === currentPage ? 'default' : 'outline'}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    )
                  })}
                  
                  <Button 
                    variant="outline" 
                    disabled={!pagination.hasNext}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}