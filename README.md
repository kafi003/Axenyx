# Axenyx - Premium Car Marketplace

**"Strength beneath every drive"** - A modern, premium car marketplace platform with Rivian-inspired UI, focusing on trusted used & certified cars with an EV-first approach.

## 🌟 Features

### For Buyers
- **Browse Premium Listings** - High-quality car listings with detailed specs, photos, and vehicle history
- **Advanced Search & Filters** - Make, model, year, price, mileage, fuel type, EV range, and location filters
- **EV-First Experience** - Special filters for electric vehicles including range and charging information
- **Save & Compare** - Favorite listings and compare vehicles side-by-side
- **Contact & Messaging** - Direct communication with sellers through secure in-app messaging
- **Test Drive Booking** - Schedule appointments directly through the platform

### For Sellers
- **Verified Listings** - KYC-verified sellers with transparent ratings and reviews
- **Inventory Management** - Complete dashboard for managing active, pending, and sold listings
- **Professional Tools** - VIN decode, automated specs, bulk image upload
- **Analytics** - Track listing performance, views, and leads

### Trust & Security
- **Verified Listings** - Every vehicle inspected and verified before listing
- **Secure Payments** - Stripe Connect integration with escrow-like deposit flows
- **Protected Transactions** - Secure deposit handling and marketplace payouts
- **Expert Support** - Dedicated support team for buyers and sellers

## 🚀 Tech Stack

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui + Lucide React icons
- **Database**: PostgreSQL with Prisma ORM (planned)
- **Payments**: Stripe Connect for marketplace transactions (planned)
- **Search**: Algolia for instant search & filtering (planned)
- **Images**: AWS S3 + CloudFront CDN (planned)
- **Maps**: Mapbox for location search (planned)
- **Animations**: Framer Motion

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd axenyx
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Project Structure

```
├── src/
│   ├── app/           # Next.js App Router pages
│   ├── components/    # Reusable UI components
│   │   ├── ui/        # Base UI components (buttons, etc.)
│   │   ├── navbar.tsx
│   │   ├── hero-section.tsx
│   │   ├── search-section.tsx
│   │   ├── featured-listings.tsx
│   │   ├── trust-section.tsx
│   │   └── footer.tsx
│   ├── lib/           # Utilities, database, API clients
│   └── types/         # TypeScript type definitions
├── prisma/            # Database schema and migrations (planned)
├── public/            # Static assets
└── .github/           # GitHub workflows and docs
```

### Key Components

- **HeroSection** - Rivian-inspired hero with search functionality
- **SearchSection** - Advanced filters including EV-specific options
- **FeaturedListings** - Showcase of premium vehicle listings
- **TrustSection** - Trust indicators and platform statistics
- **Navbar** - Navigation with user authentication
- **Footer** - Comprehensive site links and contact information

## 🎨 Design Philosophy

- **Premium Feel** - Clean, modern design inspired by luxury automotive brands
- **EV-First** - Prioritize electric vehicles with specialized filters and information
- **Trust-Focused** - Emphasize verification, security, and transparency
- **Mobile-Responsive** - Seamless experience across all devices
- **Performance** - Fast loading with optimized images and code splitting

## 🔧 Configuration

### Environment Variables (planned)
```env
DATABASE_URL=
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
ALGOLIA_APP_ID=
ALGOLIA_API_KEY=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
MAPBOX_ACCESS_TOKEN=
```

## 🚀 Deployment

The application is optimized for deployment on Vercel:

1. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

2. **Environment Setup**
   - Configure environment variables in Vercel dashboard
   - Set up database connections
   - Configure third-party service integrations

## 📋 Roadmap

### MVP Phase
- [x] Homepage with hero and search
- [x] Featured listings display
- [x] Trust and safety section
- [x] Responsive design
- [ ] User authentication
- [ ] Listing detail pages
- [ ] Basic search functionality

### Phase 2
- [ ] Database integration with Prisma
- [ ] Advanced search with Algolia
- [ ] User dashboards (buyer/seller)
- [ ] Messaging system
- [ ] Payment integration

### Phase 3
- [ ] Test drive booking
- [ ] Vehicle inspection integration
- [ ] Admin dashboard
- [ ] Analytics and reporting
- [ ] Mobile app

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is private and proprietary. All rights reserved.

## 👥 Team

**Created by Ramish Anan Kafi**

For questions or support, please contact: [Your Contact Information]

---

*Built with ❤️ for the future of automotive commerce*
