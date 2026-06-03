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

### Frontend
**React + Vite**
- Component-based UI - coin cards, gallery, flip animation are natural fits
- Vite provides fast dev server and optimized production builds
- React Router for client-side navigation

### Backend
**Node.js + Express**
- REST API serving the React frontend
- Handles auth, collection/coin CRUD, CSV generation, and Cloudinary uploads
- Kept as a separate project (`/server`) from the frontend (`/client`)

### Database
**PostgreSQL** with **Prisma ORM**
- Relational database - fits the Users → Collections → Coins data model perfectly
- Prisma provides type-safe queries and straightforward schema migrations

### Styling
**Tailwind CSS**
- Utility-first CSS for fast UI development
- The coin card flip animation is cleanly achievable with Tailwind utilities + a small custom CSS block

### Authentication
**JWT** (`jsonwebtoken` + `bcrypt`)
- Access tokens issued on login, stored in `localStorage` or an `httpOnly` cookie
- `bcrypt` for secure password hashing on the backend

### Image Storage
**Cloudinary** (free tier)
- Upload obverse and reverse coin images; store the returned URL in the database
- Built-in transformations: auto-thumbnails, format optimization, lazy loading

### CSV Handling
**Papa Parse** (client-side)
- Parse uploaded CSV files in the browser before sending to the API
- Generate downloadable CSV exports on the client

### World Map
**react-simple-maps**
- Lightweight SVG world map component for React
- Easy to bind coin data to country codes for the heat-map view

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

---

## Project Structure

```
coin-collector/
 ├── client/        # React + Vite frontend
 └── server/        # Node.js + Express backend
```

## Project Phases (suggested order)

1. **Phase 1 - Core** - Auth, collection CRUD, coin CRUD, image upload, gallery view with flip animation
2. **Phase 2 - Discovery** - Filtering, search, per-collection statistics, CSV import/export
3. **Phase 3 - Social** - Public collections, world map view, exchange/marketplace listings
4. **Phase 4 - Polish** - Mobile responsiveness, condition grading UI, global statistics, performance tuning
