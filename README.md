# Tomato: Food Delivery App

A full-stack food delivery web app. Customers browse a menu, manage a cart, pay with Stripe and track their orders. A built-in AI assistant can search the menu, update the cart and check order status. Admins can add, edit and delete dishes.

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Query, React Router
- **Backend:** Node.js, Express 5, TypeScript (run with `tsx`), Prisma 7, PostgreSQL
- **Auth:** Better Auth (email and password, plus optional Google and GitHub sign-in)
- **Payments:** Stripe Checkout and webhooks
- **AI assistant:** Vercel AI SDK with OpenAI

## Features

- Menu browsing by category, stored in PostgreSQL and seeded from `backend/data/menuSeed.ts`
- Server-side cart for signed-in users
- Checkout with Stripe, with a ₹2 delivery fee and a ₹50 minimum order
- My Orders page: retry payment or cancel a pending order
- AI chat assistant built with the Vercel AI SDK (`ai`, `@ai-sdk/openai`, `@ai-sdk/react`) and OpenAI tool calling. It can:
  - search dishes and show dish details
  - add to or remove from the cart
  - look up the user's orders and answer questions about the store
  - limited to 30 messages per 10 minutes and a daily token budget per user
- Admin-only routes to create, update and delete dishes
- Six colour themes, including a dark mode

## Project structure

```
Food-del/
├── backend/
│   ├── controllers/      # Cart, catalog, order, chat and Stripe webhook handlers
│   ├── routes/           # Express routers mounted under /api
│   ├── lib/              # Auth, Prisma client, Stripe, AI agent, order rules
│   ├── middleware/       # Admin check
│   ├── data/             # Menu seed data and store info
│   ├── prisma/           # Schema, migrations and seed script
│   ├── render.yaml       # Render deployment config
│   └── index.ts          # Server entry point
└── frontend/
    ├── src/
    │   ├── components/   # Navbar, ChatBot, FoodDisplay, LoginPopup, ...
    │   ├── pages/        # Home, Cart, PlaceOrder, Verify, MyOrders, Login
    │   ├── hooks/        # React Query hooks for cart, catalog, auth
    │   ├── lib/          # API clients and the Better Auth client
    │   ├── context/      # StoreContext
    │   └── theme/        # Theme definitions and colours
    └── vercel.json       # SPA rewrites for Vercel
```

## Getting started

### Prerequisites

- Node.js 20 or later
- PostgreSQL
- A Stripe account (test mode is enough)
- An OpenAI API key, for the chat assistant
- Optional: Google and GitHub OAuth apps
- Optional: the [Stripe CLI](https://stripe.com/docs/stripe-cli), to receive webhooks locally

### 1. Clone the repository

```bash
git clone <repository-url>
cd Food-del
```

### 2. Set up the backend

```bash
cd backend
cp .env.example .env    # then fill in the values (see below)
npm install             # also runs `prisma generate`
npx prisma migrate dev  # create the database tables
npm run seed            # load menu categories and dishes
npm run dev             # starts the API on http://localhost:8080
```

### 3. Set up the frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env    # VITE_BACKEND_URL=http://localhost:8080
npm install
npm run dev             # starts the app on http://localhost:5173
```

### 4. Receive Stripe webhooks locally (optional)

```bash
stripe listen --forward-to localhost:8080/api/webhooks/stripe
```

Copy the `whsec_...` secret it prints into `STRIPE_WEBHOOK_SECRET` in `backend/.env`.

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `PORT` | No | API port (default `8080`) |
| `FRONTEND_URL` | Yes | Frontend origin, used for CORS and Stripe redirects |
| `BETTER_AUTH_URL` | Yes | Public URL of the backend |
| `BETTER_AUTH_SECRET` | Yes | Random secret used to sign sessions |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook signing secret |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | No | Enables Google sign-in |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | No | Enables GitHub sign-in |
| `OPENAI_API_KEY` | For chat | OpenAI key for the AI assistant |
| `OPENAI_MODEL` | No | OpenAI model the assistant uses |
| `CHAT_DAILY_TOKEN_LIMIT` | No | AI tokens each user may use per day (default `50000`) |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_BACKEND_URL` | Base URL of the backend API |

## Scripts

**Backend**

| Command | What it does |
| --- | --- |
| `npm run dev` / `npm start` | Start the API server |
| `npm run seed` | Seed menu categories and dishes |
| `npx prisma migrate dev` | Apply migrations in development |
| `npx prisma studio` | Browse the database in a GUI |

**Frontend**

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run check:contrast` | Check theme colour contrast |

## API overview

All routes are under `/api`. Routes marked 🔒 need a signed-in user; routes marked 🛡️ need an admin.

| Method | Route | Description |
| --- | --- | --- |
| `ALL` | `/api/auth/*` | Better Auth endpoints (sign up, sign in, OAuth, session) |
| `GET` | `/api/me` | Current user 🔒 |
| `GET` | `/api/catalog` | Menu categories and dishes |
| `POST` | `/api/catalog` | Add a dish 🛡️ |
| `PUT` | `/api/catalog/:id` | Update a dish 🛡️ |
| `DELETE` | `/api/catalog/:id` | Delete a dish 🛡️ |
| `GET` | `/api/cart` | Get the cart 🔒 |
| `POST` | `/api/cart/add` | Add an item to the cart 🔒 |
| `POST` | `/api/cart/remove` | Remove an item from the cart 🔒 |
| `POST` | `/api/order/place` | Create an order and a Stripe Checkout session 🔒 |
| `POST` | `/api/order/verify` | Verify payment after the Stripe redirect 🔒 |
| `POST` | `/api/order/userorders` | List the user's orders 🔒 |
| `POST` | `/api/order/retry` | Retry payment for a pending order 🔒 |
| `POST` | `/api/order/cancel` | Cancel a pending order 🔒 |
| `POST` | `/api/chat` | Send a message to the AI assistant 🔒 |
| `GET` | `/api/chat/usage` | Today's AI token usage 🔒 |
| `POST` | `/api/webhooks/stripe` | Stripe webhook receiver |

### Making a user an admin

New users get the `user` role. To make someone an admin, update their row in the database:

```sql
UPDATE "User" SET role = 'admin' WHERE email = 'you@example.com';
```

## Deployment

- **Backend:** deployed on [Render](https://render.com) with `backend/render.yaml`. The start command runs `prisma migrate deploy` before starting the server. Set the environment variables in the Render dashboard, and point a Stripe webhook at `https://<backend-url>/api/webhooks/stripe`.
- **Frontend:** deployed on [Vercel](https://vercel.com) from the `frontend` folder. `vercel.json` sends every route to `index.html` so client-side routing works. Set `VITE_BACKEND_URL` to the backend URL.

After deploying, set `FRONTEND_URL` and `BETTER_AUTH_URL` on the backend to the real URLs so CORS and auth cookies work.

## License

ISC
