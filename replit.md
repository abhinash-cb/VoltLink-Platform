# VoltLink Platform

## Overview

VoltLink is a B2B grid-aware EV charging decision intelligence platform. It serves as a decision intelligence layer that aggregates multi-CPO (Charge Point Operator) charging data, computes charging economics at vehicle and fleet levels, provides grid-aware time-based pricing recommendations, and generates explainable charging decisions.

The platform features a futuristic glassmorphism UI with a dark theme, electric cyan accents, and modern design patterns. It is NOT a charger control system, payment processor, billing engine, or live grid integration - it focuses purely on decision intelligence and analytics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Components**: Shadcn/ui component library (New York style) with Radix UI primitives
- **Animations**: Framer Motion for smooth transitions and micro-interactions
- **Charts**: Recharts for data visualization
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express 5
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints under `/api` prefix
- **Build**: esbuild for production bundling with selective dependency bundling

### Data Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured via DATABASE_URL environment variable)
- **Schema Validation**: Zod for runtime type validation with drizzle-zod integration
- **Schema Location**: Shared schema in `shared/schema.ts` for full-stack type safety

### Project Structure
```
├── client/           # React frontend application
│   ├── src/
│   │   ├── components/   # UI components (shadcn + custom)
│   │   ├── pages/        # Route pages
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # Utilities and query client
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API route definitions
│   ├── storage.ts    # Data access layer interface
│   └── vite.ts       # Vite dev server integration
├── shared/           # Shared types and schemas
│   └── schema.ts     # Zod schemas and TypeScript types
└── migrations/       # Drizzle database migrations
```

### Key Design Patterns
- **Type Safety**: End-to-end TypeScript with shared schemas between frontend and backend
- **Component Architecture**: Compound components for complex UI (GlassCard, GlassTable)
- **Storage Interface**: Abstract IStorage interface for data access, enabling easy swap between implementations
- **Path Aliases**: `@/` for client source, `@shared/` for shared modules

### Development vs Production
- Development: Vite dev server with HMR, integrated with Express
- Production: Static file serving from built assets in `dist/public`

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migration management (`npm run db:push`)

### UI Framework
- **Radix UI**: Accessible primitive components (dialogs, dropdowns, tooltips, etc.)
- **Shadcn/ui**: Pre-styled component collection built on Radix
- **Lucide React**: Icon library

### Session Management
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **express-session**: Session middleware

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay for development
- **@replit/vite-plugin-cartographer**: Development tooling (dev only)
- **@replit/vite-plugin-dev-banner**: Development banner (dev only)

## Recent Changes (January 2026)

### Completed Features
1. **Dashboard Page** - Hero section with animated gradient background, key metrics (fleet size, active sessions, daily costs, credits)
2. **Charging Network Page** - Grid of 20+ charging stations across 3 CPOs (Tata Power EZ Charge, Statiq, ChargeZone), with search/filter by city and CPO
3. **Fleet Economics Page** - Fleet cost analysis with interactive charts, daily spend breakdown, peak vs off-peak spending comparison
4. **Decision Intelligence Page** - AI-powered charging recommendations with "Charge Now vs Wait" comparison, explainable rationale, Live Fleet Status with Map/Grid views, Critical Alerts for low battery vehicles
5. **Energy Credits Page** - ONDC-compatible credit tracking with three credit types (Off-Peak Bonus, Green Energy, Efficiency Bonus)

### New Components (January 2026)
- **VehicleCard** (`client/src/components/ui/vehicle-card.tsx`) - Glassmorphism vehicle card with battery indicator, status badges, and action buttons
- **FleetMap** (`client/src/components/ui/fleet-map.tsx`) - Interactive Leaflet map of India with real map tiles (CartoDB dark), custom vehicle markers, zoom/pan controls, fullscreen toggle, and filter options
- **CriticalAlertsSection** - Shows vehicles with ≤20% battery requiring immediate charging
- Color palette: Electric cyan (#00d4ff), Red (#ff4444), Green (#00ff88), Orange (#f97316)
- All components use Lucide icons (no emoji) and include data-testid attributes for testing

### Map Integration
- **Leaflet.js**: Interactive map library for displaying real India map with dark theme tiles
- Map Features: zoom in/out, pan, fullscreen toggle, vehicle filters (All, Low Battery, Charging)
- Vehicle markers positioned near 10 major Indian cities (Delhi, Mumbai, Bangalore, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad, Jaipur, Lucknow)
- Custom divIcon markers with lightning bolt icons, pulse animation for low battery vehicles

### Data Models (shared/schema.ts)
- Station, Charger, Fleet, Vehicle, ChargingSession, GridPricingWindow, EnergyCredit, Recommendation
- CreditListing, CreditTransaction, MarketplaceStats (ONDC marketplace)

### API Endpoints (server/routes.ts)
- GET /api/dashboard/stats - Dashboard statistics
- GET /api/stations - List all charging stations
- GET /api/fleets - List all fleets
- GET /api/fleets/:id/economics - Fleet economics data with charts
- GET /api/vehicles - List vehicles (optional fleetId filter)
- GET /api/sessions - List charging sessions
- GET /api/grid/pricing-windows - Grid pricing windows
- GET /api/grid/current - Current grid window (peak/off-peak/super-off-peak)
- GET /api/decisions/recommend - Charging recommendations
- GET /api/credits - Energy credits (optional fleetId filter)

### ONDC Marketplace API Endpoints
- GET /api/marketplace/listings - List credit listings (filters: creditType, orderType, status)
- GET /api/marketplace/listings/:id - Get single listing
- POST /api/marketplace/listings - Create new listing
- PATCH /api/marketplace/listings/:id/status - Update listing status
- GET /api/marketplace/transactions - List transactions (optional fleetId filter)
- POST /api/marketplace/transactions - Create new transaction
- GET /api/marketplace/stats - Get marketplace statistics (totalListings, 24h volume, avg price)

### Design System
- Dark theme with glassmorphism effects (backdrop-blur, glass borders)
- Color palette: Electric cyan (#00E5CC), Emerald (#10B981), Purple accents
- Custom components: GlassCard, MetricCard, StationCard, RecommendationCard, GlassTable
- Animations via Framer Motion