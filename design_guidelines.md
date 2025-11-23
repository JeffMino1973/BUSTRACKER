# School Bus Tracking App - Design Guidelines

## Design Approach
**Selected System:** Material Design with Apple HIG influences  
**Rationale:** Data-heavy real-time application requiring clear information hierarchy, robust component patterns, and trust-building aesthetics. Material provides excellent patterns for maps, cards, and real-time updates, while HIG principles ensure clarity and focus.

**Core Principles:**
- Safety-first clarity: Information must be instantly readable
- Trust through consistency: Reliable, predictable interface patterns
- Efficiency over decoration: Every element serves a functional purpose

## Typography System
**Font Family:** Inter (via Google Fonts CDN) - exceptional legibility for data displays

**Hierarchy:**
- Headers (Admin Dashboard): 32px Bold
- Section Titles: 24px Semibold
- Bus Status/Location Info: 18px Medium
- Body Text/Notifications: 16px Regular
- Timestamps/Meta: 14px Regular
- Map Labels: 12px Medium

## Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 to p-6
- Section spacing: gap-6 to gap-8
- Card margins: m-4
- Button padding: px-6 py-3

**Grid Structure:**
- Admin Dashboard: 3-column desktop (sidebar + main content + notifications)
- Parent View: 2-column tablet, single-column mobile
- Map Container: Full-width with overlay controls

## Component Library

### Navigation
**Admin/Driver Header:** Fixed top navigation with role indicator, logout, and real-time status badge showing active buses. Height: h-16

**Parent App:** Bottom tab navigation (mobile-first) with: Map, Notifications, Schedule, Settings. Icons from Heroicons.

### Core Components

**Map Display:**
- Full-screen interactive map using Mapbox/Leaflet
- Custom bus markers showing bus number and direction
- Route polylines with stop indicators
- Parent location marker (when shared)
- Zoom controls: bottom-right overlay
- Legend card: top-left overlay with semi-transparent backdrop

**Bus Status Card:**
- Elevation shadow for prominence
- Live status indicator (pulsing dot for active)
- Bus number and route name
- Current speed with icon (Heroicons: truck)
- ETA display with countdown
- Driver name and photo (circular avatar, 48px)
- Dimensions: Fixed width on desktop (360px), full-width mobile

**Notification Panel:**
- Fixed-height scrollable list (max-h-96)
- Card-based notifications with timestamp
- Color-coded left border indicating priority
- Clear dismiss action
- Empty state: illustration with friendly message

**Admin Dashboard Metrics:**
- Grid of 4 metric cards showing: Total Buses, Active Routes, On-Time Rate, Alerts
- Large numbers (48px Bold) with descriptive labels below
- Icon accompaniment for each metric

**Route Timeline:**
- Vertical stepper component showing all stops
- Completed stops: filled circle with checkmark
- Current location: larger pulsing circle
- Upcoming stops: outlined circle
- Time estimates next to each stop

### Forms & Inputs

**Reminder Setup:**
- Time picker with clear AM/PM indicator
- Toggle switches for notification preferences
- Dropdown for bus selection with search
- Save button: prominent, full-width on mobile

**Search/Filter:**
- Input with search icon (Heroicons: magnifying-glass)
- Dropdown filters for: Date Range, Bus Number, Status
- Clear filters action

### Data Displays

**Speed Monitor:**
- Large circular gauge visualization (not animated, static indicator)
- Current speed: 36px Bold in center
- Speed limit reference line
- Recent speed chart (last 10 minutes) using simple line graph

**Driver Info Panel:**
- Horizontal card layout
- Photo (80px circular), Name, License number
- Contact button, Emergency contact button
- Current assignment status

### Overlays & Modals

**Proximity Alert Modal:**
- Centered modal with semi-transparent backdrop
- Bus icon at top
- "Bus Approaching" headline (24px Bold)
- ETA countdown
- Primary action: "I'm Ready"
- Dismiss option

**Route Details Sheet:**
- Bottom sheet on mobile, side panel on desktop
- Full route map
- Stop list with times
- Share route button

## Images
**Driver Photos:** Required for trust and identification. Circular avatars 48px in cards, 80px in detailed views.

**Empty States:** Friendly illustrations for: No active buses, No notifications, No scheduled routes. Use illustration libraries like unDraw.

**Bus Icons:** Custom colored bus markers for map (SVG sprites). Different colors per route for quick identification.

**No Large Hero Image:** This is a utility app focused on real-time data, not marketing.

## Accessibility
- Minimum touch targets: 44px × 44px
- High contrast text ratios for all status indicators
- Screen reader labels for all map markers
- Keyboard navigation for all interactive elements
- Focus indicators on all inputs and buttons

## Responsive Breakpoints
- Mobile: < 768px (primary focus, stack all columns)
- Tablet: 768px - 1024px (2-column layouts)
- Desktop: > 1024px (3-column dashboard)

## Animation Guidelines
**Use Sparingly:**
- Live location marker: subtle pulsing (2s interval)
- Notification arrival: gentle slide-in from top
- Route progress: smooth transition between stops
- Loading states: simple spinner, no elaborate sequences

**No Animations:**
- Map panning/zooming (user-controlled only)
- Dashboard metric changes
- Status updates