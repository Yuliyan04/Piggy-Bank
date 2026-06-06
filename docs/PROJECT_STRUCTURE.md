# Piggy Bank - Project Structure & Setup

## Technologies

### Frontend
**HTML, CSS, JavaScript** (vanilla - no frameworks)
- Single-page app via vanilla JS routing using the History API
- CSS-only coin flip animation using `transform: rotateY()` and `perspective`
- DOM manipulation for rendering cards, modals, and forms

### Backend
**PHP** (no framework)
- REST API returning JSON
- PDO for all database queries (prepared statements only)
- Built-in `$_FILES` handling for image uploads

### Database
**MySQL / MariaDB**
- Relational schema managed via `db/schema.sql`

### Authentication
**JWT** (implemented manually in PHP)
- Signed with HMAC-SHA256 via `hash_hmac()`, encoded as Base64URL
- Stored in `localStorage`, sent as `Authorization: Bearer <token>`
- Passwords hashed with `password_hash()` / `password_verify()`

### Map
**Leaflet.js** (loaded via CDN)
- Interactive world map with CartoDB Dark Matter tiles
- Circle markers sized by coin count per country

### Image Storage
**Local filesystem**
- Images stored in `/uploads`, file path saved in the database

### CSV
**Native JS + PHP built-ins**
- Export: PHP `fputcsv()` streams a downloadable file
- Import: JS `FileReader` reads the file, manual string parsing, sent to PHP

---

## Setup

**Prerequisites**
- XAMPP installed with **Apache** and **MySQL / MariaDB** started
- PHP 8.2 or newer available on your PATH

**Steps**
1. Import the database schema and demo data:
   - Open phpMyAdmin at `http://localhost/phpmyadmin`
   - Create a database named `coin_collector`
   - Import `db/schema.sql`
   - Import `db/seed.sql` (loads demo accounts, collections, and coins)
2. Open a terminal in the project root and run:
   ```
   php -S localhost:8000 router.php
   ```
3. Open your browser at `http://localhost:8000`
4. To stop the server press **Ctrl + C**

**Demo credentials**

| Username | Email | Password |
|----------|-------|----------|
| ypalov | test@test.ts | *(ask the project author)* |
| july | test2@test.ts | *(ask the project author)* |

---

## Folder Overview

```
Piggy Bank/
├── index.html          # SPA shell - loaded once, JS handles routing
├── css/                # All stylesheets
├── js/                 # All client-side JavaScript
├── api/                # PHP REST API endpoints
├── config/             # Database connection and app constants
├── models/             # PHP model classes for DB queries
├── middleware/         # JWT auth guard
├── utils/              # PHP helper classes
├── uploads/            # Uploaded coin images (not committed to git)
├── db/                 # SQL schema
└── .htaccess           # URL rewriting for clean API routes
```

---

## Full Tree

