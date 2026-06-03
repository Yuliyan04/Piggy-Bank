# Coin Collector - Project Requirements & Tech Stack

## Project Overview

A web application for managing personal coin collections. Each user can create and manage multiple collections, add coins with detailed metadata and images, visualize their collection as an interactive gallery, and share or trade with other collectors.

Reference site for inspiration: [ucoin.net](https://ucoin.net/)

---

## Functional Requirements

### Authentication & Users
- User registration and login
- Each user has a personal profile
- Session-based or JWT authentication

### Collection Management
- A user can create multiple named collections
- Collections can be marked as **private**, **shared** (link-only), or **public**
- Each collection has statistics:
  - Total number of coins
  - Total estimated value
  - Countries represented
  - Historical periods covered

### Coin Management
- Add, edit, and delete coins within a collection
- Each coin has:
  - **Obverse image** (front/heads side)
  - **Reverse image** (back/tails side)
  - **Country** of origin
  - **Historical period** (e.g., NRB, Democracy, Ottoman Empire, etc.)
  - **Approximate value** (in a chosen currency)
  - **Condition grade** (standard numismatic scale: Poor → Fair → Good → Fine → VF → EF → UNC)
  - **Tags** / keywords for custom categorization
- Coin card gallery view with a **CSS-only flip animation** on hover (obverse → reverse)
- Filtering by country and historical period
- Search across coins within a collection

### World Map View
- Interactive world map showing coins grouped by country of origin
- Clicking a country shows a popup with:
  - Number of coins from that country
  - Total value
  - Historical periods represented
- Visual heat-map style coloring based on number of coins per country

### Exchange / Marketplace
- Mark coins as **For Sale**, **For Trade**, or **Wanted**
- Browse listings from other public collections
- Contact other collectors via the platform

### Import / Export
- Export any collection to **CSV**
- Import coins from a **CSV** file (with column mapping UI)
- CSV fields: name, country, period, value, condition, tags, image URLs

### Statistics
- Per-collection dashboard:
  - Coin count over time (if created_at is tracked)
  - Value breakdown by country and period
  - Condition distribution chart
- Global stats for public collections (optional)

---

## Non-Functional Requirements

- Responsive design (mobile-friendly)
- Image optimization for coin photos (thumbnails for gallery, full-res on detail view)
- Fast filtering and search (client-side where possible)
- Accessible UI (keyboard navigable, sufficient color contrast)

---

## Tech Stack

> No external libraries or frameworks. Everything is built with the languages directly.

### Frontend
**HTML, CSS, JavaScript** (plain/vanilla — no frameworks)
- Single-page app behavior via vanilla JS routing (History API)
- CSS-only coin flip animation using `transform: rotateY()` and `perspective`
- DOM manipulation for rendering coin cards, modals, and forms

### Backend
**PHP** (raw — no framework)
- REST API returning JSON responses
- PDO for all database interactions (prepared statements only)
- Built-in `$_FILES` handling for image uploads

### Database
**MySQL**
- Relational database — fits Users → Collections → Coins perfectly
- Schema managed via a `schema.sql` file with `CREATE TABLE` statements

### Authentication
**JWT** (implemented manually in PHP)
- Header + payload encoded with Base64URL, signed with HMAC-SHA256 via PHP's built-in `hash_hmac()`
- Token stored in `localStorage` on the client, sent as `Authorization: Bearer <token>` header
- Passwords hashed with PHP's built-in `password_hash()` / `password_verify()`

### Image Storage
**Local filesystem**
- Images uploaded via PHP `$_FILES` and stored in `/uploads`
- File path stored in the database

### CSV Handling
**Native JS + PHP built-ins**
- Export: PHP's `fputcsv()` streams a downloadable `.csv` file
- Import: JS `FileReader` API reads the file, manual string splitting parses rows/columns, sent to a PHP endpoint

### World Map
**Inline SVG + Vanilla JS**
- SVG world map with country `<path>` elements (ISO 3166-1 alpha-2 codes as IDs)
- Vanilla JS colors countries based on coin count and attaches click/hover events

---

## Data Model (simplified)

```
User
 ├── id, email, passwordHash, createdAt
 └── Collections[]

Collection
 ├── id, name, visibility (private/shared/public), userId
 └── Coins[]

Coin
 ├── id, collectionId
 ├── obverseImageUrl, reverseImageUrl
 ├── country, historicalPeriod
 ├── estimatedValue, currency
 ├── conditionGrade
 ├── tags[]
 └── createdAt, updatedAt

Listing (Exchange)
 ├── id, coinId, userId
 ├── type (sale / trade / wanted)
 └── price (optional), notes
```