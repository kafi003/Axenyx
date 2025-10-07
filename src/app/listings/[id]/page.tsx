"use client"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import {
    AlertTriangle,
    Calendar,
    Car,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    Eye,
    Fuel,
    Gauge,
    Heart,
    MapPin,
    MessageCircle,
    Phone,
    Settings,
    Share2,
    Shield,
    Star
} from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface ListingDetail {
  id: string
  title: string
  make: string
  model: string
  year: number
  price: number
  mileage: number
  fuelType: string
  transmission: string
  drivetrain: string
  bodyType: string
  exteriorColor: string
  interiorColor: string
  city: string
  state: string
  description: string
  features: string[]
  images: Array<{ url: string, alt: string }>
  seller: {
    id: string
    name: string
    avatar?: string
    rating: number
    totalReviews: number
    joinedDate: Date | string
    responseTime: string
    verified: boolean
  }
  vehicleHistory: {
    accidents: boolean
    owners: number
    serviceRecords: boolean
    personalUse: boolean
  }
  specifications: {
    engine: string
    horsepower: string
    torque: string
    acceleration: string
    topSpeed: string
    fuelEconomy: string
    range?: string
  }
  createdAt: Date | string
  views: number
  isFavorited?: boolean
}

export default function ListingPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const listingId = params.id as string
  
  const [listing, setListing] = useState<ListingDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isFavorited, setIsFavorited] = useState(false)
  const [showFullDescription, setShowFullDescription] = useState(false)

  // Load listing data
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`/api/listings/${listingId}`)
        if (!response.ok) {
          throw new Error('Failed to fetch listing')
        }
        
        const data = await response.json()
        setListing(data)
        setIsFavorited(data.isFavorited || false)
      } catch (error) {
        console.error('Error fetching listing:', error)
        setError('Failed to load listing details')
        // Fallback to mock data for development
        setListing(mockListing)
      } finally {
        setLoading(false)
      }
    }

    if (listingId) {
      fetchListing()
    }
  }, [listingId])

  // Mock data for demonstration
  const mockListing: ListingDetail = {
    id: '1',
    title: '2023 Tesla Model S Plaid',
    make: 'Tesla',
    model: 'Model S',
    year: 2023,
    price: 89999,
    mileage: 12000,
    fuelType: 'Electric',
    transmission: 'Automatic',
    drivetrain: 'AWD',
    bodyType: 'Sedan',
    exteriorColor: 'Pearl White Multi-Coat',
    interiorColor: 'Black Premium Interior',
    city: 'San Francisco',
    state: 'CA',
    description: `This exceptional 2023 Tesla Model S Plaid represents the pinnacle of electric vehicle performance and luxury. With only 12,000 carefully driven miles, this vehicle has been meticulously maintained and is in pristine condition.

The Model S Plaid features Tesla's most advanced powertrain, delivering incredible acceleration and a seamless driving experience. The interior showcases premium materials throughout, including heated and ventilated seats, a panoramic glass roof, and Tesla's cutting-edge infotainment system.

This vehicle comes with Full Self-Driving capability, Autopilot, and all the latest Tesla features. Recent service completed with all software updates current. Clean title, no accidents, and comprehensive service records available.

Perfect for the discerning buyer who appreciates both luxury and performance. Serious inquiries only.`,
    features: [
      'Full Self-Driving Capability',
      'Autopilot',
      'Premium Interior Package',
      'Enhanced Audio System',
      'Panoramic Glass Roof',
      'Heated Front & Rear Seats',
      'Ventilated Front Seats',
      'Wireless Phone Charging',
      'Premium Connectivity',
      'Over-the-Air Updates'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200', alt: 'Tesla Model S front exterior' },
      { url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1200', alt: 'Tesla Model S side view' },
      { url: 'https://images.unsplash.com/photo-1593941707874-ef25b8b4e92c?w=1200', alt: 'Tesla Model S interior dashboard' },
      { url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=1200', alt: 'Tesla Model S rear view' },
      { url: 'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=1200', alt: 'Tesla Model S interior seats' }
    ],
    seller: {
      id: 'seller1',
      name: 'Michael Rodriguez',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      rating: 4.8,
      totalReviews: 23,
      joinedDate: new Date('2021-03-15'),
      responseTime: 'Within 1 hour',
      verified: true
    },
    vehicleHistory: {
      accidents: false,
      owners: 1,
      serviceRecords: true,
      personalUse: true
    },
    specifications: {
      engine: 'Tri-Motor Electric',
      horsepower: '1,020 hp',
      torque: '1,050 lb-ft',
      acceleration: '0-60 mph in 1.99s',
      topSpeed: '200 mph',
      fuelEconomy: 'N/A',
      range: '396 miles'
    },
    createdAt: new Date('2024-01-15'),
    views: 1247,
    isFavorited: false
  }

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/listings/${listingId}`)
      const data = await response.json()
      
      if (data.success) {
        setListing(data.listing)
        setIsFavorited(data.listing.isFavorited || false)
      } else {
        // Fallback to mock data
        setListing(mockListing)
      }
    } catch (error) {
      console.error('Failed to fetch listing:', error)
      setListing(mockListing)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchListing()
  }, [listingId])

  const toggleFavorite = async () => {
    if (!session?.user) {
      router.push('/auth/signin')
      return
    }

    try {
      const method = isFavorited ? 'DELETE' : 'POST'
      const response = await fetch(`/api/favorites/${listingId}`, {
        method,
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        setIsFavorited(!isFavorited)
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
    }
  }

  const handleContactSeller = () => {
    if (!session?.user) {
      router.push('/auth/signin')
      return
    }
    // Navigate to messages with this seller
    router.push(`/messages?seller=${listing?.seller.id}&listing=${listingId}`)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing?.title,
          text: `Check out this ${listing?.year} ${listing?.make} ${listing?.model}`,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      // You could show a toast here
    }
  }

  const nextImage = () => {
    if (listing) {
      setCurrentImageIndex((prev) => (prev + 1) % listing.images.length)
    }
  }

  const prevImage = () => {
    if (listing) {
      setCurrentImageIndex((prev) => (prev - 1 + listing.images.length) % listing.images.length)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-8">
            <div className="h-96 bg-gray-200 rounded-lg"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6 h-fit">
                <div className="space-y-4">
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                  <div className="h-12 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <AlertTriangle className="h-16 w-16 text-red-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Error Loading Listing</h1>
            <p className="text-gray-600 mb-8">{error}</p>
            <div className="space-x-4">
              <Button onClick={() => window.location.reload()}>
                Try Again
              </Button>
              <Link href="/search">
                <Button variant="outline">Browse Other Listings</Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Listing Not Found</h1>
            <p className="text-gray-600 mb-8">The listing you're looking for doesn't exist or has been removed.</p>
            <Link href="/search">
              <Button>Browse Other Listings</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link href="/" className="hover:text-gray-900">Home</Link>
          <span>/</span>
          <Link href="/search" className="hover:text-gray-900">Browse Cars</Link>
          <span>/</span>
          <span className="text-gray-900">{listing.year} {listing.make} {listing.model}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative">
                <Image
                  src={listing.images[currentImageIndex]?.url}
                  alt={listing.images[currentImageIndex]?.alt}
                  width={800}
                  height={500}
                  className="w-full h-96 object-cover"
                />
                {listing.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      title="Previous image"
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={nextImage}
                      title="Next image"
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                  {listing.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      title={`View image ${index + 1}`}
                      className={`w-2 h-2 rounded-full transition-colors ${
                        index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
              
              {/* Thumbnail strip */}
              <div className="p-4 grid grid-cols-5 gap-2">
                {listing.images.slice(0, 5).map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    title={`View ${image.alt}`}
                    className={`relative rounded-lg overflow-hidden ${
                      index === currentImageIndex ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt}
                      width={120}
                      height={80}
                      className="w-full h-16 object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Vehicle Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {listing.city}, {listing.state}
                    </div>
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {listing.views.toLocaleString()} views
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      Listed {new Date(listing.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={toggleFavorite}
                    className={isFavorited ? 'text-red-500 border-red-200' : ''}
                  >
                    <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
                  </Button>
                  <Button variant="outline" size="icon" onClick={handleShare}>
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Key Specs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Calendar className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-xl font-semibold text-gray-900">{listing.year}</div>
                  <div className="text-sm text-gray-600">Year</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Gauge className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-xl font-semibold text-gray-900">{listing.mileage.toLocaleString()}</div>
                  <div className="text-sm text-gray-600">Miles</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Fuel className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-xl font-semibold text-gray-900">{listing.fuelType}</div>
                  <div className="text-sm text-gray-600">Fuel Type</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Settings className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                  <div className="text-xl font-semibold text-gray-900">{listing.transmission}</div>
                  <div className="text-sm text-gray-600">Transmission</div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Description</h3>
                <div className="text-gray-700 leading-relaxed">
                  {showFullDescription ? (
                    <p className="whitespace-pre-line">{listing.description}</p>
                  ) : (
                    <p>{listing.description.substring(0, 300)}...</p>
                  )}
                  <button
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="text-blue-600 hover:text-blue-700 font-medium mt-2"
                  >
                    {showFullDescription ? 'Show Less' : 'Read More'}
                  </button>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Features & Options</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {listing.features.map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Specifications */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Make:</span>
                    <span className="font-medium">{listing.make}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Model:</span>
                    <span className="font-medium">{listing.model}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Body Type:</span>
                    <span className="font-medium">{listing.bodyType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Drivetrain:</span>
                    <span className="font-medium">{listing.drivetrain}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Exterior Color:</span>
                    <span className="font-medium">{listing.exteriorColor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Interior Color:</span>
                    <span className="font-medium">{listing.interiorColor}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Engine:</span>
                    <span className="font-medium">{listing.specifications.engine}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Horsepower:</span>
                    <span className="font-medium">{listing.specifications.horsepower}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Torque:</span>
                    <span className="font-medium">{listing.specifications.torque}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">0-60 mph:</span>
                    <span className="font-medium">{listing.specifications.acceleration}</span>
                  </div>
                  {listing.specifications.range && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Range:</span>
                      <span className="font-medium">{listing.specifications.range}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Top Speed:</span>
                    <span className="font-medium">{listing.specifications.topSpeed}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Vehicle History */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Vehicle History</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className={`text-2xl font-bold ${listing.vehicleHistory.accidents ? 'text-red-600' : 'text-green-600'}`}>
                    {listing.vehicleHistory.accidents ? 'Yes' : 'No'}
                  </div>
                  <div className="text-sm text-gray-600">Accidents</div>
                  {listing.vehicleHistory.accidents ? (
                    <AlertTriangle className="h-4 w-4 text-red-500 mx-auto mt-1" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-500 mx-auto mt-1" />
                  )}
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">{listing.vehicleHistory.owners}</div>
                  <div className="text-sm text-gray-600">Previous Owners</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className={`text-xl font-bold ${listing.vehicleHistory.serviceRecords ? 'text-green-600' : 'text-red-600'}`}>
                    {listing.vehicleHistory.serviceRecords ? 'Available' : 'Not Available'}
                  </div>
                  <div className="text-sm text-gray-600">Service Records</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className={`text-xl font-bold ${listing.vehicleHistory.personalUse ? 'text-green-600' : 'text-yellow-600'}`}>
                    {listing.vehicleHistory.personalUse ? 'Personal' : 'Commercial'}
                  </div>
                  <div className="text-sm text-gray-600">Usage Type</div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price & Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  ${listing.price.toLocaleString()}
                </div>
                <div className="text-gray-600">Listed Price</div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={handleContactSeller}
                  className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
                  size="lg"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Contact Seller
                </Button>
                <Button variant="outline" size="lg" className="w-full">
                  <Phone className="h-4 w-4 mr-2" />
                  Call Seller
                </Button>
                <Button variant="outline" size="lg" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Test Drive
                </Button>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-center text-sm text-gray-600">
                  <Shield className="h-4 w-4 mr-2" />
                  Secure transaction with escrow protection
                </div>
              </div>
            </div>

            {/* Seller Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Seller Information</h3>
              <div className="flex items-center space-x-3 mb-4">
                <Image
                  src={listing.seller.avatar || '/default-avatar.png'}
                  alt={listing.seller.name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="flex items-center">
                    <h4 className="font-semibold text-gray-900">{listing.seller.name}</h4>
                    {listing.seller.verified && (
                      <CheckCircle className="h-4 w-4 text-blue-500 ml-1" />
                    )}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Star className="h-3 w-3 text-yellow-500 mr-1" />
                    {listing.seller.rating} ({listing.seller.totalReviews} reviews)
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Member since:</span>
                  <span>{new Date(listing.seller.joinedDate).getFullYear()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Response time:</span>
                  <span>{listing.seller.responseTime}</span>
                </div>
                <div className="flex justify-between">
                  <span>Identity verified:</span>
                  <span className={listing.seller.verified ? 'text-green-600' : 'text-red-600'}>
                    {listing.seller.verified ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            {/* Similar Listings */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Similar Listings</h3>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex space-x-3">
                    <Image
                      src={`https://images.unsplash.com/photo-${1560958089 + i}-b8a1929cea89?w=150`}
                      alt="Similar car"
                      width={80}
                      height={60}
                      className="w-20 h-15 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h5 className="font-medium text-gray-900 text-sm">
                        2022 Tesla Model S
                      </h5>
                      <p className="text-sm text-gray-600">15,000 miles</p>
                      <p className="text-sm font-semibold text-gray-900">$82,500</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/search?make=Tesla&model=Model S" className="block mt-4">
                <Button variant="outline" size="sm" className="w-full">
                  View More Similar
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  )
}