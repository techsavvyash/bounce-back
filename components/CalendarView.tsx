'use client';

import { Activity } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, startOfWeek, endOfWeek } from 'date-fns';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface CalendarViewProps {
  activities: Activity[];
}

export default function CalendarView({ activities }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getActivitiesForDay = (day: Date) => {
    return activities.filter((activity) => {
      const activityDate = new Date(activity.date + 'T00:00:00');
      return isSameDay(activityDate, day);
    });
  };

  const hasCompletedActivity = (day: Date) => {
    const dayActivities = getActivitiesForDay(day);
    return dayActivities.some((a) => a.completed);
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{format(currentDate, 'MMMM yyyy')}</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              Next
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-zinc-600 dark:text-zinc-400 py-2"
            >
              {day}
            </div>
          ))}

          {days.map((day, idx) => {
            const dayActivities = getActivitiesForDay(day);
            const hasCompleted = hasCompletedActivity(day);
            const isToday = isSameDay(day, today);
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();

            return (
              <div
                key={idx}
                className={`
                  min-h-24 p-2 border rounded-lg relative
                  ${!isCurrentMonth ? 'bg-zinc-50 dark:bg-zinc-900/50 opacity-50' : ''}
                  ${isToday ? 'ring-2 ring-blue-500' : ''}
                  ${hasCompleted ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-800' : ''}
                `}
              >
                <div className="text-sm font-semibold mb-1">
                  {format(day, 'd')}
                </div>
                {dayActivities.length > 0 && (
                  <div className="space-y-1">
                    {dayActivities.slice(0, 2).map((activity) => (
                      <div
                        key={activity.id}
                        className={`text-xs p-1 rounded truncate ${
                          activity.completed
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                        }`}
                        title={activity.title}
                      >
                        {activity.title}
                      </div>
                    ))}
                    {dayActivities.length > 2 && (
                      <div className="text-xs text-zinc-500">
                        +{dayActivities.length - 2} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-100 dark:bg-green-950/20 border border-green-300 dark:border-green-800 rounded"></div>
            <span>Completed activities</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 ring-2 ring-blue-500 rounded"></div>
            <span>Today</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
