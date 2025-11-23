# School Bus Tracking Application

## Overview

SafeBus is a real-time school bus tracking application designed for three primary user roles: administrators, parents, and drivers. The system provides live location tracking, route management, speed monitoring, and proximity-based notifications to ensure student safety and transparent communication between schools and families.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server.

**Routing**: Wouter for client-side routing, providing a lightweight alternative to React Router with four main routes:
- Home landing page (`/`)
- Admin dashboard (`/admin`)
- Parent view (`/parent`)
- Driver interface (`/driver`)

**State Management**: TanStack Query (React Query) for server state management with aggressive caching strategies. Query client configured with:
- No automatic refetching on window focus
- Infinite stale time by default
- Custom query functions for API requests with credential handling

**UI Component Library**: Shadcn/ui components built on Radix UI primitives, providing accessible and customizable components following the "New York" style variant. Uses Tailwind CSS for styling with a custom design system based on Material Design principles with Apple HIG influences.

**Design System**: 
- Typography: Inter font family via Google Fonts CDN
- Color system: HSL-based with CSS variables for theming
- Spacing: Tailwind's spacing scale (2, 4, 6, 8 units)
- Component patterns prioritize safety-first clarity and data-heavy information display

**Real-time Communication**: WebSocket integration for live bus location updates with automatic query invalidation on location changes.

**Map Integration**: Leaflet library for interactive maps displaying:
- Bus locations with custom markers
- Route polylines with stop indicators
- Parent location markers (when shared)
- Custom controls and legend overlays

### Backend Architecture

**Runtime**: Node.js with Express.js framework using ES modules.

**API Design**: RESTful API with WebSocket server for real-time updates. Key endpoints include:
- Bus management (`/api/buses`)
- Route and stop management (`/api/routes`, `/api/stops`)
- Driver management (`/api/drivers`)
- Parent management (`/api/parents`)
- Student management (`/api/students`)
- Attendance tracking (`/api/attendance`)
- Bus location tracking (`/api/bus-locations`)
- Notifications (`/api/notifications`)

**WebSocket Server**: Integrated with HTTP server for broadcasting location updates to connected clients.

**Development Server**: Custom Vite integration in middleware mode for HMR (Hot Module Replacement) during development, with production static file serving.

**Data Validation**: Zod schemas derived from Drizzle ORM schema definitions for runtime validation of API requests.

### Data Storage

**Database**: PostgreSQL via Neon serverless driver (`@neondatabase/serverless`).

**ORM**: Drizzle ORM for type-safe database queries and schema management.

**Schema Design**:
- `buses` - Bus fleet information with route and driver assignments
- `routes` - Route definitions with names and colors
- `stops` - Stop locations with coordinates and scheduled times
- `drivers` - Driver profiles with licensing and contact information
- `parents` - Parent accounts with student and bus assignments
- `students` - Student profiles with grade, parent links, bus/stop assignments, photos, emergency contacts
- `attendance` - Daily check-in/out records with timestamps, stop locations, status (pending/checked_in/checked_out/absent)
- `bus_locations` - Real-time GPS location data with speed and heading from driver devices
- `notifications` - Push notifications with priority levels

**Session Management**: PostgreSQL-backed session store using `connect-pg-simple`.

**Migration Strategy**: Drizzle Kit for schema migrations with declarative schema in TypeScript.

### Authentication & Authorization

The application uses session-based authentication with different access levels for admin, parent, and driver roles. Session data stored in PostgreSQL for persistence across server restarts.

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database access layer with Zod integration
- **WebSockets (ws)**: Real-time bidirectional communication

### Mapping & Geolocation
- **Leaflet**: Open-source interactive map library
- **OpenStreetMap**: Tile provider for map rendering

### UI & Styling
- **Shadcn/ui**: Component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Google Fonts**: Inter font family for typography
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the stack
- **Replit Plugins**: Runtime error overlay, cartographer, and dev banner for Replit environment

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **nanoid**: Unique ID generation
- **clsx/tailwind-merge**: Conditional className utilities
- **react-hook-form**: Form state management with Zod resolvers