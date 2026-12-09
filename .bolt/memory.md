# Project memory

## Product intent & audience

- **GoWheels** — Vehicle Rental Management System, enterprise-grade desktop web app for rental shop staff (internal tool, not customer-facing).
- Five screens: Dashboard, Vehicles, New Rental, Rentals, Add Vehicle. Desktop target 1440px.
- Domain model: vehicles (Car/Bike/Truck) with per-day rates in Rs.; rentals linked to customers (name + 10-digit phone); return flow frees a vehicle; long-rental discount (10% at 7+ days) plus insurance fee.
- Persistence is real (Supabase-backed); data survives reloads. Sample fleet: Toyota Innova (C101, Rs. 3,000, rented), Maruti Swift (C102, Rs. 1,500), Royal Enfield Classic 350 (B201, Rs. 800), Honda Activa (B202, Rs. 400), Tata 407 (T301, Rs. 4,000).

## Brand personality & voice

- Calm, precise, trustworthy — modern SaaS admin (Linear / Stripe Dashboard / Vercel) feel.
- UI copy is short and plain: "Rent", "View all", "Return this vehicle?", "No rentals yet". Errors state the fact and the fix ("Enter a valid 10-digit number").
- Currency formatted as `Rs. 3,000`; tabular figures for all numbers.

## Visual design & UX direction

- Palette: Indigo #4F46E5 primary (hover #4338CA), Ink #0F172A, Slate #475569, Muted #94A3B8, Border #E2E8F0, bg #F8FAFC, surface #FFFFFF. Semantic pairs: Success #16A34A/#DCFCE7, Danger #DC2626/#FEE2E2, Warning #D97706/#FEF3C7, Info #2563EB/#DBEAFE. Active nav tint #EEF2FF. No gradients, no stock imagery.
- Type: Inter; 24/16/14/12 scale, semibold headings, muted 12px captions.
- Geometry: 8px grid, 24px card padding, 32px page margins; radius 12px cards / 8px controls / pill badges; soft shadow `0 1px 2px rgba(15,23,42,0.06)`; 1px borders.
- Controls: 40px height buttons (primary filled indigo, secondary white+border, destructive red outline) and inputs with 2px indigo focus ring, labels above, helper text below, red error state with icon.
- Icons: lucide-react line icons, 20px, 1.5 stroke; icon chips in KPI/table cells.
- Tables: sticky header on #F8FAFC, 56px rows, hover highlight, right-aligned numerics, status pills with dot (Available green, Rented red, Active blue, Returned green).
- Shell: fixed 260px white sidebar (logo + wordmark, nav with 3px left accent on active, pinned Admin/Bengaluru profile block), 64px top bar (breadcrumb left, centered global search, bell + avatar right).
- Patterns: sticky right-rail price summary in New Rental; selectable type cards in Add Vehicle; tab counts, 420px centered modal, top-right success toast, error banner, skeleton rows, illustration empty state.

## Decisions, constraints & rationale

- Backend built with OOP principles per user request: abstract base repository, inherited vehicle/rental repositories, encapsulated pricing-policy class, singleton service facade, custom `RentalError`, and no direct DB access from UI.
- Availability re-checked at confirm time → double-booking raises the error banner "…is already rented out" rather than failing silently.
- Tech stays within template defaults (Vite + React + Tailwind + lucide-react, `@/` alias); charts and components hand-built rather than adding UI libraries.

## Open questions & assumptions

- Auth/roles assumed minimal — fixed "Admin" profile for a single branch (Bengaluru); no real login or multi-branch handling yet.
- Pricing rules (discount threshold 7 days, insurance fee amount) are implemented as configured policy — exact business values may need stakeholder confirmation.
- Search/notification bell are visual shell elements; full search behavior and notification data are not yet specified.