# SpaceShare - On-Demand Co-Working Space Platform

SpaceShare is a modern web application that connects workspace owners with professionals seeking flexible office spaces. Similar to Airbnb but specifically designed for co-working spaces, it allows users to find and book professional workspaces by the hour, day, week, or month.

## Features

### For Users
- 🔍 Advanced Search: Find spaces by location, date, and time
- 🗺️ Interactive Map: View available spaces in your desired area
- ⭐ Favorites: Save spaces you're interested in for later
- 📅 Flexible Booking: Book spaces by hour, day, week, or month
- 💳 Secure Payments: Safe and easy transaction processing
- 📱 Responsive Design: Perfect experience on any device

### For Hosts
- 📍 Space Listing: Advertise your workspace with detailed information
- 📸 Photo Management: Showcase your space with high-quality images
- 📊 Dashboard: Manage bookings and view analytics
- 💰 Revenue Management: Track earnings and manage pricing

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Authentication**: NextAuth.js
- **Database**: Prisma with Postgres (Supabase in production, see ADR 0004)
- **Tests**: Vitest against a throwaway Postgres database
- **Styling**: Tailwind CSS
- **UI Components**: 
  - Shadcn UI
  - Radix UI Primitives
- **State Management**: Zustand
- **Icons**: Lucide Icons

## Getting Started

### Prerequisites
- Node.js 20 or later
- npm
- Postgres 16 running locally (or any Postgres you can create databases on)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/iDevMode/SpaceShare.git
cd SpaceShare
```

2. Install dependencies (this also generates the Prisma client):
```bash
npm install
```

3. Create two local databases, one for the app and one the tests can wipe:
```bash
createdb spaceshare
createdb spaceshare_test
```

4. Copy `.env.example` to `.env` and fill it in (see below). Never commit `.env`.

5. Apply the database migrations:
```bash
npm run db:migrate
```

6. Run the development server and open [http://localhost:3000](http://localhost:3000):
```bash
npm run dev
```

### Environment variables

| Variable | Needed for | What to set |
|---|---|---|
| `DATABASE_URL` | app | Postgres connection string. Locally your own Postgres; on Vercel the Supabase transaction pooler URL (port 6543) with `?pgbouncer=true` appended. |
| `DIRECT_URL` | migrations | Non-pooled Postgres connection used by `prisma migrate`. Locally the same as `DATABASE_URL`; in production the Supabase direct/session URL (port 5432). |
| `TEST_DATABASE_URL` | tests | A throwaway Postgres database. Its name must contain `test`, because the suite deletes everything in it. Defaults to `postgresql://postgres:postgres@localhost:5432/spaceshare_test`. |
| `NEXTAUTH_URL` | app | The app's base URL, e.g. `http://localhost:3000`. |
| `NEXTAUTH_SECRET` | app | A random secret, e.g. from `openssl rand -base64 32`. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in | An OAuth client ID of type "Web application" from Google Cloud console. Add `<NEXTAUTH_URL>/api/auth/callback/google` as an authorised redirect URI. |
| `RESEND_API_KEY`, `EMAIL_FROM` | email | A Resend API key, and a From address on a domain verified in Resend, e.g. `SpaceShare <hello@spaceshare.co.uk>`. Verification links use `NEXTAUTH_URL`. |

Stripe and Supabase storage keys are added by the tickets that wire up those adapters.

## Testing

```bash
npm test          # run once
npm run test:watch
```

Before each run the suite resets `TEST_DATABASE_URL` and applies every migration. Test files run one at a time and share that database.

- **Database tests** call `setupTestDatabase()` from `tests/support/database.ts`, which empties every table before each test and returns the Prisma client.
- **Ports**: the app talks to Stripe, Resend, Supabase storage and the system clock only through the ports in `src/server/ports` (Payments, Email, Photo storage, Clock). Route handlers get them from `getServices()` in `src/server/services.ts`. Tests call `setupFakeServices()` from `tests/support/services.ts` to swap in in-memory fakes (`src/server/adapters/fake`), including a clock the test controls, so tests never reach a real service.
- **Route-level tests** call a route handler's exported `POST`/`GET` with a `Request`; see `src/app/api/auth/register/route.test.ts`.

CI runs the same suite against a Postgres 16 service on every pull request (`.github/workflows/test.yml`).

## Project Structure

```
src/
├── app/                 # App router pages and layouts
│   ├── (auth)/         # Authentication routes
│   ├── (dashboard)/    # Protected dashboard routes
│   ├── api/            # API routes
│   └── search/         # Search functionality
├── components/         # Reusable components
│   ├── common/         # Shared components
│   ├── layout/         # Layout components
│   └── map/           # Map-related components
├── lib/               # Utilities and configurations
│   ├── config/        # Configuration files
│   ├── store/         # Zustand store
│   └── utils/         # Helper functions
├── server/            # Ports, adapters and services container
└── styles/            # Global styles
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Design inspired by modern co-working space platforms
- Built with best practices in React and Next.js
- Implements responsive and accessible design patterns
