# Coin Collector — Development Phases

Legend: ✅ Done | 🔄 In Progress | ⬜ Not Started

---

## Phase 1 — Core

> Goal: A working app where a user can register, log in, manage collections, add coins with images, and view them as a flipping gallery.

### 1.1 Project Setup
- ⬜ Create folder structure (`css/`, `js/`, `api/`, `config/`, `models/`, `middleware/`, `utils/`, `uploads/`, `db/`)
- ⬜ Create `index.html` SPA shell with empty `<main>` and nav placeholder
- ⬜ Create `db/schema.sql` with all `CREATE TABLE` statements
- ⬜ Create `config/database.php` — PDO MySQL connection
- ⬜ Create `config/app.php` — JWT secret, upload dir, base URL constants
- ⬜ Set up `.htaccess` rewrite rules (all routes → `index.html`, `/api/*` → PHP)
- ⬜ Configure `uploads/` folder with correct write permissions

### 1.2 Authentication — Backend
- ⬜ `utils/JWT.php` — `encode()` and `decode()` using `hash_hmac` + Base64URL (no library)
- ⬜ `utils/Response.php` — `json_success()` and `json_error()` helpers
- ⬜ `models/User.php` — `findByEmail()`, `create()`, `findById()`
- ⬜ `api/auth/register.php` — validate input, hash password with `password_hash()`, create user, return JWT
- ⬜ `api/auth/login.php` — verify with `password_verify()`, return JWT
- ⬜ `middleware/auth.php` — read `Authorization: Bearer` header, decode JWT, return user id or 401

### 1.3 Authentication — Frontend
- ⬜ `js/auth.js` — `login()`, `register()`, `logout()`, `getToken()`, persist token in `localStorage`
- ⬜ Login page (`js/pages/login.js`) — form, validation, call API, store token, redirect
- ⬜ Register page (`js/pages/register.js`) — form, validation, call API
- ⬜ `js/app.js` — router that checks for token before rendering protected pages

### 1.4 Collections — Backend
- ⬜ `models/Collection.php` — `findByUser()`, `create()`, `update()`, `delete()`
- ⬜ `api/collections/index.php` — `GET` list user's collections, `POST` create
- ⬜ `api/collections/single.php` — `GET`, `PUT`, `DELETE` by `?id=`
- ⬜ Cascade delete coins when a collection is deleted

### 1.5 Collections — Frontend
- ⬜ `js/pages/dashboard.js` — fetch collections, render grid of collection cards
- ⬜ `js/components/collection-card.js` — HTML template for a collection card
- ⬜ Create / edit collection modal (name input, visibility selector)
- ⬜ Delete collection with confirm dialog

### 1.6 Coins — Backend
- ⬜ `models/Coin.php` — `findByCollection()`, `create()`, `update()`, `delete()`
- ⬜ `utils/Upload.php` — validate file type/size, move to `/uploads`, return filename
- ⬜ `api/coins/index.php` — `GET` list by collection, `POST` create with image upload via `$_FILES`
- ⬜ `api/coins/single.php` — `GET`, `PUT`, `DELETE` by `?id=` (delete also removes image files)

### 1.7 Coins — Frontend
- ⬜ `js/components/coin-card.js` — HTML template with flip container (obverse + reverse)
- ⬜ `css/coin-card.css` — CSS-only flip animation using `transform: rotateY()` on hover
- ⬜ `js/pages/collection.js` — fetch coins, render gallery grid
- ⬜ `js/pages/coin-detail.js` — full coin metadata view
- ⬜ Add / edit coin form with image file inputs and live preview

---

## Phase 2 — Discovery

> Goal: Users can find coins quickly and understand their collection through filtering, search, and statistics. CSV round-trip works.

### 2.1 Filtering & Search
- ⬜ Filter coins by country — populate dropdown from unique values in the collection
- ⬜ Filter coins by historical period — same approach
- ⬜ Text search across country, period, and tags (client-side, no extra request)
- ⬜ Active filter chips shown below the search bar with individual clear buttons
- ⬜ Sync active filters to URL query string (shareable filtered links)

