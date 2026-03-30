# CloudCADI — Hybrid Frontend

Cloud Cost & Advisory Intelligence platform by **Amadis Global**.

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | UI framework |
| TypeScript | Type safety (`strict` mode) |
| Vite | Build tool & dev server (port 8080) |
| TanStack Router v1 | Client-side routing |
| TanStack Query v5 | Server state & data fetching |
| Tailwind CSS | Utility-first styling |
| shadcn/ui + Radix UI | Accessible UI components |
| React Hook Form + Zod | Form handling & validation |
| Recharts | Data visualization |
| Vitest | Unit testing |

## Requirements

- Node.js `20.19.0`
- Yarn `1.x`

## Getting Started

```sh
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies
yarn install

# 3. Start the development server
yarn dev
```

App runs at `http://localhost:3000`

## Available Scripts

```sh
yarn dev              # Start dev server
yarn build:staging    # Build for staging
yarn build:production # Build for production
yarn preview          # Preview production build
yarn lint             # Run ESLint
yarn test             # Run tests
yarn test:watch       # Run tests in watch mode
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── auth/         # Auth illustration
│   │   ├── chat/         # AmBlue AI chat widget
│   │   ├── filters/      # Date range picker
│   │   ├── layout/       # AppHeader, AppSidebar, AppLayout
│   │   ├── settings/     # Settings tab components
│   │   └── ui/           # shadcn/ui primitives
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities (cn, etc.)
│   ├── pages/            # Page components
│   ├── router.tsx        # TanStack Router route tree
│   ├── App.tsx           # App entry with providers
│   └── main.tsx          # React DOM entry point
├── eslint.config.js
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## Routes

| Path | Page |
|---|---|
| `/login` | Login |
| `/signup` | Sign Up |
| `/otp` | OTP Verification |
| `/dashboard` | Main Dashboard |
| `/cost-summary` | Cost Summary |
| `/performance` | Performance |
| `/advisory` | Advisor Recommendations |
| `/automation` | Automation |
| `/kubernetes` | Kubernetes |
| `/databricks` | Databricks |
| `/fabric` | Microsoft Fabric |
| `/settings` | Settings |
| `/notifications` | Notifications |
| `/profile` | User Profile |
| `/admin` | Admin Dashboard |
| `/admin/onboarding` | Admin Onboarding |

## Environment

The dev server proxies `/api` requests to the backend. Configure the backend URL via the `VITE_HOST` environment variable (default: `http://localhost:5000`).

```sh
VITE_HOST=http://your-backend-url
```
