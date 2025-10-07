"use client"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { Camera, Car, DollarSign, FileText, MapPin, Upload } from "lucide-react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState } from "react"

interface ListingForm {
  // Basic Info
  make: string
  model: string
  year: string
  trim: string
  mileage: string
  
  // Details
  bodyType: string
  fuelType: string
  transmission: string
  drivetrain: string
  exteriorColor: string
  interiorColor: string
  
  // Condition
  condition: string
  hasAccidents: string
  serviceRecords: string
  
  // Pricing
  price: string
  
  // Location
  city: string
  state: string
  zipCode: string
  
  // Description
  description: string
  features: string[]
  
  // Images
  images: File[]
}

export default function SellPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const [form, setForm] = useState<ListingForm>({
    make: '',
    model: '',
    year: '',
    trim: '',
    mileage: '',
    bodyType: '',
    fuelType: '',
    transmission: '',
    drivetrain: '',
    exteriorColor: '',
    interiorColor: '',
    condition: '',
    hasAccidents: '',
    serviceRecords: '',
    price: '',
    city: '',
    state: '',
    zipCode: '',
    description: '',
    features: [],
    images: []
  })

  const handleInputChange = (field: keyof ListingForm, value: string | string[] | File[]) => {
    setForm(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {}
    
    switch (step) {
      case 1: // Basic Info
        if (!form.make) newErrors.make = 'Make is required'
        if (!form.model) newErrors.model = 'Model is required'
        if (!form.year) newErrors.year = 'Year is required'
        if (!form.mileage) newErrors.mileage = 'Mileage is required'
        break
      case 2: // Details & Condition
        if (!form.bodyType) newErrors.bodyType = 'Body type is required'
        if (!form.fuelType) newErrors.fuelType = 'Fuel type is required'
        if (!form.condition) newErrors.condition = 'Condition is required'
        break
      case 3: // Pricing & Location
        if (!form.price) newErrors.price = 'Price is required'
        if (!form.city) newErrors.city = 'City is required'
        if (!form.state) newErrors.state = 'State is required'
        break
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4))
    }
  }

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    if (!session?.user) {
      router.push('/auth/signin')
      return
    }

    if (!validateStep(3)) return

    setLoading(true)
    try {
      // Upload images first
      const imageUrls = []
      for (const image of form.images) {
        const formData = new FormData()
        formData.append('file', image)
        
        const uploadResponse = await fetch('/api/images/upload', {
          method: 'POST',
          body: formData
        })
        
        if (uploadResponse.ok) {
          const { url } = await uploadResponse.json()
          imageUrls.push({ url, alt: `${form.year} ${form.make} ${form.model}` })
        }
      }

      // Create listing
      const listingData = {
        ...form,
        price: parseFloat(form.price) * 100, // Convert to cents
        mileage: parseInt(form.mileage),
        year: parseInt(form.year),
        images: imageUrls,
        status: 'PENDING'
      }

      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(listingData)
      })

      if (response.ok) {
        const { listing } = await response.json()
        router.push(`/dashboard?tab=listings&success=created`)
      } else {
        const error = await response.json()
        setErrors({ submit: error.message || 'Failed to create listing' })
      }
    } catch (error) {
      setErrors({ submit: 'An error occurred. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  const handleFeatureToggle = (feature: string) => {
    const currentFeatures = form.features
    const updatedFeatures = currentFeatures.includes(feature)
      ? currentFeatures.filter(f => f !== feature)
      : [...currentFeatures, feature]
    
    handleInputChange('features', updatedFeatures)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    handleInputChange('images', [...form.images, ...files].slice(0, 10)) // Max 10 images
  }

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Sign In Required</h1>
            <p className="text-xl text-gray-600 mb-8">Please sign in to list your vehicle</p>
            <Button onClick={() => router.push('/auth/signin')} size="lg">
              Sign In to Continue
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Sell Your Car</h1>
          <p className="text-xl text-gray-600">Get the best price for your vehicle with our trusted marketplace</p>
        </div>

        {/* Process Steps */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">1. List Details</h3>
            <p className="text-sm text-gray-600">Enter your car information and upload photos</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">2. Set Price</h3>
            <p className="text-sm text-gray-600">We'll help you price competitively</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">3. Get Offers</h3>
            <p className="text-sm text-gray-600">Receive offers from qualified buyers</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Car className="h-8 w-8 text-orange-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">4. Complete Sale</h3>
            <p className="text-sm text-gray-600">Secure transaction with escrow protection</p>
          </div>
        </div>

        {/* Listing Form */}
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Create Your Listing</h2>
          
          <form className="space-y-6">
            {/* VIN Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                VIN Number (Optional - Auto-fills details)
              </label>
              <div className="flex space-x-2">
                <input 
                  type="text" 
                  placeholder="Enter 17-digit VIN"
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <Button type="button" variant="outline">
                  Decode VIN
                </Button>
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Make</label>
                <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" aria-label="Car make">
                  <option>Select Make</option>
                  <option>Tesla</option>
                  <option>BMW</option>
                  <option>Mercedes-Benz</option>
                  <option>Audi</option>
                  <option>Porsche</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                <input 
                  type="text" 
                  placeholder="e.g., Model S"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" aria-label="Car year">
                  <option>Select Year</option>
                  {Array.from({ length: 25 }, (_, i) => (
                    <option key={i} value={2025 - i}>{2025 - i}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mileage</label>
                <input 
                  type="number" 
                  placeholder="e.g., 25000"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input 
                    type="number" 
                    placeholder="e.g., 45000"
                    className="w-full pl-8 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Enter city and state"
                  className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea 
                rows={4}
                placeholder="Describe your vehicle's condition, features, and any notable details..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              ></textarea>
            </div>

            {/* Photo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Upload photos of your vehicle</p>
                <p className="text-sm text-gray-500 mb-4">Drag and drop or click to browse</p>
                <Button type="button" variant="outline">
                  Choose Photos
                </Button>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-center pt-6">
              <Button type="submit" size="lg" className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 px-12">
                Create Listing
              </Button>
            </div>
          </form>
        </div>

        {/* Benefits */}
        <div className="mt-12 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Why Sell on Axenyx?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Best Prices</h4>
              <p className="text-sm text-gray-600">Our marketplace ensures competitive pricing for your vehicle</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Secure Transactions</h4>
              <p className="text-sm text-gray-600">Escrow protection and verified buyers for peace of mind</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <Camera className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Easy Process</h4>
              <p className="text-sm text-gray-600">Simple listing process with professional photo guidance</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}