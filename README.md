# Accountability Tracker

A personal accountability tracking app inspired by [nodaysoff.run](https://nodaysoff.run). Track your daily activities, build streaks, and share your progress with friends.

## Features

- **User Authentication**: Secure JWT-based authentication with registration and login
- **Activity Tracking**: Log daily activities across multiple categories (exercise, work, study, health, etc.)
- **Streak Tracking**: Build momentum by completing activities daily and watch your streak grow
- **Statistics Dashboard**: Visualize your progress with detailed stats and insights
- **Calendar View**: Beautiful calendar showing your activity history at a glance
- **Public Profiles**: Share your journey with friends via public profile pages at `/:username`
- **Multiple Categories**: Track different types of activities (not just running!)
- **Responsive Design**: Works great on desktop and mobile devices

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN UI
- **Authentication**: JWT with jose
- **Database**: Supabase (PostgreSQL)
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- A Supabase account (free tier is fine) - [Sign up here](https://supabase.com)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd bounce-back
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new project at [https://supabase.com](https://supabase.com)
   - Go to the SQL Editor and run the schema from `supabase/schema.sql`
   - Get your API credentials from Settings → API

4. Create a `.env.local` file (copy from `.env.example`):
```bash
cp .env.example .env.local
```

5. Add your environment variables to `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-jwt-secret
```

Generate a secure JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

For deploying to Vercel with Supabase, see the comprehensive [DEPLOYMENT.md](./DEPLOYMENT.md) guide.

## Usage

### Creating an Account

1. Visit the home page and click "Get Started" or "Sign Up"
2. Enter a username (letters, numbers, hyphens, and underscores only)
3. Provide your email and create a password (minimum 6 characters)
4. Click "Create Account"

### Logging Activities

1. After logging in, you'll see your dashboard
2. Click "Log Activity" to add a new activity
3. Fill in the details:
   - Date (defaults to today)
   - Category (exercise, work, study, health, reading, meditation, etc.)
   - Title (what you did)
   - Description (optional)
   - Duration in minutes (optional)
   - Notes (optional)
   - Mark as completed
4. Click "Save Activity"

### Viewing Your Progress

The dashboard has three tabs:

- **Activities**: See all your logged activities grouped by date
- **Calendar**: Visual calendar showing which days you were active
- **Statistics**: Detailed stats including:
  - Total completed activities
  - Current and longest streaks
  - Active days
  - Total time spent
  - Category breakdown

### Sharing Your Profile

- Click "View Public Profile" in the dashboard header
- Share the URL (e.g., `http://localhost:3000/yourusername`) with friends
- Your public profile shows only completed activities and your stats

## Project Structure

```
bounce-back/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/        # Authentication endpoints
│   │   ├── activities/  # Activity CRUD endpoints
│   │   └── stats/       # Statistics endpoint
│   ├── [username]/      # Public profile pages
│   ├── dashboard/       # User dashboard
│   ├── login/           # Login page
│   ├── register/        # Registration page
│   └── page.tsx         # Landing page
├── components/
│   ├── ui/              # ShadCN UI components
│   ├── ActivityForm.tsx
│   ├── ActivityList.tsx
│   ├── CalendarView.tsx
│   └── StatsDisplay.tsx
├── lib/
│   ├── auth.ts          # Authentication utilities
│   ├── db.ts            # Database functions (Supabase)
│   ├── supabase.ts      # Supabase client
│   └── utils.ts         # Helper utilities
├── types/
│   └── index.ts         # TypeScript type definitions
├── supabase/
│   └── schema.sql       # Database schema
├── __tests__/           # Unit tests
│   └── lib/
│       └── db.test.ts
└── e2e/                 # End-to-end tests
    ├── auth.spec.ts
    └── activities.spec.ts
```

## Configuration

### Environment Variables

All required environment variables are documented in `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous/public key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (secret!)
- `JWT_SECRET`: Secret key for JWT token signing

For local development, create a `.env.local` file with these variables.

For production deployment to Vercel, see [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

### Database

The app uses Supabase (PostgreSQL) for data storage. The database schema is in `supabase/schema.sql` and includes:

- `users` table: User accounts and profiles
- `activities` table: Activity logs with streaks and stats
- Row Level Security (RLS) policies
- Indexes for optimal performance

## Testing

This project includes comprehensive tests:

- **Unit Tests**: Jest + React Testing Library
- **E2E Tests**: Playwright

Run tests:
```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# All tests
npm run test:all
```

See [TESTING.md](./TESTING.md) for detailed testing documentation.

## Features to Add

Some ideas for future enhancements:

- Email verification
- Password reset functionality
- Profile customization (bio, goals, avatar)
- Social features (following, comments)
- Export data to CSV/JSON
- Mobile app
- Reminder notifications
- Achievements and badges
- Charts and visualizations
- Activity templates
- Team/group tracking

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Acknowledgments

- Inspired by [nodaysoff.run](https://nodaysoff.run)
- Built with [Next.js](https://nextjs.org)
- UI components from [ShadCN UI](https://ui.shadcn.com)
