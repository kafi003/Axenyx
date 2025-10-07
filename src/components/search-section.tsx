import { Button } from "@/components/ui/button"
import { Battery, Filter, Fuel, MapPin, Search } from "lucide-react"

export function SearchSection() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Find Your Perfect Vehicle
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Advanced search with EV-specific filters, range calculations, and trusted seller verification
          </p>
        </div>
        
        {/* Search Filters */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium text-gray-700">
                <Fuel className="h-4 w-4 mr-2" />
                Fuel Type
              </label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Select fuel type"
              >
                <option>All Types</option>
                <option>Electric (EV)</option>
                <option>Hybrid</option>
                <option>Gasoline</option>
                <option>Diesel</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium text-gray-700">
                <Battery className="h-4 w-4 mr-2" />
                EV Range
              </label>
              <select 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Select EV range"
              >
                <option>Any Range</option>
                <option>200+ miles</option>
                <option>300+ miles</option>
                <option>400+ miles</option>
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center text-sm font-medium text-gray-700">
                <MapPin className="h-4 w-4 mr-2" />
                Location
              </label>
              <input 
                type="text" 
                placeholder="Enter ZIP code"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Enter location"
              />
            </div>
            
            <div className="flex items-end">
              <Button className="w-full h-12 bg-blue-600 hover:bg-blue-700">
                <Search className="h-5 w-5 mr-2" />
                Search
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <Button variant="outline" className="flex items-center">
              <Filter className="h-4 w-4 mr-2" />
              Advanced Filters
            </Button>
            <p className="text-sm text-gray-500">12,453 vehicles available</p>
          </div>
        </div>
      </div>
    </section>
  )
}