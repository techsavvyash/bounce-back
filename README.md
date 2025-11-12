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
- **Data Storage**: JSON file-based (easy to migrate to a database)
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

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

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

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
│   ├── db.ts            # Database functions
│   └── utils.ts         # Helper utilities
├── types/
│   └── index.ts         # TypeScript type definitions
└── data/                # JSON data storage (created at runtime)
    ├── users.json
    └── activities.json
```

## Configuration

### JWT Secret

For production, set a strong JWT secret:

```bash
export JWT_SECRET="your-secure-secret-here"
```

Or add it to your `.env.local` file:

```
JWT_SECRET=your-secure-secret-here
```

### Data Storage

The app currently uses JSON files in the `data/` directory. For production, consider migrating to:
- PostgreSQL
- MongoDB
- SQLite
- Any other database of your choice

The database layer is abstracted in `lib/db.ts`, making migration straightforward.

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
