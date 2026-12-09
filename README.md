# PURON — Home Décor Store

PURON is a mobile-first home décor storefront for furniture, lighting, and décor. The project is built as a React single-page application backed by an Express REST API and MongoDB. Its interface and product pricing are localized for Bangladesh (BDT).

## What’s in the project

### Shopper experience

- Responsive storefront home page and shared shop layout
- Product listing with search, category browsing, filtering, sorting, and pagination
- Public category pages at `/category/:slug`
- Product detail pages at `/product/:slug` with galleries, stock state, quantity controls, and product structured data
- Persistent browser cart at `/cart` with quantity management, removal, cross-tab synchronization, and server-side price/stock quotes
- Sign up, sign in, sign out, and protected profile page
- Email verification and password reset flows
- Protected routes for guest-only, signed-in, and admin-only pages
- Guest and signed-in checkout (Cash on Delivery) with an order confirmation page

### Admin experience

- Admin dashboard at `/admin`
- Product management: list, create, update, and deactivate products
- Category management: list, create, update, and delete categories (categories with products cannot be deleted)
- Direct-to-ImageKit product image upload using short-lived signed credentials
- Role-protected admin API endpoints

### Current scope

The public product and category APIs, storefront listing pages, product-detail pages, cart UI, authentication flows, and admin product/category screens are implemented. The cart is persisted locally and revalidated through the API. Guest and signed-in shoppers can check out with Cash on Delivery (courier fee: ৳80 inside Dhaka, ৳130 elsewhere). Admin order management and online payment are not implemented yet.

## Technology

- **Frontend:** React 19, Vite 8, React Router, Tailwind CSS 4
- **Data and forms:** TanStack Query, React Hook Form, Zod
- **Backend:** Node.js, Express 5, Mongoose, MongoDB
- **Authentication:** short-lived JWT access tokens and rotating refresh tokens in an `httpOnly` cookie
- **Email:** Nodemailer (SMTP)
- **Product images:** ImageKit

## Repository layout

```text
.
├── client/
│   ├── public/             # Site icons, manifest, and social preview image
│   └── src/
│       ├── api/            # Axios client and API modules
│       ├── components/     # Shop, auth, admin, layout, and shared UI
│       ├── context/        # Authentication and cart state
│       ├── hooks/          # Data and UI hooks
│       ├── pages/          # Storefront, account, and admin pages
│       ├── routes/         # Route definitions and access guards
│       └── utils/          # Validation, formatting, and product helpers
└── server/
    └── src/
        ├── config/         # Environment and database configuration
        ├── controllers/    # Request handlers
        ├── middleware/    # Authentication, validation, rate limits, errors
        ├── models/         # Mongoose schemas
        ├── routes/         # Versioned API routes
        ├── scripts/        # Database maintenance scripts
        ├── utils/          # Email, image, token, and shared utilities
        └── validators/     # Request validation schemas
```

## Requirements

- Node.js compatible with Vite 8 (Node.js `20.19+` or `22.12+`)
- npm
- MongoDB, either local or hosted (for example, MongoDB Atlas)
- SMTP credentials for sending real verification and password-reset emails
- ImageKit account credentials to enable admin image uploads

## Local development

The frontend and backend run in separate terminals. The Vite development server listens on port `5173` and proxies `/api` requests to the backend on port `5000`.

### 1. Configure the backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set at least:

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Runtime mode; use `development` locally |
| `PORT` | API port; the Vite proxy expects `5000` unless you also update `client/vite.config.js` |
| `CLIENT_URL` | Frontend origin, usually `http://localhost:5173` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Secret used to sign access tokens |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens |
| `JWT_ACCESS_EXPIRES_IN` | Optional access-token lifetime; defaults to `15m` |
| `JWT_REFRESH_EXPIRES_IN` | Optional refresh-token lifetime; defaults to `7d` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | SMTP settings for account emails |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` | ImageKit settings for admin image uploads |

`CLIENT_URL`, `PORT`, `NODE_ENV`, and `MONGO_URI` are required at server startup. SMTP and ImageKit settings are only needed for their corresponding features. Without SMTP, email content is printed to the development server console; production email sending requires SMTP configuration.

Start the API:

```bash
npm run dev
```

The API health check is available at `http://localhost:5000/api/v1`.

### 2. Configure and run the frontend

In another terminal:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`. The default is:

```env
VITE_API_URL=/api/v1
```

This uses the Vite development proxy. To use a separately hosted API, set `VITE_API_URL` to that API’s `/api/v1` base URL and configure the server’s `CLIENT_URL` and CORS origin to match the frontend.

Start the frontend:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Useful commands

Run these from their respective package directory (`client/` or `server/`):

| Directory | Command | Description |
| --- | --- | --- |
| `client` | `npm run dev` | Start Vite development server |
| `client` | `npm run build` | Create the production frontend build in `client/dist/` |
| `client` | `npm run preview` | Preview the production build locally |
| `client` | `npm run lint` | Run ESLint |
| `server` | `npm run dev` | Start the API with Nodemon |
| `server` | `npm start` | Start the API with Node.js |
| `server` | `npm run db:sync` | Synchronize MongoDB indexes for the models |

The server package does not currently define an automated test suite.

## API overview

All API routes are versioned under `/api/v1`.

| Base path | Purpose |
| --- | --- |
| `GET /` | API health check |
| `/auth` | Registration, login, refresh/logout, current user, email verification, and password reset |
| `/products` | Public product listing and product lookup; admin product CRUD |
| `/categories` | Public category listing and lookup; admin category CRUD |
| `/cart/quote` | Public cart revalidation for current prices, stock, and availability |
| `/uploads` | Admin-only ImageKit upload authentication |
| `/orders` | Place a Cash on Delivery order (guest or signed in) |

Product listings support pagination, category/search and price/stock/featured filters, plus sorting. Product prices are stored as integer paisa in MongoDB and displayed as Bangladeshi taka (৳) in the client.

## Authentication and access

- Access tokens are held in frontend memory; refresh tokens are sent as `httpOnly` cookies.
- The API uses credentialed CORS, security headers, request validation, and rate limits on sensitive authentication endpoints.
- Registration creates a regular user account. Admin pages and management endpoints require an account with the `admin` role; there is no public admin signup flow.

## Branding

The storefront name is **PURON**. Its visual palette is defined as Tailwind theme tokens in `client/src/index.css`:

| Token | Color | Use |
| --- | --- | --- |
| `brand` | blue (`#0053E2`) | Primary buttons, links, focus ring |
| `brand-navy` | navy (`#001E60`) | Page headings |
| `accent` | yellow (`#FFC220`) | Fills and tags, always with dark text |
| `ink` | charcoal (`#2E2F32`) | Body text |
| `surface` / `muted` / `line` | white, off-white (`#F3F6FB`), light grey (`#DDE3EC`) | Backgrounds and borders |

Fonts are Inter (body), Playfair Display (headings), and Noto Sans Bengali for the taka sign in prices. To change the look, edit the tokens in `index.css` rather than hard-coding colors in components.