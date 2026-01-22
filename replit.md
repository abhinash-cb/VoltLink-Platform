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