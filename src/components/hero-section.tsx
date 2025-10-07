"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, PlayCircle, Search } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export function HeroSection() {
  const router = useRouter()
  const [searchForm, setSearchForm] = useState({
    make: '',
    model: '',
    priceRange: '',
    location: ''
  })

  const handleSearch = () => {
    const params = new URLSearchParams()
    
    if (searchForm.make) params.append('make', searchForm.make)
    if (searchForm.model) params.append('model', searchForm.model)
    if (searchForm.location) params.append('location', searchForm.location)
    
    // Handle price range
    if (searchForm.priceRange) {
      const priceRanges: Record<string, { min?: string; max?: string }> = {
        'under-25k': { max: '25000' },
        '25k-50k': { min: '25000', max: '50000' },
        '50k-100k': { min: '50000', max: '100000' },
        'over-100k': { min: '100000' }
      }
      
      const range = priceRanges[searchForm.priceRange]
      if (range) {
        if (range.min) params.append('minPrice', range.min)
        if (range.max) params.append('maxPrice', range.max)
      }
    }
    
    router.push(`/search?${params.toString()}`)
  }

  const handleFormChange = (field: string, value: string) => {
    setSearchForm(prev => ({ ...prev, [field]: value }))
  }
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
          {/* Real hero car image */}
          <div className="absolute inset-0 opacity-30 bg-cover bg-center bg-no-repeat hero-bg"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-green-900/40"></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="space-y-8">
          <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
            Strength Beneath
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
              Every Drive
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Discover premium used and certified vehicles with our EV-first marketplace. 
            Trusted sellers, verified listings, and seamless transactions.
          </p>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl p-6 shadow-2xl">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor="hero-make-select">Make</label>
                  <select 
                    id="hero-make-select" 
                    value={searchForm.make}
                    onChange={(e) => handleFormChange('make', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700" htmlFor="hero-model-input">Model</label>
                  <input 
                    id="hero-model-input" 
                    type="text"
                    value={searchForm.model}
                    onChange={(e) => handleFormChange('model', e.target.value)}
                    placeholder="Any Model"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700" htmlFor="hero-price-select">Price Range</label>
                  <select 
                    id="hero-price-select" 
                    value={searchForm.priceRange}
                    onChange={(e) => handleFormChange('priceRange', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Any Price</option>
                    <option value="under-25k">Under $25,000</option>
                    <option value="25k-50k">$25,000 - $50,000</option>
                    <option value="50k-100k">$50,000 - $100,000</option>
                    <option value="over-100k">Over $100,000</option>
                  </select>
                </div>
                
                <div className="flex items-end">
                  <Button 
                    onClick={handleSearch}
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white font-semibold"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    Search Cars
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
            <Link href="/search">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 px-8 py-4 text-lg">
                Browse All Cars
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </Link>
            
            <Link href="/about">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 text-lg">
                <PlayCircle className="h-5 w-5 mr-2" />
                Watch Demo
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
        </div>
      </div>
    </section>
  )
}