import { Award, Clock, Shield, Users } from "lucide-react"

const trustFeatures = [
  {
    icon: Shield,
    title: "Verified Listings",
    description: "Every vehicle is inspected and verified before listing. VIN reports and history included."
  },
  {
    icon: Award,
    title: "Certified Dealers",
    description: "KYC-verified dealers and trusted private sellers with transparent ratings and reviews."
  },
  {
    icon: Clock,
    title: "Secure Transactions", 
    description: "Protected payments with escrow service. Deposits held safely until transaction completion."
  },
  {
    icon: Users,
    title: "Expert Support",
    description: "Dedicated support team to guide you through every step of your car buying journey."
  }
]

export function TrustSection() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose Axenyx?
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Built on trust, transparency, and the future of sustainable transportation
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {trustFeatures.map((feature, index) => (
            <div key={index} className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <feature.icon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
        
        {/* Stats */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">12,453</div>
              <div className="text-gray-600">Verified Listings</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">98.5%</div>
              <div className="text-gray-600">Customer Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">2,847</div>
              <div className="text-gray-600">Trusted Dealers</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-orange-600 mb-2">$2.4M</div>
              <div className="text-gray-600">Transactions Protected</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}