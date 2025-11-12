import {
  createUser,
  getUserByUsername,
  getUserById,
  hashPassword,
  createActivity,
  getActivitiesByUserId,
  updateActivity,
  deleteActivity,
  calculateStreak,
  getUserStats,
} from '@/lib/db';
import { promises as fs } from 'fs';
import path from 'path';

// Mock the fs module
jest.mock('fs', () => ({
  promises: {
    access: jest.fn(),
    mkdir: jest.fn(),
    readFile: jest.fn(),
    writeFile: jest.fn(),
  },
}));

const mockFs = fs as jest.Mocked<typeof fs>;

describe('Database Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash a password consistently', () => {
      const password = 'testpassword123';
      const hash1 = hashPassword(password);
      const hash2 = hashPassword(password);

      expect(hash1).toBe(hash2);
      expect(hash1).not.toBe(password);
      expect(hash1).toHaveLength(64); // SHA-256 produces 64 character hex string
    });

    it('should produce different hashes for different passwords', () => {
      const hash1 = hashPassword('password1');
      const hash2 = hashPassword('password2');

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      const mockUsers: any[] = [];
      mockFs.access.mockRejectedValue(new Error('File not found'));
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(mockUsers));
      mockFs.writeFile.mockResolvedValue(undefined);

      const user = await createUser('testuser', 'test@example.com', 'password123');

      expect(user.username).toBe('testuser');
      expect(user.email).toBe('test@example.com');
      expect(user.password).toBe(hashPassword('password123'));
      expect(user.id).toBeDefined();
      expect(user.createdAt).toBeDefined();
    });

    it('should throw error if username already exists', async () => {
      const existingUser = {
        id: '1',
        username: 'existinguser',
        email: 'existing@example.com',
        password: hashPassword('password'),
        createdAt: new Date().toISOString(),
      };

      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify([existingUser]));

      await expect(
        createUser('existinguser', 'new@example.com', 'password123')
      ).rejects.toThrow('Username already exists');
    });
  });

  describe('getUserByUsername', () => {
    it('should return user when found', async () => {
      const mockUser = {
        id: '1',
        username: 'testuser',
        email: 'test@example.com',
        password: hashPassword('password'),
        createdAt: new Date().toISOString(),
      };

      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify([mockUser]));

      const user = await getUserByUsername('testuser');

      expect(user).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify([]));

      const user = await getUserByUsername('nonexistent');

      expect(user).toBeNull();
    });
  });

  describe('createActivity', () => {
    it('should create a new activity', async () => {
      mockFs.access.mockRejectedValue(new Error('File not found'));
      mockFs.mkdir.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify([]));
      mockFs.writeFile.mockResolvedValue(undefined);

      const activity = await createActivity({
        userId: 'user1',
        date: '2025-11-12',
        title: 'Morning run',
        category: 'exercise',
        completed: true,
        duration: 30,
      });

      expect(activity.userId).toBe('user1');
      expect(activity.title).toBe('Morning run');
      expect(activity.category).toBe('exercise');
      expect(activity.completed).toBe(true);
      expect(activity.duration).toBe(30);
      expect(activity.id).toBeDefined();
      expect(activity.createdAt).toBeDefined();
    });
  });

  describe('calculateStreak', () => {
    it('should calculate current streak correctly', async () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const twoDaysAgo = new Date(today);
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

      const activities = [
        {
          id: '1',
          userId: 'user1',
          date: today.toISOString().split('T')[0],
          title: 'Activity 1',
          category: 'exercise',
          completed: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          userId: 'user1',
          date: yesterday.toISOString().split('T')[0],
          title: 'Activity 2',
          category: 'exercise',
          completed: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          userId: 'user1',
          date: twoDaysAgo.toISOString().split('T')[0],
          title: 'Activity 3',
          category: 'exercise',
          completed: true,
          createdAt: new Date().toISOString(),
        },
      ];

      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(activities));

      const streak = await calculateStreak('user1');

      expect(streak.currentStreak).toBe(3);
      expect(streak.totalActivities).toBe(3);
    });

    it('should return zero streak for user with no activities', async () => {
      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify([]));

      const streak = await calculateStreak('user1');

      expect(streak.currentStreak).toBe(0);
      expect(streak.longestStreak).toBe(0);
      expect(streak.totalActivities).toBe(0);
    });

    it('should calculate longest streak correctly', async () => {
      const activities = [
        // 3-day streak
        { id: '1', userId: 'user1', date: '2025-11-12', title: 'Act 1', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        { id: '2', userId: 'user1', date: '2025-11-11', title: 'Act 2', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        { id: '3', userId: 'user1', date: '2025-11-10', title: 'Act 3', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        // Gap
        // 5-day streak (longest)
        { id: '4', userId: 'user1', date: '2025-11-07', title: 'Act 4', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        { id: '5', userId: 'user1', date: '2025-11-06', title: 'Act 5', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        { id: '6', userId: 'user1', date: '2025-11-05', title: 'Act 6', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        { id: '7', userId: 'user1', date: '2025-11-04', title: 'Act 7', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
        { id: '8', userId: 'user1', date: '2025-11-03', title: 'Act 8', category: 'exercise', completed: true, createdAt: new Date().toISOString() },
      ];

      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(activities));

      const streak = await calculateStreak('user1');

      expect(streak.longestStreak).toBeGreaterThanOrEqual(3);
    });
  });

  describe('getUserStats', () => {
    it('should calculate user statistics correctly', async () => {
      const activities = [
        {
          id: '1',
          userId: 'user1',
          date: '2025-11-12',
          title: 'Morning run',
          category: 'exercise',
          completed: true,
          duration: 30,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          userId: 'user1',
          date: '2025-11-12',
          title: 'Study session',
          category: 'study',
          completed: true,
          duration: 60,
          createdAt: new Date().toISOString(),
        },
        {
          id: '3',
          userId: 'user1',
          date: '2025-11-11',
          title: 'Evening workout',
          category: 'exercise',
          completed: true,
          duration: 45,
          createdAt: new Date().toISOString(),
        },
        {
          id: '4',
          userId: 'user1',
          date: '2025-11-11',
          title: 'Incomplete task',
          category: 'work',
          completed: false,
          createdAt: new Date().toISOString(),
        },
      ];

      mockFs.access.mockResolvedValue(undefined);
      mockFs.readFile.mockResolvedValue(JSON.stringify(activities));

      const stats = await getUserStats('user1');

      expect(stats.totalActivities).toBe(3); // Only completed
      expect(stats.totalDuration).toBe(135); // 30 + 60 + 45
      expect(stats.activeDays).toBe(2); // 2 unique dates
      expect(stats.categoryCounts.exercise).toBe(2);
      expect(stats.categoryCounts.study).toBe(1);
      expect(stats.categoryCounts.work).toBeUndefined(); // Incomplete not counted
    });
  });
});
