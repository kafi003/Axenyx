import { FeaturedListings } from "@/components/featured-listings"
import { Footer } from "@/components/footer"
import { HeroSection } from "@/components/hero-section"
import { Navbar } from "@/components/navbar"
import { SearchSection } from "@/components/search-section"
import { TrustSection } from "@/components/trust-section"

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <SearchSection />
      <FeaturedListings />
      <TrustSection />
      <Footer />
    </div>
  )
}
