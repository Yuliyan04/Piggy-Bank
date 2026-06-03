# Coin Collector — Folder Structure

## Overview

A single project root. PHP handles the backend API, plain HTML/CSS/JS handles the frontend. The browser never reloads — vanilla JS fetches data from the PHP API and updates the DOM.

```
coin-collector/
├── index.html          # SPA shell — loaded once, JS takes over routing
├── css/                # All stylesheets
├── js/                 # All client-side JavaScript
├── api/                # PHP REST API endpoints
├── config/             # Database connection + app constants
├── models/             # PHP classes for DB queries
├── middleware/         # JWT auth check
├── utils/              # PHP helper classes
├── uploads/            # Uploaded coin images (not committed to git)
├── db/                 # SQL schema and seed files
└── .htaccess           # URL rewriting for clean API routes
```

---

## Full Tree

```
coin-collector/
│
├── index.html                         # Entry point — SPA shell with empty <main> and nav
│
├── css/
│   ├── main.css                       # CSS variables, reset, typography, layout grid
│   ├── navbar.css
│   ├── coin-card.css                  # Card styles + flip animation keyframes
│   ├── modal.css
│   ├── forms.css
│   ├── dashboard.css
│   ├── collection.css
│   ├── map.css
│   └── marketplace.css
│
├── js/
│   ├── app.js                         # Router — maps URL paths to page render functions
│   ├── api.js                         # fetch() wrapper — adds Auth header, handles errors
│   ├── auth.js                        # login(), register(), logout(), getToken()
│   │
│   ├── pages/
│   │   ├── home.js                    # Landing page
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── dashboard.js               # User's collection grid
│   │   ├── collection.js              # Single collection — coin gallery + filters
│   │   ├── coin-detail.js             # Single coin full view
│   │   ├── map.js                     # World map SVG + heatmap logic
│   │   └── marketplace.js             # Listings browse + create
│   │
│   ├── components/
│   │   ├── coin-card.js               # Returns HTML string for a coin card
│   │   ├── collection-card.js         # Returns HTML string for a collection card
│   │   ├── modal.js                   # Generic open/close modal logic
│   │   ├── toast.js                   # Show/hide toast notification
│   │   └── confirm-dialog.js          # Confirm before delete
│   │
│   └── utils/
│       ├── csv.js                     # FileReader + manual CSV row/column parsing
│       ├── validators.js              # Form field validation helpers
│       └── formatters.js             # Currency, date, condition grade label helpers
│
├── api/
│   ├── .htaccess                      # Route all /api/* requests through PHP
│   │
│   ├── auth/
│   │   ├── register.php               # POST — create user, return JWT
│   │   └── login.php                  # POST — verify password, return JWT
│   │
│   ├── collections/
│   │   ├── index.php                  # GET (list mine), POST (create)
│   │   └── single.php                 # GET, PUT, DELETE by ?id=
│   │
│   ├── coins/
│   │   ├── index.php                  # GET (list by collection), POST (create + upload)
│   │   └── single.php                 # GET, PUT, DELETE by ?id=
│   │
│   ├── listings/
│   │   ├── index.php                  # GET (browse public), POST (create)
│   │   └── single.php                 # DELETE by ?id=
│   │
│   ├── export/
│   │   └── csv.php                    # GET — streams CSV file for a collection
│   │
│   ├── import/
│   │   └── csv.php                    # POST — bulk insert coins from parsed CSV rows
│   │
│   └── stats/
│       ├── collection.php             # GET — stats for one collection
│       └── global.php                 # GET — site-wide public stats
│
├── config/
│   ├── database.php                   # Returns PDO instance (MySQL connection)
│   └── app.php                        # JWT_SECRET, UPLOAD_DIR, BASE_URL constants
│
├── models/
│   ├── User.php                       # findByEmail(), create(), findById()
│   ├── Collection.php                 # findByUser(), create(), update(), delete()
│   ├── Coin.php                       # findByCollection(), create(), update(), delete()
│   └── Listing.php                    # findPublic(), create(), delete()
│
├── middleware/
│   └── auth.php                       # Reads Authorization header, decodes JWT, returns user id
│
├── utils/
│   ├── JWT.php                        # encode() and decode() using hash_hmac + Base64URL
│   ├── Response.php                   # json_success(), json_error() helpers
│   └── Upload.php                     # Validate + move uploaded image to /uploads
│
├── uploads/                           # Stored coin images — served as static files
│   └── .gitkeep
│
├── db/
│   ├── schema.sql                     # All CREATE TABLE statements
│   └── seed.sql                       # Optional sample data for development
│
└── .htaccess                          # Rewrite rules: /api/* → api/, all else → index.html
```

---

## API Route Map

| Method | URL | PHP File | Auth required |
|--------|-----|----------|---------------|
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
| POST | /api/listings | api/listings/index.php | Yes |
| DELETE | /api/listings?id= | api/listings/single.php | Yes |
| GET | /api/export/csv?collection_id= | api/export/csv.php | Yes |
| POST | /api/import/csv | api/import/csv.php | Yes |
| GET | /api/stats/collection?id= | api/stats/collection.php | Yes |
| GET | /api/stats/global | api/stats/global.php | No |

---

## Key config values (`config/app.php`)

```php
define('JWT_SECRET', 'your_secret_key_here');
define('JWT_EXPIRES_IN', 60 * 60 * 24 * 7); // 7 days in seconds
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('BASE_URL', 'http://localhost/coin-collector');
```
