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
- PHP 8.2 or newer

**Database (both run options need this)**

The app only connects to the database - it does not create it. You must run the two
scripts once before the app will work. `schema.sql` creates the `coin_collector`
database and all tables; `seed.sql` loads the demo accounts, collections, and coins.

Using the MySQL command line (works without phpMyAdmin):
```
mysql -u root < db/schema.sql
mysql -u root < db/seed.sql
```
On XAMPP the client is at `<xampp>/mysql/bin/mysql.exe` if `mysql` is not on your PATH.

Or with phpMyAdmin (`http://localhost/phpmyadmin`): use the Import tab to run
`db/schema.sql` first, then `db/seed.sql`. No need to create the database by hand -
`schema.sql` does that.

**Option A - XAMPP subfolder (recommended for the demo)**

Put the project inside Apache's web root in any sub-folder, for example:
`C:\xampp\htdocs\w26\piggybank`

Then open it in the browser at the matching URL:
`http://localhost/w26/piggybank/`

No path configuration is needed - the app detects its own sub-folder automatically
(see [Configuration](#configuration) to override it).

**Option B - PHP built-in server (root, no Apache)**

1. Open a terminal in the project root and run:
   ```
   php -S localhost:8000 router.php
   ```
2. Open your browser at `http://localhost:8000`
3. To stop the server press **Ctrl + C**

**Demo credentials**

| Username | Email | Password |
|----------|-------|----------|
| ypalov | test@test.ts | 123456 |
| july | test2@test.ts | 123456 |

---

## Configuration

All settings live in one file: **`config/app.php`**.

| Setting | Default | Meaning |
|---------|---------|---------|
| `BASE_PATH` | `'auto'` | The URL sub-folder the app runs under. `'auto'` detects it automatically. Set a fixed value like `'/w26/piggybank'` to override, or `''` for the domain root. |
| `JWT_SECRET` | placeholder | Secret used to sign login tokens. Change it to any long random string. |
| `MAX_IMAGE_SIZE` | 5 MB | Maximum upload size per coin image. |

**How the path setting reaches the frontend:** `config.js.php` reads `config/app.php`
and emits a small `window.APP_CONFIG` object that the JavaScript reads on load
(`js/config.js`). Every API call, link, and image URL is built relative to `BASE_PATH`,
so the same code works at the domain root or in any sub-folder.

**Offline use:** the app works fully without internet. All third-party libraries
(Font Awesome, Leaflet) are bundled under `vendor/`, and the world map draws country
borders from a local GeoJSON file (`vendor/geo/countries.geojson`) instead of online
tiles, so nothing is ever fetched from the internet.

---

## Folder Overview

```
Piggy Bank/
├── index.html          # SPA shell - loaded once, JS handles routing
├── config.js.php       # Bridges config/app.php settings to the frontend
├── css/                # All stylesheets
├── js/                 # All client-side JavaScript
├── vendor/             # Bundled Font Awesome, Leaflet, and world-map GeoJSON (offline)
├── api/                # PHP REST API endpoints
├── config/             # Database connection and app constants
├── models/             # PHP model classes for DB queries
├── middleware/         # JWT auth guard
├── utils/              # PHP helper classes
├── uploads/            # Uploaded coin images (not committed to git)
├── db/                 # SQL schema and demo seed
└── .htaccess           # URL rewriting for clean API routes
```

---

## Full Tree

```
Piggy Bank/
│
├── index.html                      # Entry point - SPA shell
├── config.js.php                   # Emits window.APP_CONFIG (base path, offline flag)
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
│   ├── config.js                   # Reads APP_CONFIG, builds base-aware URLs/links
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
├── vendor/                         # Bundled libraries (no internet needed)
│   ├── fontawesome/                # Icon font CSS and webfonts
│   ├── leaflet/                    # Map library CSS, JS and images
│   └── geo/                        # World country borders (countries.geojson)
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