### 2.2 Statistics Dashboard
- ⬜ `api/stats/collection.php` — return aggregated stats: count, total value, countries, periods, condition breakdown
- ⬜ Stats panel on collection page:
  - ⬜ Total coin count
  - ⬜ Total estimated value (formatted)
  - ⬜ Unique countries count
  - ⬜ Condition distribution — bar chart drawn on `<canvas>` with vanilla JS
  - ⬜ Value breakdown by country — horizontal bar chart on `<canvas>`
  - ⬜ Value breakdown by period — horizontal bar chart on `<canvas>`

### 2.3 CSV Export
- ⬜ `api/export/csv.php` — query coins, stream response with `Content-Type: text/csv` and `fputcsv()`
- ⬜ Export button on collection page triggers file download via `<a download>` trick

### 2.4 CSV Import
- ⬜ File input (`accept=".csv"`) on collection page
- ⬜ `js/utils/csv.js` — `FileReader` reads file text, manual split on newlines + commas, returns array of objects
- ⬜ Preview table shown before confirming import (first 5 rows)
- ⬜ Column mapping UI — dropdowns to match CSV columns to coin fields
- ⬜ `api/import/csv.php` — receives JSON array of rows, bulk inserts coins with `PDO` transactions
- ⬜ Per-row validation errors returned and displayed

---

## Phase 3 — Social

> Goal: Collections can be public, the world map makes the app visually impressive, and users can browse and list coins for trade/sale.

### 3.1 Public Collections
- ⬜ `visibility` column on `collections` table: `private` | `shared` | `public`
- ⬜ Public collections accessible without login (API returns data without auth check)
- ⬜ Shareable link for `shared` collections using a unique slug or token
- ⬜ Public profile page — shows all public collections of a given user

### 3.2 World Map View
- ⬜ Embed a static SVG world map in `js/pages/map.js` (country `<path>` elements with ISO codes as IDs)
- ⬜ `api/stats/collection.php` — add coins grouped by ISO country code to the response
- ⬜ Vanilla JS colors each country `<path>` fill based on coin count (light → dark scale)
- ⬜ Click country → show popup with count, total value, periods
- ⬜ Toggle: personal map (one collection) vs. global map (all public collections)

### 3.3 Marketplace / Exchange
- ⬜ `listings` table in `schema.sql` — `id`, `coin_id`, `user_id`, `type`, `price`, `notes`, `created_at`
- ⬜ `models/Listing.php` — `findPublic()`, `create()`, `delete()`
- ⬜ Mark a coin as For Sale / For Trade / Wanted from coin detail page
- ⬜ `api/listings/index.php` — `GET` all public listings, `POST` create
- ⬜ `api/listings/single.php` — `DELETE` by `?id=`
- ⬜ `js/pages/marketplace.js` — browse listings, filter by type / country / period
- ⬜ Contact button on listing (opens `mailto:` link with coin info pre-filled)

---

## Phase 4 — Polish

> Goal: The app feels complete — responsive on mobile, visually refined, and performant.

### 4.1 Mobile Responsiveness
- ⬜ Responsive navbar with hamburger menu (`CSS` only toggle via checkbox hack or minimal JS)
- ⬜ Coin card grid: 1 col (< 480px) → 2 col (< 768px) → 3-4 col (desktop) using CSS Grid
- ⬜ Forms and modals scroll correctly on small screens
- ⬜ Map view touch-friendly (pinch zoom on SVG)

### 4.2 Condition Grading UI
- ⬜ Visual grade selector (Poor → UNC) rendered as a clickable scale with color coding
- ⬜ Grade badge on each CoinCard (color-coded label)
- ⬜ Condition filter in gallery view

### 4.3 Global Statistics (optional)
- ⬜ `api/stats/global.php` — total public coins, top countries, most active collectors
- ⬜ Public stats page visible without login

### 4.4 Performance & UX
- ⬜ Lazy load coin images using `loading="lazy"` attribute on `<img>`
- ⬜ Pagination on large collections (backend `LIMIT` / `OFFSET`, frontend page buttons)
- ⬜ CSS skeleton loading placeholders while fetch is in progress
- ⬜ `js/components/toast.js` — slide-in toast for add, delete, export, import actions
- ⬜ Empty states — custom message when no coins, no collections, or no search results
- ⬜ `js/components/confirm-dialog.js` — modal confirm before delete actions
