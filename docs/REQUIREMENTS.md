# Piggy Bank - Project Requirements

## Project Overview

A web application for managing personal coin collections. Each user can create and manage multiple collections, add coins with detailed metadata and images, visualize their collection as an interactive gallery, and share or trade with other collectors.

Reference site for inspiration: [ucoin.net](https://ucoin.net/)

---

## Functional Requirements

### Authentication & Users
- User registration and login
- Each user has a personal profile
- JWT authentication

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
  - **Approximate value** (in USD)
  - **Condition grade** (standard numismatic scale: Poor → Fair → Good → Fine → VF → EF → UNC)
  - **Tags** / keywords for custom categorization
- Coin card gallery view with a **CSS-only flip animation** on hover (obverse → reverse)
- Filtering by country, historical period, and condition
- Search across coins within a collection

### World Map View
- Interactive world map showing coins grouped by country of origin
- Hovering a country marker shows:
  - Number of coins from that country
  - Total value
  - Historical periods represented
- Bubble size scales with coin count
- Toggle between personal (one collection) and global (all public collections) view

### Exchange / Marketplace
- Mark coins as **For Sale**, **For Trade**, or **Wanted**
- Multiple listing types per coin are allowed
- Browse listings from other public collections
- Contact other collectors by viewing their email

### Import / Export
- Export any collection to **CSV**
- Import coins from a **CSV** file (with column mapping UI); the file `test_coins.csv` in the project root can be used to test this feature

### Statistics
- Per-collection dashboard with coin count, total value, countries, periods
- Condition distribution chart
- Value breakdown by country and period
- Global stats for public collections

---

## Non-Functional Requirements

- Responsive design (mobile-friendly)
- Fast filtering and search (client-side where possible)
- Accessible UI (keyboard navigable, sufficient color contrast)

---

## Data Model

```
User
 ├── id, email, passwordHash, createdAt
 └── Collections[]

Collection
 ├── id, name, visibility (private/shared/public), shareToken, userId
 └── Coins[]

Coin
 ├── id, collectionId
 ├── obverseImage, reverseImage
 ├── name, country, countryCode, historicalPeriod
 ├── estimatedValue, currency
 ├── conditionGrade
 ├── tags, notes
 └── createdAt, updatedAt

Listing
 ├── id, coinId, userId
 ├── type (sale / trade / wanted)
 └── price (optional), notes, createdAt
```
