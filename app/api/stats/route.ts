import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUserStats, calculateStreak } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    let userId: string;

    if (username) {
      // Public stats for a specific user
      const { getUserByUsername } = await import('@/lib/db');
      const user = await getUserByUsername(username);

      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      userId = user.id;
    } else {
      // Stats for logged-in user
      const session = await getSession();

      if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      userId = session.userId;
    }

    const [stats, streak] = await Promise.all([
      getUserStats(userId),
      calculateStreak(userId),
    ]);

    return NextResponse.json({ stats, streak });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
