import { notFound } from 'next/navigation';
import { getUserByUsername, getActivitiesByUserId, getUserStats, calculateStreak } from '@/lib/db';
import PublicProfileClient from './PublicProfileClient';

interface PageProps {
  params: Promise<{ username: string }>;
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;

  const user = await getUserByUsername(username);

  if (!user) {
    notFound();
  }

  const [activities, stats, streak] = await Promise.all([
    getActivitiesByUserId(user.id),
    getUserStats(user.id),
    calculateStreak(user.id),
  ]);

  // Only show completed activities publicly
  const publicActivities = activities.filter(a => a.completed);

  return (
    <PublicProfileClient
      username={user.username}
      bio={user.bio}
      goals={user.goals}
      activities={publicActivities}
      stats={stats}
      streak={streak}
    />
  );
}
