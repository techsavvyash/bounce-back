'use client';

import { Activity } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface ActivityListProps {
  activities: Activity[];
  onUpdate: () => void;
}

export default function ActivityList({ activities, onUpdate }: ActivityListProps) {
  const toggleComplete = async (activity: Activity) => {
    try {
      await fetch('/api/activities', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activity.id,
          completed: !activity.completed,
        }),
      });
      onUpdate();
    } catch (error) {
      console.error('Error updating activity:', error);
    }
  };

  const deleteActivity = async (activityId: string) => {
    if (!confirm('Are you sure you want to delete this activity?')) {
      return;
    }

    try {
      await fetch(`/api/activities?id=${activityId}`, {
        method: 'DELETE',
      });
      onUpdate();
    } catch (error) {
      console.error('Error deleting activity:', error);
    }
  };

  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-zinc-500">
          <p className="text-lg">No activities yet</p>
          <p className="text-sm mt-2">Log your first activity to get started!</p>
        </CardContent>
      </Card>
    );
  }

  const groupedActivities = activities.reduce((acc, activity) => {
    const date = activity.date;
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(activity);
    return acc;
  }, {} as Record<string, Activity[]>);

  return (
    <div className="space-y-6">
      {Object.entries(groupedActivities).map(([date, dayActivities]) => (
        <div key={date}>
          <h3 className="text-lg font-semibold mb-3 text-zinc-700 dark:text-zinc-300">
            {format(new Date(date + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
          </h3>
          <div className="space-y-2">
            {dayActivities.map((activity) => (
              <Card
                key={activity.id}
                className={activity.completed ? '' : 'opacity-60 border-dashed'}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-lg">{activity.title}</h4>
                        <Badge variant={activity.completed ? 'default' : 'secondary'}>
                          {activity.category}
                        </Badge>
                        {!activity.completed && (
                          <Badge variant="outline">Incomplete</Badge>
                        )}
                      </div>
                      {activity.description && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
                          {activity.description}
                        </p>
                      )}
                      {activity.duration && (
                        <p className="text-sm text-zinc-500">
                          Duration: {activity.duration} minutes
                        </p>
                      )}
                      {activity.notes && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 italic">
                          {activity.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        variant={activity.completed ? 'outline' : 'default'}
                        onClick={() => toggleComplete(activity)}
                      >
                        {activity.completed ? 'Undo' : 'Complete'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteActivity(activity.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
