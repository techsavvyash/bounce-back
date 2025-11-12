'use client';

import { Activity, Stats, Streak } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface StatsDisplayProps {
  stats: Stats | null;
  streak: Streak | null;
  activities: Activity[];
}

export default function StatsDisplay({ stats, streak, activities }: StatsDisplayProps) {
  if (!stats || !streak) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p>No statistics available yet. Start logging activities!</p>
        </CardContent>
      </Card>
    );
  }

  const categoriesArray = Object.entries(stats.categoryCounts).sort(
    ([, a], [, b]) => b - a
  );

  // Calculate average duration
  const completedActivities = activities.filter(a => a.completed && a.duration);
  const avgDuration = completedActivities.length > 0
    ? Math.round(
        completedActivities.reduce((sum, a) => sum + (a.duration || 0), 0) /
          completedActivities.length
      )
    : 0;

  // Calculate completion rate
  const totalLogged = activities.length;
  const completionRate =
    totalLogged > 0 ? Math.round((stats.totalActivities / totalLogged) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-bold">{stats.totalActivities}</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">
                Completed Activities
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold">{stats.activeDays}</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">
                Active Days
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold">
                {Math.floor(stats.totalDuration / 60)}h {stats.totalDuration % 60}m
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">
                Total Time
              </div>
            </div>
            <div>
              <div className="text-3xl font-bold">{avgDuration}m</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400">
                Avg Duration
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Streaks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">
                {streak.currentStreak}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Current Streak
              </div>
              {streak.streakStartDate && (
                <div className="text-xs text-zinc-500 mt-1">
                  Since {new Date(streak.streakStartDate).toLocaleDateString()}
                </div>
              )}
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <div className="text-4xl font-bold text-purple-600 dark:text-purple-400">
                {streak.longestStreak}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Longest Streak
              </div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <div className="text-4xl font-bold text-green-600 dark:text-green-400">
                {completionRate}%
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
                Completion Rate
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Categories Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          {categoriesArray.length === 0 ? (
            <p className="text-center text-zinc-500 py-4">
              No completed activities yet
            </p>
          ) : (
            <div className="space-y-4">
              {categoriesArray.map(([category, count]) => {
                const percentage = Math.round(
                  (count / stats.totalActivities) * 100
                );
                return (
                  <div key={category}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="capitalize">
                          {category}
                        </Badge>
                        <span className="text-sm text-zinc-600 dark:text-zinc-400">
                          {count} activities
                        </span>
                      </div>
                      <span className="text-sm font-semibold">{percentage}%</span>
                    </div>
                    <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2">
                      <div
                        className="bg-blue-600 dark:bg-blue-400 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
