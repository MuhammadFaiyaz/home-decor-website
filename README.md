# home-decor-website

A mobile-first web application for home décor shopping.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, React Router
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT (access token + httpOnly refresh cookie)

## Project Structure

```
home-decor/
├── client/   # React frontend
└── server/   # Express backend
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Backend

```bash
cd server
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

### Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

See `server/.env.example` and `client/.env.example`.

## Status

🚧 In development: currently building authentication (login, signup).

## Theme

Burgundy `#7B1E2B` · Cream `#FAF5EE` · Gold `#C9A24B` · Ink `#1F1A1A` · Blush `#EFE4DC`