```
Piggy Bank/
│
├── index.html                      # Entry point - SPA shell
│
├── css/
│   ├── main.css                    # CSS variables, reset, typography, layout
│   ├── navbar.css
│   ├── coin-card.css               # Card styles and flip animation
│   ├── modal.css
│   ├── forms.css
│   ├── dashboard.css
│   ├── collection.css
│   ├── map.css
│   └── marketplace.css
│
├── js/
│   ├── app.js                      # Router - maps URL paths to page functions
│   ├── api.js                      # fetch() wrapper with auth header and error handling
│   ├── auth.js                     # login(), register(), logout(), getToken()
│   │
│   ├── pages/
│   │   ├── home.js                 # Landing page
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── dashboard.js            # User's collections grid
│   │   ├── collection.js           # Single collection - coin gallery and filters
│   │   ├── coin-detail.js          # Single coin full view and marketplace listing
│   │   ├── stats.js                # Per-collection statistics and charts
│   │   ├── map.js                  # Interactive world map (Leaflet.js)
│   │   ├── public-collection.js    # Shared/public collection view
│   │   ├── marketplace.js          # Browse and create listings
│   │   └── global-stats.js         # Site-wide public statistics
│   │
│   ├── components/
│   │   ├── coin-card.js            # HTML string for a coin card
│   │   ├── collection-card.js      # HTML string for a collection card
│   │   ├── modal.js                # Generic open/close modal
│   │   ├── toast.js                # Slide-in toast notifications
│   │   └── confirm-dialog.js       # Confirm before delete
│   │
│   └── utils/
│       ├── formatters.js           # Currency, date, condition grade helpers
│       ├── validators.js           # Form field validation helpers
│       ├── csv.js                  # FileReader and CSV row/column parsing
│       ├── charts.js               # Canvas-based bar and horizontal bar charts
│       └── countries.js            # Country list and searchable country picker
│
├── api/
│   ├── auth/
│   │   ├── register.php            # POST - create user, return JWT
│   │   └── login.php               # POST - verify password, return JWT
│   │
│   ├── collections/
│   │   ├── index.php               # GET list, POST create
│   │   └── single.php              # GET, PUT, DELETE by ?id=
│   │
│   ├── coins/
│   │   ├── index.php               # GET list by collection, POST create with upload
│   │   └── single.php              # GET, PUT, DELETE by ?id=
│   │
│   ├── listings/
│   │   ├── index.php               # GET browse public, POST create
│   │   └── single.php              # DELETE by ?id=
│   │
│   ├── export/
│   │   └── csv.php                 # GET - streams CSV download for a collection
│   │
│   ├── import/
│   │   └── csv.php                 # POST - bulk insert coins from CSV rows
│   │
│   └── stats/
│       ├── collection.php          # GET - stats for one collection
│       └── global.php              # GET - site-wide public stats
│
├── config/
│   ├── database.php                # Returns PDO instance
│   └── app.php                     # JWT_SECRET, UPLOAD_DIR, BASE_URL constants
│
├── models/
│   ├── User.php
│   ├── Collection.php
│   ├── Coin.php
│   └── Listing.php
│
├── middleware/
│   └── auth.php                    # Reads Authorization header, decodes JWT
│
├── utils/
│   ├── JWT.php                     # encode() and decode() with HMAC-SHA256
│   ├── Response.php                # success() and error() JSON response helpers
│   └── Upload.php                  # Validate and store uploaded images
│
├── uploads/                        # Stored coin images
│   └── .gitkeep
│
└── db/
    ├── schema.sql                  # All CREATE TABLE statements
    └── seed.sql                    # Optional sample data
```

---

## API Route Map

| Method | URL | File | Auth |
|--------|-----|------|------|
| POST | /api/auth/register | api/auth/register.php | No |
| POST | /api/auth/login | api/auth/login.php | No |
| GET | /api/collections | api/collections/index.php | Yes |
| POST | /api/collections | api/collections/index.php | Yes |
| GET | /api/collections?id= | api/collections/single.php | Yes |
| PUT | /api/collections?id= | api/collections/single.php | Yes |
| DELETE | /api/collections?id= | api/collections/single.php | Yes |
| GET | /api/coins?collection_id= | api/coins/index.php | Yes |
| POST | /api/coins | api/coins/index.php | Yes |
| PUT | /api/coins?id= | api/coins/single.php | Yes |
| DELETE | /api/coins?id= | api/coins/single.php | Yes |
| GET | /api/listings | api/listings/index.php | No |
| GET | /api/listings?coin_id= | api/listings/index.php | Yes |
| POST | /api/listings | api/listings/index.php | Yes |
| DELETE | /api/listings?id= | api/listings/single.php | Yes |
| GET | /api/export/csv?collection_id= | api/export/csv.php | Yes |
| POST | /api/import/csv | api/import/csv.php | Yes |
| GET | /api/stats/collection?id= | api/stats/collection.php | Yes |
| GET | /api/stats/global | api/stats/global.php | No |
