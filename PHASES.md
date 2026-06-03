# Coin Collector — Development Phases

Legend: ✅ Done | 🔄 In Progress | ⬜ Not Started

---

## Phase 1 — Core

> Goal: A working app where a user can register, log in, manage collections, add coins with images, and view them as a flipping gallery.

### 1.1 Project Setup
- ⬜ Scaffold `/client` with Vite + React
- ⬜ Scaffold `/server` with Node.js + Express
- ⬜ Install and configure Tailwind CSS
- ⬜ Set up PostgreSQL database and connect via Prisma
- ⬜ Configure `.env` and `.env.example`
- ⬜ Set up nodemon for backend dev workflow

### 1.2 Authentication
- ⬜ `POST /api/auth/register` — hash password with bcrypt, create user
- ⬜ `POST /api/auth/login` — verify password, return JWT
- ⬜ Auth middleware — verify JWT on protected routes
- ⬜ Register page (form + validation)
- ⬜ Login page (form + validation)
- ⬜ AuthContext — store token, expose login/logout, persist via localStorage
- ⬜ Protected route wrapper in React Router

### 1.3 Collections
- ⬜ Prisma model: `Collection` (id, name, userId, visibility, createdAt)
- ⬜ `GET /api/collections` — list user's collections
- ⬜ `POST /api/collections` — create collection
- ⬜ `PUT /api/collections/:id` — rename / update
- ⬜ `DELETE /api/collections/:id` — delete collection and its coins
- ⬜ Dashboard page — grid of collection cards
- ⬜ Create / edit collection modal

### 1.4 Coins
- ⬜ Prisma model: `Coin` (id, collectionId, obverseUrl, reverseUrl, country, period, value, currency, condition, tags, createdAt)
- ⬜ `GET /api/collections/:id/coins` — list coins in a collection
- ⬜ `POST /api/collections/:id/coins` — add coin (with image upload)
- ⬜ `PUT /api/coins/:id` — edit coin
- ⬜ `DELETE /api/coins/:id` — delete coin + remove images from Cloudinary

### 1.5 Image Upload
- ⬜ Set up Cloudinary account and SDK on the server
- ⬜ Multer middleware for handling multipart/form-data
- ⬜ Upload obverse and reverse images, store returned URLs in DB
- ⬜ Delete image from Cloudinary when coin is deleted

### 1.6 Gallery View
- ⬜ Collection page — grid of CoinCard components
- ⬜ CoinCard with CSS-only flip animation on hover (obverse → reverse)
- ⬜ CoinDetail page — full metadata view for a single coin
- ⬜ Add / edit coin form with image preview

---

## Phase 2 — Discovery

> Goal: Users can find coins quickly and understand their collection through filtering, search, and statistics. CSV round-trip works.

### 2.1 Filtering & Search
- ⬜ Filter coins by country (dropdown or tag list)
- ⬜ Filter coins by historical period
- ⬜ Text search across coin name, country, period, and tags
- ⬜ Active filter chips with clear/reset option
- ⬜ URL-synced filters (shareable filtered links)

### 2.2 Statistics Dashboard
- ⬜ Per-collection stats panel:
  - ⬜ Total coin count
  - ⬜ Total estimated value (summed, formatted by currency)
  - ⬜ Unique countries count
  - ⬜ Condition distribution (bar or pie chart)
  - ⬜ Value breakdown by country
  - ⬜ Value breakdown by historical period
- ⬜ Chart library integration (Recharts or Chart.js)

### 2.3 CSV Export
- ⬜ `GET /api/collections/:id/export` — returns CSV file
- ⬜ Server-side CSV generation (fields: name, country, period, value, currency, condition, tags, obverseUrl, reverseUrl)
- ⬜ Export button on collection page, triggers file download

### 2.4 CSV Import
- ⬜ File input accepting `.csv` files
- ⬜ Papa Parse previews the parsed rows before import
- ⬜ Column mapping UI (match CSV columns to coin fields)
- ⬜ `POST /api/collections/:id/import` — bulk create coins from parsed rows
- ⬜ Validation errors shown per row (skip or fail on bad rows)

---

## Phase 3 — Social

> Goal: Collections can be public, the world map makes the app visually impressive, and users can browse and list coins for trade/sale.

### 3.1 Public Collections
- ⬜ Visibility field on Collection: `private` | `shared` | `public`
- ⬜ Public collections browseable without login
- ⬜ Shareable link for `shared` collections (token-based or slug)
- ⬜ Public profile page — shows all public collections of a user

### 3.2 World Map View
- ⬜ Integrate `react-simple-maps`
- ⬜ Map endpoint: `GET /api/collections/:id/map-data` — coins grouped by ISO country code
- ⬜ Color countries by coin count (heatmap style)
- ⬜ Click country → popup with count, total value, periods
- ⬜ Toggle between personal map (one collection) and global map (all public coins)

### 3.3 Marketplace / Exchange
- ⬜ Prisma model: `Listing` (id, coinId, userId, type, price, notes, createdAt)
- ⬜ Mark a coin as For Sale / For Trade / Wanted from coin detail page
- ⬜ `GET /api/listings` — browse all active public listings
- ⬜ Filter listings by country, period, type
- ⬜ `POST /api/listings` — create listing
- ⬜ `DELETE /api/listings/:id` — remove listing
- ⬜ Contact button (opens email or in-app message — TBD)

---

## Phase 4 — Polish

> Goal: The app feels complete — responsive on mobile, visually refined, and performant.

### 4.1 Mobile Responsiveness
- ⬜ Responsive navbar (hamburger menu on mobile)
- ⬜ Coin card grid adapts: 1 col (mobile) → 2 col (tablet) → 4 col (desktop)
- ⬜ Forms and modals usable on small screens
- ⬜ Map view touch-friendly

### 4.2 Condition Grading UI
- ⬜ Visual grade selector (Poor → UNC) with color coding
- ⬜ Grade badge displayed on CoinCard
- ⬜ Condition filter in gallery view

### 4.3 Global Statistics (optional)
- ⬜ Site-wide stats page: total public coins, top countries, most active collectors
- ⬜ `GET /api/stats/global` endpoint

### 4.4 Performance & UX
- ⬜ Lazy load coin images (Intersection Observer or loading="lazy")
- ⬜ Pagination or infinite scroll on large collections
- ⬜ Loading skeletons on gallery and dashboard
- ⬜ Toast notifications for actions (add, delete, export, import)
- ⬜ Empty states (no coins, no collections, no results)
- ⬜ Confirm dialog before destructive actions (delete coin, delete collection)
