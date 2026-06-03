# Coin Collector — Folder Structure

## Overview

The project is split into two separate applications under a shared root folder:

```
coin-collector/
├── client/     # React + Vite frontend
└── server/     # Node.js + Express backend
```

---

## Client (`/client`)

```
client/
├── public/                        # Static assets (favicon, og images)
├── src/
│   ├── assets/                    # Images, icons, fonts used in the UI
│   │
│   ├── components/                # Reusable UI pieces
│   │   ├── ui/                    # Generic: Button, Input, Modal, Badge, Spinner
│   │   ├── coins/                 # CoinCard, CoinFlip, CoinForm, CoinDetail
│   │   ├── collections/           # CollectionGrid, CollectionCard, CollectionForm
│   │   └── layout/                # Navbar, Sidebar, Footer, PageWrapper
│   │
│   ├── pages/                     # One file per route
│   │   ├── Home.jsx               # Landing / marketing page
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Dashboard.jsx          # User's collection overview
│   │   ├── Collection.jsx         # Single collection — coin gallery
│   │   ├── CoinDetail.jsx         # Single coin detail view
│   │   ├── MapView.jsx            # World map with coin heatmap
│   │   └── Marketplace.jsx        # Exchange / listings
│   │
│   ├── hooks/                     # Custom React hooks
│   │   ├── useAuth.js             # Read auth state from context
│   │   ├── useCollections.js      # Fetch / mutate collections
│   │   └── useCoins.js            # Fetch / mutate coins
│   │
│   ├── context/
│   │   └── AuthContext.jsx        # JWT token state, login/logout helpers
│   │
│   ├── services/                  # All axios API call functions
│   │   ├── api.js                 # Axios instance with base URL + auth header
│   │   ├── auth.service.js
│   │   ├── collections.service.js
│   │   ├── coins.service.js
│   │   └── marketplace.service.js
│   │
│   ├── utils/
│   │   ├── csv.js                 # Papa Parse helpers for import/export
│   │   └── formatters.js          # Currency, date, condition grade labels
│   │
│   ├── App.jsx                    # Route definitions (React Router)
│   └── main.jsx                   # Entry point, wraps app in providers
│
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── package.json
```

---

## Server (`/server`)

```
server/
├── prisma/
│   ├── schema.prisma              # Database models (User, Collection, Coin, Listing)
│   └── migrations/                # Auto-generated migration files
│
├── src/
│   ├── controllers/               # Handle req/res — call services, return responses
│   │   ├── auth.controller.js
│   │   ├── collections.controller.js
│   │   ├── coins.controller.js
│   │   └── marketplace.controller.js
│   │
│   ├── routes/                    # Express routers — map URLs to controllers
│   │   ├── auth.routes.js         # POST /api/auth/register, /api/auth/login
│   │   ├── collections.routes.js  # GET/POST/PUT/DELETE /api/collections
│   │   ├── coins.routes.js        # GET/POST/PUT/DELETE /api/coins
│   │   └── marketplace.routes.js  # GET/POST /api/listings
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js     # Verify JWT on protected routes
│   │   └── upload.middleware.js   # Multer config for image file handling
│   │
│   ├── services/                  # Business logic, external integrations
│   │   ├── cloudinary.service.js  # Upload / delete images via Cloudinary SDK
│   │   └── csv.service.js         # Generate CSV export from collection data
│   │
│   ├── utils/
│   │   └── ApiError.js            # Standardized error class for responses
│   │
│   └── app.js                     # Express app setup: middleware, routes, error handler
│
├── server.js                      # Entry point — starts HTTP server
├── .env                           # Secrets (never commit this)
├── .env.example                   # Template with all required env var names
└── package.json
```

---

## Key env variables (`server/.env`)

```
DATABASE_URL=postgresql://user:password@localhost:5432/coin_collector
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

PORT=5000
CLIENT_URL=http://localhost:5173
```
