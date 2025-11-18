import { User, Activity, Streak, Stats } from '@/types';
import { supabaseAdmin } from './supabase';
import crypto from 'crypto';

// Hash password
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Get all users (admin function, use sparingly)
export async function getUsers(): Promise<User[]> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((user: any) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    password: user.password,
    createdAt: user.created_at,
    bio: user.bio,
    goals: user.goals,
  }));
}

// Get user by username
export async function getUserByUsername(username: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('username', username)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    password: data.password,
    createdAt: data.created_at,
    bio: data.bio,
    goals: data.goals,
  };
}

// Get user by ID
export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    password: data.password,
    createdAt: data.created_at,
    bio: data.bio,
    goals: data.goals,
  };
}

// Create user
export async function createUser(username: string, email: string, password: string): Promise<User> {
  // Check if username already exists
  const existing = await getUserByUsername(username);
  if (existing) {
    throw new Error('Username already exists');
  }

  const { data, error } = await supabaseAdmin
    .from('users')
    .insert([
      {
        username,
        email,
        password: hashPassword(password),
      },
    ])
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    password: data.password,
    createdAt: data.created_at,
    bio: data.bio,
    goals: data.goals,
  };
}

// Update user
export async function updateUser(userId: string, updates: Partial<User>): Promise<User> {
  const updateData: any = {};

  if (updates.bio !== undefined) updateData.bio = updates.bio;
  if (updates.goals !== undefined) updateData.goals = updates.goals;
  if (updates.email !== undefined) updateData.email = updates.email;
  if (updates.password !== undefined) updateData.password = updates.password;

  const { data, error } = await supabaseAdmin
    .from('users')
    .update(updateData)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    password: data.password,
    createdAt: data.created_at,
    bio: data.bio,
    goals: data.goals,
  };
}

// Get all activities (admin function)
export async function getActivities(): Promise<Activity[]> {
  const { data, error } = await supabaseAdmin
    .from('activities')
    .select('*')
    .order('date', { ascending: false });

  if (error) throw error;

  return (data || []).map((activity: any) => ({
    id: activity.id,
    userId: activity.user_id,
    date: activity.date,
    title: activity.title,
    description: activity.description,
    category: activity.category,
    completed: activity.completed,
    duration: activity.duration,
    notes: activity.notes,
    createdAt: activity.created_at,
  }));
}

// Get activities by user ID
export async function getActivitiesByUserId(userId: string): Promise<Activity[]> {
  const { data, error } = await supabaseAdmin
    .from('activities')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (error) throw error;

  return (data || []).map((activity: any) => ({
    id: activity.id,
    userId: activity.user_id,
    date: activity.date,
    title: activity.title,
    description: activity.description,
    category: activity.category,
    completed: activity.completed,
    duration: activity.duration,
    notes: activity.notes,
    createdAt: activity.created_at,
  }));
}

// Get activities by user ID and date
export async function getActivitiesByDate(userId: string, date: string): Promise<Activity[]> {
  const { data, error } = await supabaseAdmin
    .from('activities')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date);

  if (error) throw error;

  return (data || []).map((activity: any) => ({
    id: activity.id,
    userId: activity.user_id,
    date: activity.date,
    title: activity.title,
    description: activity.description,
    category: activity.category,
    completed: activity.completed,
    duration: activity.duration,
    notes: activity.notes,
    createdAt: activity.created_at,
  }));
}

// Create activity
export async function createActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Promise<Activity> {
  const { data, error } = await supabaseAdmin
    .from('activities')
    .insert([
      {
        user_id: activity.userId,
        date: activity.date,
        title: activity.title,
        description: activity.description,
        category: activity.category,
        completed: activity.completed,
        duration: activity.duration,
        notes: activity.notes,
      },
    ])
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    userId: data.user_id,
    date: data.date,
    title: data.title,
    description: data.description,
    category: data.category,
    completed: data.completed,
    duration: data.duration,
    notes: data.notes,
    createdAt: data.created_at,
  };
}

// Update activity
export async function updateActivity(activityId: string, updates: Partial<Activity>): Promise<Activity> {
  const updateData: any = {};

  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.category !== undefined) updateData.category = updates.category;
  if (updates.completed !== undefined) updateData.completed = updates.completed;
  if (updates.duration !== undefined) updateData.duration = updates.duration;
  if (updates.notes !== undefined) updateData.notes = updates.notes;
  if (updates.date !== undefined) updateData.date = updates.date;

  const { data, error } = await supabaseAdmin
    .from('activities')
    .update(updateData)
    .eq('id', activityId)
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    userId: data.user_id,
    date: data.date,
    title: data.title,
    description: data.description,
    category: data.category,
    completed: data.completed,
    duration: data.duration,
    notes: data.notes,
    createdAt: data.created_at,
  };
}

// Delete activity
export async function deleteActivity(activityId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('activities')
    .delete()
    .eq('id', activityId);

  if (error) throw error;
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
