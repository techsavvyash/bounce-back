export interface User {
  id: string;
  username: string;
  password: string; // hashed
  email: string;
  createdAt: string;
  bio?: string;
  goals?: string;
}

export interface Activity {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  title: string;
  description?: string;
  category: string; // e.g., "exercise", "work", "study", "health", etc.
  completed: boolean;
  duration?: number; // in minutes
  notes?: string;
  createdAt: string;
}

export interface Streak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
  totalActivities: number;
  streakStartDate: string;
}

export interface Stats {
  totalActivities: number;
  currentStreak: number;
  longestStreak: number;
  categoryCounts: Record<string, number>;
  totalDuration: number;
  activeDays: number;
}
