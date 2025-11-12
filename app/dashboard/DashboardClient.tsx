'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, Stats, Streak } from '@/types';
import ActivityForm from '@/components/ActivityForm';
import ActivityList from '@/components/ActivityList';
import StatsDisplay from '@/components/StatsDisplay';
import CalendarView from '@/components/CalendarView';
import Link from 'next/link';

interface DashboardClientProps {
  username: string;
  userId: string;
}

export default function DashboardClient({ username, userId }: DashboardClientProps) {
  const router = useRouter();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [loading, setLoading] = useState(true);
  const [showActivityForm, setShowActivityForm] = useState(false);

  const fetchData = async () => {
    try {
      const [activitiesRes, statsRes] = await Promise.all([
        fetch('/api/activities'),
        fetch('/api/stats'),
      ]);

      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json();
        setActivities(activitiesData.activities);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.stats);
        setStreak(statsData.streak);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleActivityAdded = () => {
    setShowActivityForm(false);
    fetchData();
  };

  const handleActivityUpdated = () => {
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-black">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-black/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Accountability Tracker</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Welcome back, <span className="font-semibold">{username}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href={`/${username}`} target="_blank">
              <Button variant="outline" size="sm">
                View Public Profile
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Streak Display */}
        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
          <CardHeader>
            <CardTitle className="text-3xl flex items-center justify-between">
              <span>Current Streak</span>
              <Badge variant="secondary" className="text-2xl px-4 py-2">
                {streak?.currentStreak || 0} days
              </Badge>
            </CardTitle>
            <CardDescription className="text-white/80">
              {streak?.currentStreak === 0
                ? 'Complete an activity today to start your streak!'
                : streak?.currentStreak === 1
                ? 'Great start! Keep it going tomorrow!'
                : 'You\'re on fire! Keep up the great work!'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{stats?.totalActivities || 0}</div>
                <div className="text-sm text-white/80">Total Activities</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{streak?.longestStreak || 0}</div>
                <div className="text-sm text-white/80">Longest Streak</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{stats?.activeDays || 0}</div>
                <div className="text-sm text-white/80">Active Days</div>
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {Math.floor((stats?.totalDuration || 0) / 60)}h
                </div>
                <div className="text-sm text-white/80">Total Hours</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="activities" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="activities">Activities</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
          </TabsList>

          <TabsContent value="activities" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Your Activities</h2>
              <Button onClick={() => setShowActivityForm(!showActivityForm)}>
                {showActivityForm ? 'Cancel' : 'Log Activity'}
              </Button>
            </div>

            {showActivityForm && (
              <ActivityForm onSuccess={handleActivityAdded} onCancel={() => setShowActivityForm(false)} />
            )}

            <ActivityList activities={activities} onUpdate={handleActivityUpdated} />
          </TabsContent>

          <TabsContent value="calendar">
            <CalendarView activities={activities} />
          </TabsContent>

          <TabsContent value="stats">
            <StatsDisplay stats={stats} streak={streak} activities={activities} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
