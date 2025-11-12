import { User, Activity, Streak, Stats } from '@/types';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const ACTIVITIES_FILE = path.join(DATA_DIR, 'activities.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// Initialize files if they don't exist
async function initFile(filePath: string, defaultData: any) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2));
  }
}

// Hash password
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Read users
export async function getUsers(): Promise<User[]> {
  await ensureDataDir();
  await initFile(USERS_FILE, []);
  const data = await fs.readFile(USERS_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write users
async function writeUsers(users: User[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}

// Get user by username
export async function getUserByUsername(username: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(u => u.username === username) || null;
}

// Get user by ID
export async function getUserById(id: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(u => u.id === id) || null;
}

// Create user
export async function createUser(username: string, email: string, password: string): Promise<User> {
  const users = await getUsers();

  // Check if username already exists
  if (users.some(u => u.username === username)) {
    throw new Error('Username already exists');
  }

  const user: User = {
    id: crypto.randomUUID(),
    username,
    email,
    password: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  await writeUsers(users);
  return user;
}

// Update user
export async function updateUser(userId: string, updates: Partial<User>): Promise<User> {
  const users = await getUsers();
  const index = users.findIndex(u => u.id === userId);

  if (index === -1) {
    throw new Error('User not found');
  }

  users[index] = { ...users[index], ...updates };
  await writeUsers(users);
  return users[index];
}

// Read activities
export async function getActivities(): Promise<Activity[]> {
  await ensureDataDir();
  await initFile(ACTIVITIES_FILE, []);
  const data = await fs.readFile(ACTIVITIES_FILE, 'utf-8');
  return JSON.parse(data);
}

// Write activities
async function writeActivities(activities: Activity[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(ACTIVITIES_FILE, JSON.stringify(activities, null, 2));
}

// Get activities by user ID
export async function getActivitiesByUserId(userId: string): Promise<Activity[]> {
  const activities = await getActivities();
  return activities.filter(a => a.userId === userId).sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

// Get activities by user ID and date
export async function getActivitiesByDate(userId: string, date: string): Promise<Activity[]> {
  const activities = await getActivities();
  return activities.filter(a => a.userId === userId && a.date === date);
}

// Create activity
export async function createActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> {
  const activities = await getActivities();

  const newActivity: Activity = {
    ...activity,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  activities.push(newActivity);
  await writeActivities(activities);
  return newActivity;
}

// Update activity
export async function updateActivity(activityId: string, updates: Partial<Activity>): Promise<Activity> {
  const activities = await getActivities();
  const index = activities.findIndex(a => a.id === activityId);

  if (index === -1) {
    throw new Error('Activity not found');
  }

  activities[index] = { ...activities[index], ...updates };
  await writeActivities(activities);
  return activities[index];
}

// Delete activity
export async function deleteActivity(activityId: string): Promise<void> {
  const activities = await getActivities();
  const filtered = activities.filter(a => a.id !== activityId);
  await writeActivities(filtered);
}

// Calculate streak for a user
export async function calculateStreak(userId: string): Promise<Streak> {
  const activities = await getActivitiesByUserId(userId);

  if (activities.length === 0) {
    return {
      userId,
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: '',
      totalActivities: 0,
      streakStartDate: '',
    };
  }

  // Get unique dates with completed activities
  const completedDates = [...new Set(
    activities
      .filter(a => a.completed)
      .map(a => a.date)
  )].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  if (completedDates.length === 0) {
    return {
      userId,
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: '',
      totalActivities: activities.length,
      streakStartDate: '',
    };
  }

  // Calculate current streak
  let currentStreak = 0;
  let streakStartDate = '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < completedDates.length; i++) {
    const date = new Date(completedDates[i]);
    date.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - i);
    expectedDate.setHours(0, 0, 0, 0);

    if (date.getTime() === expectedDate.getTime()) {
      currentStreak++;
      streakStartDate = completedDates[i];
    } else {
      break;
    }
  }

  // Calculate longest streak
  let longestStreak = 0;
  let tempStreak = 1;

  for (let i = 0; i < completedDates.length - 1; i++) {
    const current = new Date(completedDates[i]);
    const next = new Date(completedDates[i + 1]);

    const diffTime = current.getTime() - next.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      tempStreak++;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  return {
    userId,
    currentStreak,
    longestStreak,
    lastActivityDate: completedDates[0],
    totalActivities: activities.length,
    streakStartDate,
  };
}

// Get user stats
export async function getUserStats(userId: string): Promise<Stats> {
  const activities = await getActivitiesByUserId(userId);
  const streak = await calculateStreak(userId);

  const categoryCounts: Record<string, number> = {};
  let totalDuration = 0;
  const activeDates = new Set<string>();

  activities.forEach(activity => {
    if (activity.completed) {
      categoryCounts[activity.category] = (categoryCounts[activity.category] || 0) + 1;
      totalDuration += activity.duration || 0;
      activeDates.add(activity.date);
    }
  });

  return {
    totalActivities: activities.filter(a => a.completed).length,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    categoryCounts,
    totalDuration,
    activeDays: activeDates.size,
  };
}
