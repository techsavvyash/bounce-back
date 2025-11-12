'use client';

import { Activity, Stats, Streak } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import CalendarView from '@/components/CalendarView';
import StatsDisplay from '@/components/StatsDisplay';
import { format } from 'date-fns';

interface PublicProfileClientProps {
  username: string;
  bio?: string;
  goals?: string;
  activities: Activity[];
  stats: Stats;
  streak: Streak;
}

export default function PublicProfileClient({
  username,
  bio,
  goals,
  activities,
  stats,
  streak,
}: PublicProfileClientProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-black">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-black/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">{username}</h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Accountability Tracker
              </p>
            </div>
            <Link href="/login">
              <Button>Create Your Own</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Profile Info */}
        {(bio || goals) && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>About</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {bio && (
                <div>
                  <h3 className="font-semibold mb-2">Bio</h3>
                  <p className="text-zinc-700 dark:text-zinc-300">{bio}</p>
                </div>
              )}
              {goals && (
                <div>
                  <h3 className="font-semibold mb-2">Goals</h3>
                  <p className="text-zinc-700 dark:text-zinc-300">{goals}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Streak Display */}
        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0">
          <CardHeader>
            <CardTitle className="text-3xl flex items-center justify-between">
              <span>Current Streak</span>
              <Badge variant="secondary" className="text-2xl px-4 py-2">
                {streak.currentStreak} days
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{stats.totalActivities}</div>
                <div className="text-sm text-white/80">Total Activities</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{streak.longestStreak}</div>
                <div className="text-sm text-white/80">Longest Streak</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.activeDays}</div>
                <div className="text-sm text-white/80">Active Days</div>
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {Math.floor(stats.totalDuration / 60)}h
                </div>
                <div className="text-sm text-white/80">Total Hours</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calendar View */}
        <div className="mb-8">
          <CalendarView activities={activities} />
        </div>

        {/* Recent Activities */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="text-center text-zinc-500 py-8">
                No activities logged yet
              </p>
            ) : (
              <div className="space-y-4">
                {activities.slice(0, 10).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 pb-4 border-b last:border-0"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{activity.title}</h4>
                        <Badge variant="outline" className="capitalize">
                          {activity.category}
                        </Badge>
                      </div>
                      {activity.description && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                          {activity.description}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-zinc-500">
                        <span>{format(new Date(activity.date + 'T00:00:00'), 'MMM d, yyyy')}</span>
                        {activity.duration && <span>{activity.duration} minutes</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats */}
        <StatsDisplay stats={stats} streak={streak} activities={activities} />
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8 text-center text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          Want to track your own progress?{' '}
          <Link href="/register" className="text-blue-600 hover:underline dark:text-blue-400">
            Get started for free
          </Link>
        </p>
      </footer>
    </div>
  );
}
