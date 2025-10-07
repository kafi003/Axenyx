// Mock database of comprehensive car listings
export interface MockListing {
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
    joinedDate: Date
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
  createdAt: Date
  views: number
  isFavorited?: boolean
  featured?: boolean
}

export const mockListings: MockListing[] = [
  {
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
      fuelEconomy: '348 miles EPA range',
      range: '348 miles'
    },
    createdAt: new Date('2024-01-15'),
    views: 1247,
    featured: true
  },
  {
    id: '2',
    title: '2024 Porsche 911 Turbo S',
    make: 'Porsche',
    model: '911',
    year: 2024,
    price: 199999,
    mileage: 3500,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    drivetrain: 'AWD',
    bodyType: 'Coupe',
    exteriorColor: 'Racing Yellow',
    interiorColor: 'Black Leather',
    city: 'Los Angeles',
    state: 'CA',
    description: `Pristine 2024 Porsche 911 Turbo S in stunning Racing Yellow. This extraordinary sports car combines legendary Porsche performance with cutting-edge technology and luxurious comfort.

Equipped with the legendary twin-turbocharged flat-six engine, this 911 Turbo S delivers breathtaking acceleration and precise handling that only Porsche can provide. The interior features premium leather appointments, carbon fiber accents, and the latest PCM infotainment system.

This vehicle has been garage-kept and driven only on weekends. Complete service records available, extended warranty included. Perfect for the enthusiast who demands the ultimate in performance and prestige.`,
    features: [
      'Sport Chrono Package',
      'Porsche Active Suspension Management',
      'Porsche Communication Management',
      'Bose Premium Audio',
      'Sport Exhaust System',
      'Adaptive Cruise Control',
      'Lane Keep Assist',
      'Carbon Fiber Interior Package',
      'Heated & Ventilated Seats',
      'Panoramic Sunroof'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200', alt: 'Porsche 911 front view' },
      { url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200', alt: 'Porsche 911 side profile' },
      { url: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=1200', alt: 'Porsche 911 interior' },
      { url: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=1200', alt: 'Porsche 911 rear view' }
    ],
    seller: {
      id: 'seller2',
      name: 'Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150',
      rating: 4.9,
      totalReviews: 31,
      joinedDate: new Date('2020-08-20'),
      responseTime: 'Within 30 minutes',
      verified: true
    },
    vehicleHistory: {
      accidents: false,
      owners: 1,
      serviceRecords: true,
      personalUse: true
    },
    specifications: {
      engine: '3.8L Twin-Turbo Flat-6',
      horsepower: '640 hp',
      torque: '590 lb-ft',
      acceleration: '0-60 mph in 2.6s',
      topSpeed: '205 mph',
      fuelEconomy: '18/24 mpg',
    },
    createdAt: new Date('2024-01-20'),
    views: 2156,
    featured: true
  },
  {
    id: '3',
    title: '2023 BMW M3 Competition',
    make: 'BMW',
    model: 'M3',
    year: 2023,
    price: 79999,
    mileage: 8500,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    drivetrain: 'RWD',
    bodyType: 'Sedan',
    exteriorColor: 'Alpine White',
    interiorColor: 'Black Merino Leather',
    city: 'Miami',
    state: 'FL',
    description: `Outstanding 2023 BMW M3 Competition in pristine Alpine White. This high-performance sedan represents the perfect balance of luxury and track-ready performance.

The heart of this M3 is the twin-turbocharged inline-6 engine paired with BMW's advanced M xDrive system. The interior features premium Merino leather, carbon fiber trim, and the latest iDrive infotainment system with BMW's most advanced driver assistance features.

Meticulously maintained with all service records. This vehicle has never seen track use and has been garage-kept since new. Extended warranty and maintenance package included.`,
    features: [
      'M xDrive All-Wheel Drive',
      'M Adaptive Suspension',
      'Carbon Fiber Roof',
      'Harman Kardon Audio',
      'M Sport Exhaust',
      'BMW Live Cockpit Professional',
      'Driving Assistant Professional',
      'M Carbon Ceramic Brakes',
      'Heated & Ventilated M Sport Seats',
      'Gesture Control'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200', alt: 'BMW M3 front exterior' },
      { url: 'https://images.unsplash.com/photo-1617886903355-9354bb57751f?w=1200', alt: 'BMW M3 side view' },
      { url: 'https://images.unsplash.com/photo-1606152421802-db97b6c3c3a7?w=1200', alt: 'BMW M3 interior' },
      { url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200', alt: 'BMW M3 rear view' }
    ],
    seller: {
      id: 'seller3',
      name: 'David Wilson',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      rating: 4.7,
      totalReviews: 18,
      joinedDate: new Date('2021-11-10'),
      responseTime: 'Within 2 hours',
      verified: true
    },
    vehicleHistory: {
      accidents: false,
      owners: 1,
      serviceRecords: true,
      personalUse: true
    },
    specifications: {
      engine: '3.0L Twin-Turbo Inline-6',
      horsepower: '503 hp',
      torque: '479 lb-ft',
      acceleration: '0-60 mph in 3.8s',
      topSpeed: '180 mph',
      fuelEconomy: '16/23 mpg',
    },
    createdAt: new Date('2024-01-10'),
    views: 987,
    featured: true
  },
  {
    id: '4',
    title: '2023 Audi RS6 Avant',
    make: 'Audi',
    model: 'RS6',
    year: 2023,
    price: 119999,
    mileage: 6200,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    drivetrain: 'AWD',
    bodyType: 'Wagon',
    exteriorColor: 'Nardo Gray',
    interiorColor: 'Black Valcona Leather',
    city: 'Seattle',
    state: 'WA',
    description: `Exceptional 2023 Audi RS6 Avant in sophisticated Nardo Gray. This high-performance wagon represents the ultimate combination of practicality, luxury, and supercar-level performance.

Powered by Audi's twin-turbocharged V8 engine and featuring quattro all-wheel drive, this RS6 Avant delivers incredible acceleration while maintaining the versatility of a luxury wagon.

The interior showcases Audi's finest materials including Valcona leather, carbon fiber accents, and the Virtual Cockpit Plus. This vehicle includes every available option and has been maintained to the highest standards.`,
    features: [
      'quattro All-Wheel Drive',
      'RS Adaptive Air Suspension',
      'Sport Differential',
      'Bang & Olufsen 3D Audio',
      'RS Sport Exhaust',
      'Virtual Cockpit Plus',
      'Matrix LED Headlights',
      'Carbon Fiber Exterior Package',
      'Massage Function Front Seats',
      'Panoramic Sunroof'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200', alt: 'Audi RS6 front view' },
      { url: 'https://images.unsplash.com/photo-1614200187524-dc4b892acf16?w=1200', alt: 'Audi RS6 side profile' },
      { url: 'https://images.unsplash.com/photo-1606152421802-db97b6c3c3a7?w=1200', alt: 'Audi RS6 interior' },
      { url: 'https://images.unsplash.com/photo-1617886903355-9354bb57751f?w=1200', alt: 'Audi RS6 rear view' }
    ],
    seller: {
      id: 'seller4',
      name: 'Jennifer Kim',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      rating: 4.9,
      totalReviews: 27,
      joinedDate: new Date('2020-06-15'),
      responseTime: 'Within 45 minutes',
      verified: true
    },
    vehicleHistory: {
      accidents: false,
      owners: 1,
      serviceRecords: true,
      personalUse: true
    },
    specifications: {
      engine: '4.0L Twin-Turbo V8',
      horsepower: '591 hp',
      torque: '590 lb-ft',
      acceleration: '0-60 mph in 3.5s',
      topSpeed: '174 mph',
      fuelEconomy: '17/24 mpg',
    },
    createdAt: new Date('2024-01-12'),
    views: 1456,
    featured: true
  },
  {
    id: '5',
    title: '2022 McLaren 720S Spider',
    make: 'McLaren',
    model: '720S',
    year: 2022,
    price: 299999,
    mileage: 4800,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    drivetrain: 'RWD',
    bodyType: 'Convertible',
    exteriorColor: 'Volcano Orange',
    interiorColor: 'Carbon Black Alcantara',
    city: 'Dallas',
    state: 'TX',
    description: `Stunning 2022 McLaren 720S Spider in rare Volcano Orange. This exotic supercar represents the pinnacle of British engineering and performance, combining breathtaking acceleration with elegant convertible luxury.

The 720S Spider features McLaren's advanced carbon fiber monocoque construction, active aerodynamics, and the legendary twin-turbocharged V8 engine. The retractable hardtop transforms this supercar from coupe to convertible in just 11 seconds.

This pristine example has been meticulously maintained and comes with complete service records. McLaren warranty and care package included. Serious collectors only.`,
    features: [
      'Retractable Hard Top',
      'McLaren Track Telemetry',
      'Adaptive Dampers',
      'Bowers & Wilkins Audio',
      'Active Rear Wing',
      'McLaren Connect',
      'Launch Control',
      'Carbon Fiber Interior',
      'Heated Sports Seats',
      'Nose Lift System'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200', alt: 'McLaren 720S front view' },
      { url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200', alt: 'McLaren 720S side profile' },
      { url: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=1200', alt: 'McLaren 720S interior' },
      { url: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=1200', alt: 'McLaren 720S rear view' }
    ],
    seller: {
      id: 'seller5',
      name: 'Robert Martinez',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
      rating: 5.0,
      totalReviews: 12,
      joinedDate: new Date('2021-09-08'),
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
      engine: '4.0L Twin-Turbo V8',
      horsepower: '710 hp',
      torque: '568 lb-ft',
      acceleration: '0-60 mph in 2.8s',
      topSpeed: '212 mph',
      fuelEconomy: '15/22 mpg',
    },
    createdAt: new Date('2024-01-08'),
    views: 3247,
    featured: true
  },
  {
    id: '6',
    title: '2023 Mercedes-AMG GT 63 S',
    make: 'Mercedes-Benz',
    model: 'AMG GT',
    year: 2023,
    price: 159999,
    mileage: 5400,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    drivetrain: 'AWD',
    bodyType: 'Coupe',
    exteriorColor: 'Magnetite Black Metallic',
    interiorColor: 'Red Nappa Leather',
    city: 'New York',
    state: 'NY',
    description: `Magnificent 2023 Mercedes-AMG GT 63 S in Magnetite Black Metallic. This four-door coupe represents the perfect fusion of AMG performance and Mercedes luxury, delivering supercar acceleration with grand touring comfort.

The hand-built AMG V8 biturbo engine paired with AMG Performance 4MATIC+ all-wheel drive provides incredible traction and performance in all conditions. The stunning Red Nappa leather interior creates an atmosphere of pure luxury.

This vehicle has been garage-kept and driven only on special occasions. Complete AMG service records and extended warranty included. A true collector's piece for the discerning enthusiast.`,
    features: [
      'AMG Performance 4MATIC+',
      'AMG Ride Control+ Suspension',
      'AMG Track Pace',
      'Burmester High-End 3D Audio',
      'AMG Performance Exhaust',
      'MBUX Infotainment',
      'AMG Night Package',
      'Carbon Fiber Trim',
      'Massage Function Seats',
      'Panoramic Sliding Sunroof'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200', alt: 'Mercedes-AMG GT front view' },
      { url: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=1200', alt: 'Mercedes-AMG GT side profile' },
      { url: 'https://images.unsplash.com/photo-1606152421802-db97b6c3c3a7?w=1200', alt: 'Mercedes-AMG GT interior' },
      { url: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200', alt: 'Mercedes-AMG GT rear view' }
    ],
    seller: {
      id: 'seller6',
      name: 'Alexandra Thompson',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
      rating: 4.8,
      totalReviews: 34,
      joinedDate: new Date('2020-04-22'),
      responseTime: 'Within 20 minutes',
      verified: true
    },
    vehicleHistory: {
      accidents: false,
      owners: 1,
      serviceRecords: true,
      personalUse: true
    },
    specifications: {
      engine: '4.0L AMG V8 Biturbo',
      horsepower: '630 hp',
      torque: '664 lb-ft',
      acceleration: '0-60 mph in 3.1s',
      topSpeed: '195 mph',
      fuelEconomy: '15/21 mpg',
    },
    createdAt: new Date('2024-01-05'),
    views: 1876,
    featured: true
  },
  // Additional non-featured listings for variety
  {
    id: '7',
    title: '2021 Toyota Prius Prime',
    make: 'Toyota',
    model: 'Prius',
    year: 2021,
    price: 24999,
    mileage: 32000,
    fuelType: 'Hybrid',
    transmission: 'CVT',
    drivetrain: 'FWD',
    bodyType: 'Hatchback',
    exteriorColor: 'Super White',
    interiorColor: 'Black Fabric',
    city: 'Portland',
    state: 'OR',
    description: `Excellent 2021 Toyota Prius Prime in Super White. This plug-in hybrid offers exceptional fuel economy and environmental friendliness without compromising on comfort or reliability.

Features the latest Toyota Safety Sense 2.0 and an efficient hybrid powertrain that delivers over 100 MPGe. The interior provides surprising space and comfort with modern technology features.

One owner vehicle with complete service records. Perfect for the eco-conscious driver who values efficiency and reliability.`,
    features: [
      'Toyota Safety Sense 2.0',
      'Plug-in Hybrid System',
      'Wireless Phone Charging',
      'JBL Premium Audio',
      'Smart Key System',
      'Automatic Climate Control',
      'LED Headlights',
      'Fabric Seats',
      'Backup Camera',
      '11.6" Touchscreen'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1562800634-f8c048d17bfc?w=1200', alt: 'Toyota Prius front view' },
      { url: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200', alt: 'Toyota Prius side view' },
      { url: 'https://images.unsplash.com/photo-1606152421802-db97b6c3c3a7?w=1200', alt: 'Toyota Prius interior' }
    ],
    seller: {
      id: 'seller7',
      name: 'Mark Johnson',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      rating: 4.6,
      totalReviews: 15,
      joinedDate: new Date('2022-01-15'),
      responseTime: 'Within 3 hours',
      verified: true
    },
    vehicleHistory: {
      accidents: false,
      owners: 1,
      serviceRecords: true,
      personalUse: true
    },
    specifications: {
      engine: '1.8L Hybrid I4',
      horsepower: '121 hp',
      torque: '105 lb-ft',
      acceleration: '0-60 mph in 9.8s',
      topSpeed: '112 mph',
      fuelEconomy: '114 MPGe',
    },
    createdAt: new Date('2024-01-25'),
    views: 543,
    featured: false
  },
  {
    id: '8',
    title: '2022 Ford F-150 Lightning',
    make: 'Ford',
    model: 'F-150',
    year: 2022,
    price: 67999,
    mileage: 18500,
    fuelType: 'Electric',
    transmission: 'Automatic',
    drivetrain: 'AWD',
    bodyType: 'Truck',
    exteriorColor: 'Antimatter Blue',
    interiorColor: 'Black ActiveX',
    city: 'Austin',
    state: 'TX',
    description: `Outstanding 2022 Ford F-150 Lightning in Antimatter Blue. This revolutionary electric truck combines the capability of America's best-selling truck with zero-emission electric power.

The dual-motor setup provides impressive towing capacity and all-weather confidence. Features include Ford's Pro Power Onboard system, allowing you to power your home or jobsite with the truck's battery.

Well-maintained with all service records. Extended warranty and charging equipment included. Perfect for the modern truck owner who values both capability and sustainability.`,
    features: [
      'Dual Motor All-Wheel Drive',
      'Pro Power Onboard 9.6kW',
      'Ford Co-Pilot360 2.0',
      'B&O Sound System',
      'Pro Trailer Backup Assist',
      'Intelligent Range',
      '15.5" SYNC 4A Display',
      'Zone Lighting',
      'Power Running Boards',
      'Tailgate Work Surface'
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200', alt: 'Ford F-150 Lightning front view' },
      { url: 'https://images.unsplash.com/photo-1562800634-f8c048d17bfc?w=1200', alt: 'Ford F-150 Lightning side view' },
      { url: 'https://images.unsplash.com/photo-1606152421802-db97b6c3c3a7?w=1200', alt: 'Ford F-150 Lightning interior' }
    ],
    seller: {
      id: 'seller8',
      name: 'Lisa Garcia',
      avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150',
      rating: 4.7,
      totalReviews: 22,
      joinedDate: new Date('2021-07-12'),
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
      engine: 'Dual Electric Motors',
      horsepower: '563 hp',
      torque: '775 lb-ft',
      acceleration: '0-60 mph in 4.0s',
      topSpeed: '110 mph',
      fuelEconomy: '320 mile range',
      range: '320 miles'
    },
    createdAt: new Date('2024-01-18'),
    views: 892,
    featured: false
  }
]

export const getFeaturedListings = () => mockListings.filter(listing => listing.featured)
export const getListingById = (id: string) => mockListings.find(listing => listing.id === id)
export const getAllListings = () => mockListings