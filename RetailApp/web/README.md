# RetailApp Frontend

React admin panel for inventory management.

## Prerequisites

- Node.js 18+
- npm 9+
- Backend API running at `http://localhost:4000`

## Setup

```bash
cd web
npm install
```

## Development

```bash
npx vite
```

Opens at `http://localhost:5173`. The dev server proxies `/api` and `/uploads` to the backend.

## Production Build

```bash
npm run build
```

Output goes to `dist/`.

## Tech Stack

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 4
- Radix UI primitives
- react-hook-form
- react-router 7
