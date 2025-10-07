<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Axenyx - Premium Car Marketplace

## Project Overview
**Axenyx** ("strength beneath every drive") is a premium car marketplace platform with modern, Rivian-inspired UI. Focus on trusted used & certified cars, EV-first approach with charging/range filters.

## Tech Stack
- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui + Lucide React icons
- **Database**: PostgreSQL with Prisma ORM
- **Payments**: Stripe Connect for marketplace transactions
- **Search**: Algolia for instant search & filtering
- **Images**: AWS S3 + CloudFront CDN
- **Maps**: Mapbox for location search
- **Animations**: Framer Motion

## Key Features
- **Buyer**: Browse listings, advanced search/filters, favorites, messaging, test drive booking
- **Seller**: Listing management, inventory dashboard, KYC onboarding
- **Admin**: Content moderation, user management, analytics
- **Payments**: Secure deposits, escrow flows, marketplace payouts

## Development Guidelines
- Use TypeScript for type safety
- Follow component-based architecture
- Implement responsive design with Tailwind
- Use server components where possible (Next.js App Router)
- Optimize images and implement lazy loading
- Write unit tests for critical flows

## Project Structure
```
├── src/
│   ├── app/           # Next.js App Router pages
│   ├── components/    # Reusable UI components
│   ├── lib/           # Utilities, database, API clients
│   └── types/         # TypeScript type definitions
├── prisma/            # Database schema and migrations
├── public/            # Static assets
└── .github/           # GitHub workflows and docs
```

## Getting Started
1. Install dependencies: `npm install`
2. Set up environment variables (`.env.local`)
3. Initialize database: `npx prisma migrate dev`
4. Run development server: `npm run dev`
5. Access at http://localhost:3000